import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDiscountedProducts } from '../../services/supabase/productService'
import { PRODUCT_GRID, ProductCard } from '../../components/ProductCard'
import type { ProductWithImages } from '../../types/product'

export function DiscountsPage() {
  const [products, setProducts] = useState<ProductWithImages[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data, error } = await getDiscountedProducts()
        if (error) throw error
        setProducts(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar descuentos')
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-r from-amber-400/15 via-orange-500/10 to-zinc-900 p-8 md:p-10">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-reina-400">Descuentos</p>
        <h1 className="mt-2 text-3xl font-black text-zinc-100 md:text-4xl">
          Ofertas
        </h1>
        <p className="mt-2 text-zinc-400">Aprovecha los productos con precio rebajado mientras duren.</p>
        <span className="pointer-events-none absolute -right-4 -top-6 select-none text-[9rem] font-black leading-none text-amber-400/10">
          %
        </span>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {loading && (
        <div className={PRODUCT_GRID}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl border border-zinc-800 bg-zinc-900">
              <div className="aspect-square rounded-t-2xl bg-zinc-800" />
              <div className="space-y-2 p-4">
                <div className="h-4 w-3/4 rounded bg-zinc-800" />
                <div className="h-3 w-1/2 rounded bg-zinc-800" />
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && (
        products.length === 0 ? (
          <div className="py-24 text-center">
            <img src="/logo-128.png" alt="" className="mx-auto w-20 opacity-40" />
            <p className="mt-4 text-lg font-bold text-zinc-400">No hay descuentos activos por ahora</p>
            <Link to="/productos" className="mt-2 inline-block text-sm text-amber-400 hover:underline">
              Ver catálogo completo
            </Link>
          </div>
        ) : (
          <>
            <p className="text-sm text-zinc-600">
              {products.length} producto{products.length !== 1 ? 's' : ''} en descuento
            </p>
            <div className={PRODUCT_GRID}>
              {products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        )
      )}
    </div>
  )
}
