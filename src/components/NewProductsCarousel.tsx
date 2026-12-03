import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { calculateFinalPrice, formatPrice } from '../utils/price'
import type { ProductWithImages } from '../types/product'

const AUTOPLAY_MS = 5000

function getPrimaryImage(product: ProductWithImages) {
  return (
    product.product_images?.find((img) => img.is_primary)?.image_url ??
    product.product_images?.[0]?.image_url
  )
}

export function NewProductsCarousel({ products }: { products: ProductWithImages[] }) {
  const [current, setCurrent] = useState(0)
  const [paused, setPaused] = useState(false)
  const touchStartX = useRef<number | null>(null)
  const total = products.length

  const goTo = useCallback((index: number) => {
    setCurrent(((index % total) + total) % total)
  }, [total])

  useEffect(() => {
    if (paused || total <= 1) return
    const timer = setInterval(() => setCurrent((c) => (c + 1) % total), AUTOPLAY_MS)
    return () => clearInterval(timer)
  }, [paused, total])

  if (total === 0) return null

  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900 shadow-2xl"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={(e) => {
        touchStartX.current = e.touches[0].clientX
        setPaused(true)
      }}
      onTouchEnd={(e) => {
        if (touchStartX.current !== null) {
          const delta = e.changedTouches[0].clientX - touchStartX.current
          if (Math.abs(delta) > 40) goTo(current + (delta < 0 ? 1 : -1))
        }
        touchStartX.current = null
        setPaused(false)
      }}
      aria-roledescription="carrusel"
      aria-label="Nuevos productos"
    >
      <div
        className="flex transition-transform duration-700 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {products.map((product, index) => {
          const image = getPrimaryImage(product)
          const hasOffer = product.offer_percentage > 0
          const finalPrice = calculateFinalPrice(product.price, product.offer_percentage)

          return (
            <div
              key={product.id}
              className="grid w-full shrink-0 md:grid-cols-2"
              aria-hidden={index !== current}
            >
              <div className="relative aspect-[4/3] overflow-hidden bg-zinc-800 md:aspect-auto md:min-h-[22rem]">
                {image ? (
                  <img src={image} alt={product.name} className="absolute inset-0 h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full items-center justify-center">
                    <span className="text-7xl opacity-30">🎲</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-zinc-950/60 via-transparent to-transparent md:bg-gradient-to-r md:from-transparent md:via-transparent md:to-zinc-900/80" />
                {hasOffer && (
                  <span className="absolute left-4 top-4 rounded-full bg-amber-400 px-3 py-1 text-xs font-black text-zinc-900 shadow">
                    -{product.offer_percentage}%
                  </span>
                )}
              </div>

              <div className="flex flex-col justify-center gap-4 p-6 pb-12 md:p-10">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-400/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-amber-400">
                  ✨ Nuevo
                </span>
                <h2 className="text-2xl font-black leading-tight tracking-tight text-white md:text-4xl line-clamp-2">
                  {product.name}
                </h2>
                <p className="text-sm text-zinc-400 md:text-base line-clamp-3">{product.description}</p>
                <div className="flex items-center gap-3">
                  <span className="text-2xl font-black text-amber-400">{formatPrice(finalPrice)}</span>
                  {hasOffer && (
                    <span className="text-base text-zinc-600 line-through">{formatPrice(product.price)}</span>
                  )}
                </div>
                <div>
                  <Link
                    to={`/producto/${product.id}`}
                    tabIndex={index === current ? 0 : -1}
                    className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3 text-sm font-bold text-zinc-900 shadow-lg transition hover:bg-amber-300 hover:shadow-amber-400/30"
                  >
                    Ver producto →
                  </Link>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {total > 1 && (
        <>
          <button
            type="button"
            onClick={() => goTo(current - 1)}
            aria-label="Anterior"
            className="absolute left-3 top-1/2 hidden md:flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/80 text-zinc-200 backdrop-blur-sm transition hover:border-amber-400/50 hover:text-amber-400"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={() => goTo(current + 1)}
            aria-label="Siguiente"
            className="absolute right-3 top-1/2 hidden md:flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-zinc-700 bg-zinc-900/80 text-zinc-200 backdrop-blur-sm transition hover:border-amber-400/50 hover:text-amber-400"
          >
            ›
          </button>
          <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-2">
            {products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`Ir al producto ${index + 1}`}
                className={`h-2 rounded-full transition-all ${
                  index === current ? 'w-6 bg-amber-400' : 'w-2 bg-zinc-600 hover:bg-zinc-400'
                }`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  )
}
