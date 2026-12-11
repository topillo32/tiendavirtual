-- Control de stock para la feria navideña
-- Ejecutar en Supabase: SQL Editor > New query > pegar y Run.

-- 1. Stock actual por producto
alter table public.products
  add column if not exists stock integer not null default 0,
  add column if not exists stock_minimo integer not null default 2;

alter table public.products
  drop constraint if exists products_stock_no_negativo;
alter table public.products
  add constraint products_stock_no_negativo check (stock >= 0);

-- 2. Ventas (cabecera) y detalle
create table if not exists public.sales (
  id uuid primary key default gen_random_uuid(),
  total numeric(12,0) not null default 0,
  payment_method text not null default 'efectivo'
    check (payment_method in ('efectivo','debito','credito','transferencia','otro')),
  note text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

create table if not exists public.sale_items (
  id uuid primary key default gen_random_uuid(),
  sale_id uuid not null references public.sales(id) on delete cascade,
  product_id uuid not null references public.products(id),
  product_name text not null,
  quantity integer not null check (quantity > 0),
  unit_price numeric(12,0) not null,
  subtotal numeric(12,0) not null
);

-- 3. Historial de movimientos de stock
create table if not exists public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  type text not null check (type in ('entrada','venta','ajuste')),
  quantity integer not null,          -- positivo suma, negativo resta
  stock_after integer not null,
  sale_id uuid references public.sales(id) on delete set null,
  note text,
  created_by uuid references auth.users(id) default auth.uid(),
  created_at timestamptz not null default now()
);

create index if not exists stock_movements_product_idx on public.stock_movements(product_id, created_at desc);
create index if not exists sales_created_idx on public.sales(created_at desc);
create index if not exists sale_items_sale_idx on public.sale_items(sale_id);

-- 4. Seguridad: solo usuarios con sesión (admin) leen/escriben estas tablas
alter table public.sales enable row level security;
alter table public.sale_items enable row level security;
alter table public.stock_movements enable row level security;

drop policy if exists "admin sales" on public.sales;
create policy "admin sales" on public.sales for all to authenticated using (true) with check (true);
drop policy if exists "admin sale_items" on public.sale_items;
create policy "admin sale_items" on public.sale_items for all to authenticated using (true) with check (true);
drop policy if exists "admin stock_movements" on public.stock_movements;
create policy "admin stock_movements" on public.stock_movements for all to authenticated using (true) with check (true);

-- 5. Ingreso / ajuste de stock (una sola operación)
create or replace function public.adjust_stock(
  p_product_id uuid,
  p_quantity integer,
  p_type text default 'entrada',
  p_note text default null
) returns integer
language plpgsql
security invoker
as $$
declare
  v_stock integer;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión';
  end if;
  if p_type not in ('entrada','ajuste') then
    raise exception 'Tipo inválido: %', p_type;
  end if;

  update public.products
     set stock = stock + p_quantity,
         available = case when stock + p_quantity > 0 then true else false end,
         updated_at = now()
   where id = p_product_id
   returning stock into v_stock;

  if not found then
    raise exception 'Producto no encontrado';
  end if;

  insert into public.stock_movements(product_id, type, quantity, stock_after, note)
  values (p_product_id, p_type, p_quantity, v_stock, p_note);

  return v_stock;
end;
$$;

-- 6. Registrar venta: descuenta stock de todos los ítems o de ninguno
-- p_items: [{"product_id": "...", "quantity": 2}, ...]
create or replace function public.register_sale(
  p_items jsonb,
  p_payment_method text default 'efectivo',
  p_note text default null
) returns uuid
language plpgsql
security invoker
as $$
declare
  v_sale_id uuid;
  v_item jsonb;
  v_product public.products%rowtype;
  v_qty integer;
  v_price numeric(12,0);
  v_total numeric(12,0) := 0;
  v_stock integer;
begin
  if auth.uid() is null then
    raise exception 'Debes iniciar sesión';
  end if;
  if p_items is null or jsonb_array_length(p_items) = 0 then
    raise exception 'La venta no tiene productos';
  end if;

  insert into public.sales(payment_method, note)
  values (p_payment_method, p_note)
  returning id into v_sale_id;

  for v_item in select * from jsonb_array_elements(p_items) loop
    v_qty := (v_item->>'quantity')::integer;
    if v_qty is null or v_qty <= 0 then
      raise exception 'Cantidad inválida';
    end if;

    select * into v_product
      from public.products
     where id = (v_item->>'product_id')::uuid
     for update;

    if not found then
      raise exception 'Producto no encontrado';
    end if;
    if v_product.stock < v_qty then
      raise exception 'Stock insuficiente para "%": quedan %', v_product.name, v_product.stock;
    end if;

    v_price := round(v_product.price * (1 - coalesce(v_product.offer_percentage, 0) / 100.0));
    v_total := v_total + v_price * v_qty;

    update public.products
       set stock = stock - v_qty,
           available = (stock - v_qty) > 0,
           updated_at = now()
     where id = v_product.id
     returning stock into v_stock;

    insert into public.sale_items(sale_id, product_id, product_name, quantity, unit_price, subtotal)
    values (v_sale_id, v_product.id, v_product.name, v_qty, v_price, v_price * v_qty);

    insert into public.stock_movements(product_id, type, quantity, stock_after, sale_id)
    values (v_product.id, 'venta', -v_qty, v_stock, v_sale_id);
  end loop;

  update public.sales set total = v_total where id = v_sale_id;
  return v_sale_id;
end;
$$;

grant execute on function public.adjust_stock(uuid, integer, text, text) to authenticated;
grant execute on function public.register_sale(jsonb, text, text) to authenticated;
revoke execute on function public.adjust_stock(uuid, integer, text, text) from anon;
revoke execute on function public.register_sale(jsonb, text, text) from anon;
