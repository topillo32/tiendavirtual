import type { Product } from '../types/product'
import { calculateFinalPrice } from './price'

type Priced = Pick<Product, 'id' | 'price' | 'offer_percentage' | 'stock'>

/** Precio al que se vende hoy, con el descuento aplicado (igual que en register_sale). */
export const salePrice = (p: Priced) => Math.round(calculateFinalPrice(p.price, p.offer_percentage))

/**
 * Qué pasa si se vende todo el stock. La ganancia solo suma productos con costo:
 * los que no lo tienen se cuentan aparte para no inflar el resultado.
 */
export function inventoryProfit(products: Priced[], costs: Record<string, number>) {
  let ventas = 0
  let ventasConCosto = 0
  let costo = 0
  let sinCosto = 0
  for (const p of products) {
    const stock = p.stock ?? 0
    if (stock <= 0) continue
    const venta = salePrice(p) * stock
    ventas += venta
    const unitCost = costs[p.id]
    if (unitCost === undefined) {
      sinCosto++
      continue
    }
    ventasConCosto += venta
    costo += unitCost * stock
  }
  return { ventas, costo, ganancia: ventasConCosto - costo, sinCosto }
}
