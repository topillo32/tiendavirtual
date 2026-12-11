import { supabase } from './supabaseClient'

export type PaymentMethod = 'efectivo' | 'debito' | 'credito' | 'transferencia' | 'otro'

export type SaleItemInput = {
  product_id: string
  quantity: number
}

export type StockMovement = {
  id: string
  product_id: string
  type: 'entrada' | 'venta' | 'ajuste'
  quantity: number
  stock_after: number
  sale_id: string | null
  note: string | null
  created_at: string
}

export type Sale = {
  id: string
  total: number
  payment_method: PaymentMethod
  note: string | null
  created_at: string
  sale_items?: {
    product_id: string
    product_name: string
    quantity: number
    unit_price: number
    subtotal: number
  }[]
}

/** Suma (entrada) o corrige (ajuste, puede ser negativo) el stock de un producto. */
export async function adjustStock(
  productId: string,
  quantity: number,
  type: 'entrada' | 'ajuste' = 'entrada',
  note?: string
) {
  return supabase.rpc('adjust_stock', {
    p_product_id: productId,
    p_quantity: quantity,
    p_type: type,
    p_note: note ?? null,
  })
}

/** Registra una venta y descuenta el stock de todos los ítems en una sola operación. */
export async function registerSale(
  items: SaleItemInput[],
  paymentMethod: PaymentMethod = 'efectivo',
  note?: string
) {
  return supabase.rpc('register_sale', {
    p_items: items,
    p_payment_method: paymentMethod,
    p_note: note ?? null,
  })
}

export async function getStockMovements(productId: string, limit = 50) {
  return supabase
    .from('stock_movements')
    .select('*')
    .eq('product_id', productId)
    .order('created_at', { ascending: false })
    .limit(limit)
}

/** Ventas desde una fecha (por defecto, desde el inicio del día local). */
export async function getSalesSince(from?: Date) {
  const start = from ?? new Date(new Date().setHours(0, 0, 0, 0))
  return supabase
    .from('sales')
    .select('*, sale_items(product_id, product_name, quantity, unit_price, subtotal)')
    .gte('created_at', start.toISOString())
    .order('created_at', { ascending: false })
}

export async function findProductByBarcode(rawCode: string) {
  const code = rawCode.trim().replace(/[,()"]/g, '')
  return supabase
    .from('products')
    .select('*')
    .or(`barcode.eq.${code},identifier.eq.${code}`)
    .limit(1)
    .maybeSingle()
}
