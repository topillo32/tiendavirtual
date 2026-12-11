import { Link } from 'react-router-dom'
import { calculateFinalPrice, formatPrice } from '../utils/price'
import { stripEmojis } from '../utils/text'
import { StockBadge } from './StockBadge'
import type { Product, ProductImage } from '../types/product'

type ProductWithImages = Product & { product_images?: Pick<ProductImage, 'image_url' | 'is_primary'>[] }

export function ProductCard({ product }: { product: ProductWithImages }) {
  const primaryImage =
    product.product_images?.find((img) => img.is_primary)?.image_url ??
    product.product_images?.[0]?.image_url

  const hasOffer = product.offer_percentage > 0
  const finalPrice = calculateFinalPrice(product.price, product.offer_percentage)

  return (
    <Link
      to={`/producto/${product.id}`}
      className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-900 transition hover:-translate-y-0.5 hover:border-reina-400/60 hover:shadow-xl hover:shadow-reina-400/10"
    >
      {/* Fondo claro uniforme para que todas las fotos se vean parejas */}
      <div className="relative aspect-square overflow-hidden bg-gradient-to-b from-white to-zinc-100">
        {primaryImage ? (
          <img
            src={primaryImage}
            alt={product.name}
            loading="lazy"
            className="h-full w-full object-contain p-3 transition duration-500 group-hover:scale-105 sm:p-5"
          />
        ) : (
          <div className="flex h-full items-center justify-center">
            <img src="/logo-128.png" alt="" className="w-16 opacity-30 grayscale" />
          </div>
        )}
        {hasOffer && (
          <span className="absolute left-2 top-2 rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-black text-zinc-900 shadow sm:left-3 sm:top-3 sm:px-2.5 sm:py-1 sm:text-xs">
            -{product.offer_percentage}%
          </span>
        )}
        <StockBadge product={product} className="absolute right-2 top-2 sm:right-3 sm:top-3" />
        {!product.available && (
          <div className="absolute inset-0 flex items-center justify-center bg-zinc-950/60 backdrop-blur-[2px]">
            <span className="rounded-xl border border-zinc-600 bg-zinc-900/90 px-3 py-1.5 text-xs font-bold text-zinc-300 sm:text-sm">
              Agotado
            </span>
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col justify-between gap-2 p-3 sm:p-4">
        <h3 className="text-sm font-bold leading-snug text-zinc-100 line-clamp-2 sm:text-base">
          {stripEmojis(product.name)}
        </h3>
        <div className="flex flex-wrap items-baseline gap-x-2">
          <span className="text-base font-black text-amber-400 sm:text-lg">{formatPrice(finalPrice)}</span>
          {hasOffer && (
            <span className="text-xs text-zinc-500 line-through sm:text-sm">{formatPrice(product.price)}</span>
          )}
        </div>
      </div>
    </Link>
  )
}

/** Grilla estándar de productos: 2 columnas en celular. */
export const PRODUCT_GRID = 'grid grid-cols-2 gap-3 sm:gap-6 md:grid-cols-3 xl:grid-cols-4'
