import { useCallback, useEffect, useMemo, useState } from 'react'
import { BarcodeScanner } from '../../components/BarcodeScanner'
import { getAllProducts } from '../../services/supabase/productService'
import { registerSale, type PaymentMethod } from '../../services/supabase/stockService'
import type { Product } from '../../types/product'
import { calculateFinalPrice, formatPrice } from '../../utils/price'

type CartLine = { product: Product; quantity: number }

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string }[] = [
  { value: 'efectivo', label: 'Efectivo' },
  { value: 'debito', label: 'Débito' },
  { value: 'credito', label: 'Crédito' },
  { value: 'transferencia', label: 'Transferencia' },
]

const unitPrice = (p: Product) => Math.round(calculateFinalPrice(p.price, p.offer_percentage))

export function AdminSellPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartLine[]>([])
  const [scanning, setScanning] = useState(true)
  const [search, setSearch] = useState('')
  const [payment, setPayment] = useState<PaymentMethod>('efectivo')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState<{ type: 'ok' | 'error'; text: string } | null>(null)

  const load = async () => {
    const { data, error } = await getAllProducts()
    if (error) setMessage({ type: 'error', text: error.message })
    else setProducts(data || [])
  }

  useEffect(() => {
    load()
  }, [])

  const addToCart = useCallback((product: Product) => {
    setCart((prev) => {
      const line = prev.find((l) => l.product.id === product.id)
      const enCarro = line?.quantity ?? 0
      if (enCarro + 1 > (product.stock ?? 0)) {
        setMessage({ type: 'error', text: `Sin stock suficiente de "${product.name}" (quedan ${product.stock ?? 0})` })
        return prev
      }
      setMessage({ type: 'ok', text: `+1 ${product.name}` })
      if (line) return prev.map((l) => (l.product.id === product.id ? { ...l, quantity: l.quantity + 1 } : l))
      return [...prev, { product, quantity: 1 }]
    })
  }, [])

  const handleCode = useCallback(
    (code: string) => {
      const c = code.trim()
      const product = products.find((p) => p.barcode === c || p.identifier === c)
      if (!product) {
        setMessage({ type: 'error', text: `Código ${c} no encontrado. Búscalo por nombre o agrégalo al producto.` })
        return
      }
      addToCart(product)
    },
    [products, addToCart]
  )

  const setQty = (id: string, qty: number) => {
    setCart((prev) =>
      prev
        .map((l) => {
          if (l.product.id !== id) return l
          const max = l.product.stock ?? 0
          return { ...l, quantity: Math.min(Math.max(qty, 0), max) }
        })
        .filter((l) => l.quantity > 0)
    )
  }

  const results = useMemo(() => {
    const q = search.trim().toLowerCase()
    if (q.length < 2) return []
    return products
      .filter((p) => p.name.toLowerCase().includes(q) || p.identifier.toLowerCase().includes(q))
      .slice(0, 6)
  }, [search, products])

  const total = cart.reduce((s, l) => s + unitPrice(l.product) * l.quantity, 0)
  const unidades = cart.reduce((s, l) => s + l.quantity, 0)

  const confirm = async () => {
    if (cart.length === 0) return
    setSaving(true)
    const { error } = await registerSale(
      cart.map((l) => ({ product_id: l.product.id, quantity: l.quantity })),
      payment
    )
    setSaving(false)
    if (error) {
      setMessage({ type: 'error', text: error.message })
      await load() // refresca stock por si alguien más vendió
      return
    }
    setMessage({ type: 'ok', text: `Venta registrada: ${formatPrice(total)} (${unidades} unidades)` })
    setCart([])
    setPayment('efectivo')
    await load()
  }

  return (
    <div className="mx-auto max-w-xl space-y-4 pb-40">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Vender</h1>
        {!scanning && (
          <button onClick={() => setScanning(true)} className="rounded-md bg-slate-900 px-3 py-2 text-sm text-white">
            📷 Escanear
          </button>
        )}
      </header>

      {scanning && <BarcodeScanner onDetected={handleCode} onClose={() => setScanning(false)} />}

      {message && (
        <p
          className={`rounded-lg p-3 text-sm ${
            message.type === 'ok' ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-700'
          }`}
        >
          {message.text}
        </p>
      )}

      <div className="relative">
        <input
          type="text"
          placeholder="O busca por nombre..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-md border border-slate-200 bg-white px-4 py-2 focus:border-slate-900 focus:outline-none"
        />
        {results.length > 0 && (
          <ul className="absolute z-10 mt-1 w-full divide-y rounded-md border bg-white shadow-lg">
            {results.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    addToCart(p)
                    setSearch('')
                  }}
                  className="flex w-full items-center justify-between px-4 py-2 text-left text-sm hover:bg-slate-50"
                >
                  <span>{p.name}</span>
                  <span className="text-xs text-slate-500">
                    {formatPrice(unitPrice(p))} · stock {p.stock ?? 0}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <section className="rounded-xl bg-white p-4 shadow-sm">
        {cart.length === 0 ? (
          <p className="py-6 text-center text-sm text-slate-500">Escanea un producto para empezar la venta</p>
        ) : (
          <ul className="divide-y">
            {cart.map((l) => (
              <li key={l.product.id} className="flex items-center gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{l.product.name}</p>
                  <p className="text-xs text-slate-500">
                    {formatPrice(unitPrice(l.product))} c/u · quedan {(l.product.stock ?? 0) - l.quantity}
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setQty(l.product.id, l.quantity - 1)}
                    className="h-9 w-9 rounded-full bg-slate-100 text-lg"
                  >
                    −
                  </button>
                  <span className="w-8 text-center font-semibold">{l.quantity}</span>
                  <button
                    onClick={() => setQty(l.product.id, l.quantity + 1)}
                    className="h-9 w-9 rounded-full bg-slate-100 text-lg"
                  >
                    +
                  </button>
                </div>
                <span className="w-20 text-right text-sm font-semibold">
                  {formatPrice(unitPrice(l.product) * l.quantity)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <footer className="fixed inset-x-0 bottom-0 border-t bg-white p-4 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
        <div className="mx-auto max-w-xl space-y-3">
          <div className="flex gap-2 overflow-x-auto">
            {PAYMENT_OPTIONS.map((o) => (
              <button
                key={o.value}
                onClick={() => setPayment(o.value)}
                className={`whitespace-nowrap rounded-full px-3 py-1 text-sm ${
                  payment === o.value ? 'bg-slate-900 text-white' : 'bg-slate-100'
                }`}
              >
                {o.label}
              </button>
            ))}
          </div>
          <button
            onClick={confirm}
            disabled={cart.length === 0 || saving}
            className="w-full rounded-lg bg-green-600 py-3 text-lg font-semibold text-white disabled:opacity-40"
          >
            {saving ? 'Registrando...' : `Confirmar venta · ${formatPrice(total)}`}
          </button>
          {cart.length > 0 && (
            <button onClick={() => setCart([])} className="w-full text-sm text-slate-500">
              Vaciar venta
            </button>
          )}
        </div>
      </footer>
    </div>
  )
}
