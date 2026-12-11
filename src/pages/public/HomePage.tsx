import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getActiveProducts, getDiscountedProducts, getNewProducts } from '../../services/supabase/productService'
import { ProductCard } from '../../components/ProductCard'

const HOME_GRID = 'grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3'
import { NewProductsCarousel } from '../../components/NewProductsCarousel'
import type { ProductWithImages } from '../../types/product'

const GIFT_RANGES = [
  { label: 'Hasta $10.000', hint: 'Detalles y amigo secreto', to: '/productos?max=10000' },
  { label: '$10.000 a $20.000', hint: 'Para la familia', to: '/productos?min=10000&max=20000' },
  { label: 'Más de $20.000', hint: 'El regalo estrella', to: '/productos?min=20000' },
]

function DiceIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8}>
      <rect x="3.5" y="3.5" width="17" height="17" rx="3.5" />
      <circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" />
      <circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" />
      <circle cx="12" cy="12" r="1.2" fill="currentColor" />
      <circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" />
      <circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" />
    </svg>
  )
}

function CubeIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinejoin="round">
      <path d="M12 2.8 20.5 7.5v9L12 21.2 3.5 16.5v-9L12 2.8Z" />
      <path d="M3.8 7.6 12 12.2l8.2-4.6M12 12.2v8.8" />
    </svg>
  )
}

function GiftIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="8" width="18" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12M12 8S10.5 3.5 8 4.5 9 8 12 8Zm0 0s1.5-4.5 4-3.5S15 8 12 8Z" />
    </svg>
  )
}

