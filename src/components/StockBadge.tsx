import type { Product } from '../types/product'

/** Aviso de "pocas unidades" para el catálogo público. */
export function lowStockCount(product: Pick<Product, 'available' | 'stock' | 'stock_minimo'>) {
  const stock = product.stock ?? 0
  const min = product.stock_minimo ?? 2
  return product.available && stock > 0 && stock <= min ? stock : null
}

export function StockBadge({ product, className = '' }: { product: Product; className?: string }) {
  const n = lowStockCount(product)
  if (n == null) return null
  return (
    <span className={`rounded-full bg-red-500 px-2 py-0.5 text-[11px] font-black sm:px-2.5 sm:py-1 sm:text-xs text-white shadow ${className}`}>
      {n === 1 ? '¡Última unidad!' : `¡Quedan ${n}!`}
    </span>
  )
}
