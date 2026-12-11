import { useCart } from '../context/CartContext'
import { formatPrice } from '../utils/price'

export function CartButton() {
  const { count, setOpen } = useCart()
  return (
    <button
      onClick={() => setOpen(true)}
      className="relative rounded-lg px-3 py-2 text-zinc-300 transition hover:bg-zinc-800 hover:text-zinc-100"
      aria-label="Ver carrito"
    >
      🛒
      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-amber-400 px-1 text-xs font-black text-zinc-900">
          {count}
        </span>
      )}
    </button>
  )
}

export function CartDrawer() {
  const { items, total, open, setOpen, setQuantity, remove, clear, whatsappOrderUrl } = useCart()
  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60" onClick={() => setOpen(false)} />
      <aside className="relative flex h-full w-full max-w-sm flex-col border-l border-zinc-800 bg-zinc-950 text-zinc-100">
        <header className="flex items-center justify-between border-b border-zinc-800 p-4">
          <h2 className="text-lg font-black">Tu pedido</h2>
          <button onClick={() => setOpen(false)} className="text-zinc-400 hover:text-zinc-100" aria-label="Cerrar">
            ✕
          </button>
        </header>

        <div className="flex-1 overflow-y-auto p-4">
          {items.length === 0 ? (
            <p className="py-16 text-center text-zinc-500">Tu carrito está vacío</p>
          ) : (
            <ul className="space-y-4">
              {items.map((i) => (
                <li key={i.id} className="flex gap-3">
                  <div className="h-16 w-16 flex-shrink-0 overflow-hidden rounded-lg bg-zinc-800">
                    {i.image ? (
                      <img src={i.image} alt="" className="h-full w-full object-cover" />
                    ) : (
                      <span className="flex h-full items-center justify-center text-2xl opacity-30">🎲</span>
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-bold">{i.name}</p>
                    <p className="text-sm text-amber-400">{formatPrice(i.unitPrice)}</p>
                    <div className="mt-1 flex items-center gap-2">
                      <button
                        onClick={() => setQuantity(i.id, i.quantity - 1)}
                        className="h-7 w-7 rounded-full bg-zinc-800 hover:bg-zinc-700"
                      >
                        −
                      </button>
                      <span className="w-6 text-center text-sm font-bold">{i.quantity}</span>
                      <button
                        onClick={() => setQuantity(i.id, i.quantity + 1)}
                        disabled={i.maxStock != null && i.quantity >= i.maxStock}
                        className="h-7 w-7 rounded-full bg-zinc-800 hover:bg-zinc-700 disabled:opacity-30"
                      >
                        +
                      </button>
                      <button onClick={() => remove(i.id)} className="ml-auto text-xs text-zinc-500 hover:text-red-400">
                        Quitar
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <footer className="space-y-3 border-t border-zinc-800 p-4">
            <div className="flex justify-between text-lg">
              <span className="text-zinc-400">Total</span>
              <span className="font-black text-amber-400">{formatPrice(total)}</span>
            </div>
            <a
              href={whatsappOrderUrl()}
              target="_blank"
              rel="noopener noreferrer"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#25D366] py-3.5 font-black text-zinc-900 transition hover:brightness-110"
            >
              Enviar pedido por WhatsApp
            </a>
            <button onClick={clear} className="w-full text-xs text-zinc-500 hover:text-zinc-300">
              Vaciar carrito
            </button>
          </footer>
        )}
      </aside>
    </div>
  )
}
