import { supabase } from './supabaseClient'

/** Costos por id de producto. Solo los puede leer un usuario con sesión. */
export async function getProductCosts() {
  const { data, error } = await supabase.from('product_costs').select('product_id, cost')
  const costs: Record<string, number> = {}
  for (const row of data || []) costs[row.product_id] = Number(row.cost)
  return { costs, error }
}

export async function saveProductCost(productId: string, cost: number) {
  return supabase
    .from('product_costs')
    .upsert({ product_id: productId, cost, updated_at: new Date().toISOString() })
}
