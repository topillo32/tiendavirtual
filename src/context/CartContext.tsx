import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import type { Product } from '../types/product'
import { calculateFinalPrice, formatPrice } from '../utils/price'
import { STORE_NAME, whatsappLink } from '../config/store'

export type CartItem = {
  id: string
  name: string
  unitPrice: number
  quantity: number
  maxStock: number | null // null = sin control de stock
  image?: string
}

type CartContextValue = {
  items: CartItem[]
  count: number
  total: number
  open: boolean
  setOpen: (v: boolean) => void
  add: (product: Product, image?: string) => void
  setQuantity: (id: string, qty: number) => void
  remove: (id: string) => void
  clear: () => void
  whatsappOrderUrl: () => string
}

const CartContext = createContext<CartContextValue | null>(null)
const STORAGE_KEY = 'casilla-cart'

function loadCart(): CartItem[] {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadCart)
  const [open, setOpen] = useState(false)

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  const value = useMemo<CartContextValue>(() => {
    const clamp = (qty: number, max: number | null) => Math.max(0, max != null ? Math.min(qty, max) : qty)

    const add = (product: Product, image?: string) => {
      const maxStock = (product.stock ?? 0) > 0 ? product.stock! : null
      const unitPrice = Math.round(calculateFinalPrice(product.price, product.offer_percentage))
      setItems((prev) => {
        const existing = prev.find((i) => i.id === product.id)
        if (existing) {
          return prev.map((i) =>
            i.id === product.id ? { ...i, unitPrice, maxStock, quantity: clamp(i.quantity + 1, maxStock) } : i
          )
        }
        return [...prev, { id: product.id, name: product.name, unitPrice, quantity: 1, maxStock, image }]
      })
      setOpen(true)
    }

    const setQuantity = (id: string, qty: number) =>
      setItems((prev) =>
        prev.map((i) => (i.id === id ? { ...i, quantity: clamp(qty, i.maxStock) } : i)).filter((i) => i.quantity > 0)
      )

    const remove = (id: string) => setItems((prev) => prev.filter((i) => i.id !== id))
    const clear = () => setItems([])

    const count = items.reduce((s, i) => s + i.quantity, 0)
    const total = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0)

    const whatsappOrderUrl = () => {
      const lines = items.map((i) => `• ${i.quantity} x ${i.name} (${formatPrice(i.unitPrice)} c/u)`)
      const msg = [
        `¡Hola ${STORE_NAME}! Quiero hacer este pedido:`,
        '',
        ...lines,
        '',
        `Total: ${formatPrice(total)}`,
      ].join('\n')
      return whatsappLink(msg)
    }

    return { items, count, total, open, setOpen, add, setQuantity, remove, clear, whatsappOrderUrl }
  }, [items, open])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider')
  return ctx
}
