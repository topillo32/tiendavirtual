-- Costo de compra por producto, para calcular la ganancia del inventario.
-- Va en una tabla aparte porque "products" es de lectura pública:
-- un costo guardado ahí lo podría ver cualquier visitante de la tienda.

create table if not exists public.product_costs (
  product_id uuid primary key references public.products(id) on delete cascade,
  cost numeric(12,0) not null check (cost >= 0),
  updated_at timestamptz not null default now()
);

alter table public.product_costs enable row level security;

drop policy if exists "admin product_costs" on public.product_costs;
create policy "admin product_costs" on public.product_costs
  for all to authenticated using (true) with check (true);

revoke all on public.product_costs from anon;
grant select, insert, update, delete on public.product_costs to authenticated;