export function HomePage() {
  const [products, setProducts] = useState<ProductWithImages[]>([])
  const [newProducts, setNewProducts] = useState<ProductWithImages[]>([])
  const [maxDiscount, setMaxDiscount] = useState(0)
  const [discountCount, setDiscountCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const [active, latest, discounted] = await Promise.all([
          getActiveProducts(),
          getNewProducts(6),
          getDiscountedProducts(),
        ])
        // Destacados: primero los disponibles
        const disponibles = (active.data || []).filter((p) => p.available)
        setProducts(disponibles.slice(0, 6))
        setNewProducts(latest.data || [])
        const offers = discounted.data || []
        setDiscountCount(offers.length)
        setMaxDiscount(offers.reduce((max, p) => Math.max(max, p.offer_percentage), 0))
      } catch (err) {
        console.error('Error loading products:', err)
      } finally {
        setLoading(false)
      }
    }
    loadProducts()
  }, [])

  return (
    <section className="space-y-14 sm:space-y-20">
      {/* Hero de marca */}
      <div className="relative overflow-hidden rounded-3xl border border-amber-400/20 bg-zinc-900 shadow-2xl">
        <img
          src="/banner.png"
          alt="Casilla Libre: juegos de mesa e impresión 3D"
          className="h-full min-h-[34rem] w-full object-cover object-[70%_0%] md:min-h-0 md:object-right"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-zinc-950/70 to-zinc-950 md:bg-gradient-to-r md:from-zinc-950/90 md:via-zinc-950/50 md:to-transparent" />

        <div className="absolute inset-0 flex items-end px-6 py-8 md:items-center md:px-12 md:py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-reina-400/40 bg-reina-400/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.2em] text-reina-300">
              Casilla Libre
            </span>
            <h1 className="mt-4 text-3xl font-black leading-tight tracking-tight text-white sm:text-4xl md:text-5xl">
              Juegos de mesa
              <br />
              <span className="bg-gradient-to-r from-amber-300 to-amber-500 bg-clip-text text-transparent">
                &amp; Impresión 3D
              </span>
            </h1>
            <p className="mt-4 max-w-md text-base text-zinc-300 md:mt-5 md:text-lg">
              Piezas únicas, juegos clásicos y creaciones impresas en 3D. Todo hecho con pasión.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 md:mt-8">
              <Link
                to="/productos"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-5 py-3 text-sm font-bold text-zinc-900 shadow-lg transition hover:bg-amber-300 hover:shadow-amber-400/30 md:px-7 md:py-3.5 md:text-base"
              >
                Ver catálogo →
              </Link>
              <a
                href="#regalos"
                className="inline-flex items-center gap-2 rounded-xl border border-zinc-600 bg-zinc-900/60 px-5 py-3 text-sm font-bold text-zinc-100 backdrop-blur-sm transition hover:border-reina-400 hover:text-reina-300 md:px-7 md:py-3.5 md:text-base"
              >
                Regalos de Navidad
              </a>
            </div>
          </div>
        </div>

        <div className="absolute right-8 top-8 hidden rounded-2xl border border-amber-400/30 bg-zinc-950/70 px-4 py-3 text-center backdrop-blur-sm md:block">
          <p className="text-2xl font-black text-amber-400">100%</p>
          <p className="text-xs text-zinc-400">Hecho a mano</p>
        </div>
      </div>

      {/* Navidad: regalos por precio */}
      <div
        id="regalos"
        className="relative scroll-mt-28 overflow-hidden rounded-3xl border border-red-400/20 bg-gradient-to-br from-red-950 via-zinc-900 to-emerald-950 p-6 sm:p-10"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.15]"
          style={{
            backgroundImage:
              'radial-gradient(circle at 10% 20%, #fff 1px, transparent 1.5px), radial-gradient(circle at 70% 60%, #fff 1px, transparent 1.5px), radial-gradient(circle at 40% 80%, #fff 1.2px, transparent 1.7px)',
            backgroundSize: '90px 90px, 130px 130px, 70px 70px',
          }}
        />
        <div className="relative">
          <div className="flex items-center gap-2 text-red-300">
            <GiftIcon />
            <p className="text-xs font-bold uppercase tracking-[0.2em]">Especial Navidad</p>
          </div>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-white sm:text-4xl">Encuentra el regalo perfecto</h2>
          <p className="mt-2 text-zinc-300">Elige tu presupuesto y te mostramos las mejores opciones.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {GIFT_RANGES.map((r) => (
              <Link
                key={r.label}
                to={r.to}
                className="group flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm transition hover:border-amber-400/60 hover:bg-white/10"
              >
                <span>
                  <span className="block text-lg font-black text-amber-300">{r.label}</span>
                  <span className="text-sm text-zinc-400">{r.hint}</span>
                </span>
                <span className="text-xl text-zinc-500 transition group-hover:translate-x-1 group-hover:text-amber-300">→</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Carrusel de novedades */}
      {loading ? (
        <div className="grid animate-pulse overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 md:grid-cols-2">
          <div className="aspect-[4/3] bg-zinc-800 md:aspect-auto md:min-h-[22rem]" />
          <div className="space-y-4 p-6 md:p-10">
            <div className="h-5 w-20 rounded-full bg-zinc-800" />
            <div className="h-8 w-3/4 rounded bg-zinc-800" />
            <div className="h-4 w-full rounded bg-zinc-800" />
          </div>
        </div>
      ) : (
        newProducts.length > 0 && (
          <div className="space-y-5">
            <SectionHeader title="Novedades" to="/productos" link="Ver catálogo" />
            <NewProductsCarousel products={newProducts} />
          </div>
        )
      )}

      {/* Líneas de producto */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { icon: <DiceIcon />, title: 'Juegos de mesa', text: 'Clásicos, estrategia y diversión para toda la familia.' },
          { icon: <CubeIcon />, title: 'Impresión 3D', text: 'Piezas personalizadas, figuras y accesorios impresos en 3D.' },
        ].map((c) => (
          <Link
            key={c.title}
            to="/productos"
            className="flex items-center gap-5 rounded-2xl border border-zinc-800 bg-zinc-900 p-5 transition hover:border-reina-400/50 sm:p-6"
          >
            <span className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl bg-reina-400/10 text-reina-400 ring-1 ring-reina-400/30">
              {c.icon}
            </span>
            <div>
              <h3 className="text-lg font-bold text-zinc-100">{c.title}</h3>
              <p className="mt-1 text-sm text-zinc-500">{c.text}</p>
            </div>
          </Link>
        ))}
      </div>

      {/* Banner de ofertas */}
      <Link
        to="/descuentos"
        className="group relative block overflow-hidden rounded-3xl border border-amber-400/30 bg-gradient-to-r from-amber-400 to-amber-500 p-8 shadow-2xl transition hover:shadow-amber-400/20 md:p-12"
      >
        <span className="pointer-events-none absolute -right-6 -top-10 select-none text-[12rem] font-black leading-none text-zinc-900/10 transition duration-500 group-hover:scale-110">
          %
        </span>
        <div className="relative flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-zinc-900/70">Ofertas</p>
            <h2 className="mt-2 text-4xl font-black tracking-tight text-zinc-900 md:text-5xl">
              {maxDiscount > 0 ? `Hasta ${maxDiscount}% off` : 'Descuentos'}
            </h2>
            <p className="mt-2 max-w-xl text-zinc-900/80">
              {discountCount > 0
                ? `${discountCount} producto${discountCount !== 1 ? 's' : ''} con precio rebajado, mientras dure el stock.`
                : 'Revisa nuestros productos con precio rebajado.'}
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-xl bg-zinc-900 px-7 py-3.5 font-bold text-amber-400 shadow-lg transition group-hover:bg-zinc-800">
            Ver ofertas →
          </span>
        </div>
      </Link>

      {/* Destacados */}
      <div className="space-y-5">
        <SectionHeader title="Destacados" to="/productos" link="Ver todos" />
        {loading ? (
          <div className={HOME_GRID}>
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="animate-pulse rounded-2xl bg-zinc-900">
                <div className="aspect-square rounded-t-2xl bg-zinc-800" />
                <div className="space-y-2 p-4">
                  <div className="h-4 w-3/4 rounded bg-zinc-800" />
                  <div className="h-3 w-1/2 rounded bg-zinc-800" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className={HOME_GRID}>
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

function SectionHeader({ title, to, link }: { title: string; to: string; link: string }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-2xl font-black text-zinc-100 sm:text-3xl">{title}</h2>
        <div className="mt-2 h-1 w-12 rounded-full bg-gradient-to-r from-amber-400 to-reina-400" />
      </div>
      <Link to={to} className="text-sm font-semibold text-amber-400 hover:text-amber-300">
        {link} →
      </Link>
    </div>
  )
}
