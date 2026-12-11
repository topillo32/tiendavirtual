import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getActiveProducts } from '../../services/supabase/productService'
import { PRODUCT_GRID, ProductCard } from '../../components/ProductCard'
import type { ProductWithImages } from '../../types/product'
import { calculateFinalPrice } from '../../utils/price'

type Sort = 'destacados' | 'menor' | 'mayor' | 'descuento' | 'nuevos'

const PRICE_CHIPS = [
  { label: 'Todos', min: null, max: null },
  { label: 'Hasta $10.000', min: null, max: 10000 },
  { label: '$10.000 – $20.000', min: 10000, max: 20000 },
  { label: 'Más de $20.000', min: 20000, max: null },
] as const

const finalPrice = (p: ProductWithImages) => calculateFinalPrice(p.price, p.offer_percentage)
const normalize = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function ProductsPage() {
  const [products, setProducts] = useState<ProductWithImages[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [params, setParams] = useSearchParams()

  const search = params.get('q') || ''
  const min = params.get('min') ? Number(params.get('min')) : null
  const max = params.get('max') ? Number(params.get('max')) : null
  const sort = (params.get('orden') as Sort) || 'destacados'
  const soloDisponibles = params.get('disponibles') === '1'

  const update = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(changes)) {
      if (v == null || v === '') next.delete(k)
      else next.set(k, v)
    }
    setParams(next, { replace: true })
  }

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const { data, error } = await getActiveProducts()
        if (error) throw error
        setProducts(data || [])
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Error al cargar productos')
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  const filtered = useMemo(() => {
    const q = normalize(search)
    const list = products.filter((p) => {
      const price = finalPrice(p)
      if (q && !normalize(p.name).includes(q)) return false
      if (min != null && price < min) return false
      if (max != null && price > max) return false
      if (soloDisponibles && !p.available) return false
      return true
    })
    const sorted = [...list]
    if (sort === 'menor') sorted.sort((a, b) => finalPrice(a) - finalPrice(b))
    else if (sort === 'mayor') sorted.sort((a, b) => finalPrice(b) - finalPrice(a))
    else if (sort === 'descuento') sorted.sort((a, b) => b.offer_percentage - a.offer_percentage)
    else if (sort === 'nuevos') sorted.sort((a, b) => b.created_at.localeCompare(a.created_at))
    else sorted.sort((a, b) => Number(b.available) - Number(a.available)) // agotados al final
    return sorted
  }, [products, search, min, max, sort, soloDisponibles])

  const activeChip = PRICE_CHIPS.findIndex((c) => c.min === min && c.max === max)
  const hasFilters = !!search || min != null || max != null || soloDisponibles

  return (
    <div className="space-y-6 sm:space-y-8">
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-reina-400">CasillaStore</p>
        <h1 className="mt-1 text-3xl font-black text-zinc-100 sm:text-4xl">Catálogo</h1>
        <p className="mt-1 text-zinc-500">Juegos de mesa e impresiones 3D.</p>
      </div>

      <div className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1 sm:max-w-md">
            <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M17 11A6 6 0 1 1 5 11a6 6 0 0 1 12 0z" />
            </svg>
            <input
              type="search"
              placeholder="Buscar productos..."
              value={search}
              onChange={(e) => update({ q: e.target.value })}
              className="w-full rounded-xl border border-zinc-700 bg-zinc-900 py-2.5 pl-10 pr-4 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-reina-400 focus:ring-2 focus:ring-reina-400/20"
            />
          </div>
          <select
            value={sort}
            onChange={(e) => update({ orden: e.target.value === 'destacados' ? null : e.target.value })}
            className="rounded-xl border border-zinc-700 bg-zinc-900 px-3 py-2.5 text-sm text-zinc-100 outline-none focus:border-reina-400"
            aria-label="Ordenar"
          >
            <option value="destacados">Ordenar: destacados</option>
            <option value="menor">Precio: menor a mayor</option>
            <option value="mayor">Precio: mayor a menor</option>
            <option value="descuento">Mayor descuento</option>
            <option value="nuevos">Más nuevos</option>
          </select>
        </div>

        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
          {PRICE_CHIPS.map((c, i) => (
            <button
              key={c.label}
              onClick={() => update({ min: c.min?.toString() ?? null, max: c.max?.toString() ?? null })}
              className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                activeChip === i
                  ? 'border-amber-400 bg-amber-400 text-zinc-900'
                  : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
              }`}
            >
              {c.label}
            </button>
          ))}
          <button
            onClick={() => update({ disponibles: soloDisponibles ? null : '1' })}
            className={`whitespace-nowrap rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
              soloDisponibles
                ? 'border-reina-400 bg-reina-400/15 text-reina-300'
                : 'border-zinc-700 text-zinc-300 hover:border-zinc-500'
            }`}
          >
            Solo disponibles
          </button>
        </div>
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      {loading && (
        <div className={PRODUCT_GRID}>
          {Array.from({ length: 8 }).map((_, i) => (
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

      {!loading &&
        (filtered.length === 0 ? (
          <div className="py-24 text-center">
            <img src="/logo-128.png" alt="" className="mx-auto w-20 opacity-40" />
            <p className="mt-4 text-lg font-bold text-zinc-400">No se encontraron productos</p>
            {hasFilters && (
              <button onClick={() => setParams({}, { replace: true })} className="mt-2 text-sm text-amber-400 hover:underline">
                Quitar filtros
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="text-sm text-zinc-500">
              {filtered.length} producto{filtered.length !== 1 ? 's' : ''}
              {hasFilters && (
                <button onClick={() => setParams({}, { replace: true })} className="ml-3 text-amber-400 hover:underline">
                  Quitar filtros
                </button>
              )}
            </p>
            <div className={PRODUCT_GRID}>
              {filtered.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          </>
        ))}
    </div>
  )
}
