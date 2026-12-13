import { useEffect, useMemo, useState } from 'react'
import { getAllProducts } from '../../services/supabase/productService'
import { adjustStock } from '../../services/supabase/stockService'
import { getProductCosts, saveProductCost } from '../../services/supabase/costService'
import type { Product } from '../../types/product'
import { formatPrice } from '../../utils/price'
import { inventoryProfit, salePrice } from '../../utils/profit'

type Filter = 'todos' | 'bajo' | 'agotado' | 'sin-costo'
type Mode = 'entrada' | 'ajuste' | 'costo'

const MODE_LABEL: Record<Mode, string> = {
  entrada: 'Unidades que llegan:',
  ajuste: 'Stock real contado:',
  costo: 'Costo por unidad ($):',
}

export function AdminInventoryPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<Filter>('todos')
  const [editing, setEditing] = useState<string | null>(null)
  const [amount, setAmount] = useState('')
  const [mode, setMode] = useState<Mode>('entrada')
  const [costs, setCosts] = useState<Record<string, number>>({})
  const [costError, setCostError] = useState(false)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    load()
  }, [])

  const load = async () => {
    setError(null)
    const [{ data, error: err }, costResult] = await Promise.all([getAllProducts(), getProductCosts()])
    // Si los costos fallan, el stock se sigue pudiendo usar
    setCostError(!!costResult.error)
    setCosts(costResult.costs)
    if (err) setError(err.message)
    else setProducts(data || [])
    setLoading(false)
  }

  const stockOf = (p: Product) => p.stock ?? 0
  const minOf = (p: Product) => p.stock_minimo ?? 2

  const filtered = useMemo(() => {
    const q = search.toLowerCase()
    return products
      .filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.identifier.toLowerCase().includes(q) ||
          (p.barcode || '').toLowerCase().includes(q)
      )
      .filter((p) => {
        if (filter === 'agotado') return stockOf(p) === 0
        if (filter === 'sin-costo') return stockOf(p) > 0 && costs[p.id] === undefined
        if (filter === 'bajo') return stockOf(p) > 0 && stockOf(p) <= minOf(p)
        return true
      })
  }, [products, search, filter, costs])

  const totals = useMemo(() => {
    const unidades = products.reduce((s, p) => s + stockOf(p), 0)
    const agotados = products.filter((p) => stockOf(p) === 0).length
    const bajos = products.filter((p) => stockOf(p) > 0 && stockOf(p) <= minOf(p)).length
    return { unidades, agotados, bajos }
  }, [products])

  const profit = useMemo(() => inventoryProfit(products, costs), [products, costs])

  const openEditor = (id: string, m: Mode) => {
    setEditing(id)
    setMode(m)
    setAmount(m === 'costo' ? (costs[id]?.toString() ?? '') : '')
  }

  const save = async (p: Product) => {
    const n = parseInt(amount, 10)
    if (Number.isNaN(n)) return
    if (mode === 'costo') {
      if (n < 0) return alert('El costo no puede ser negativo')
      setSaving(true)
      const { error: err } = await saveProductCost(p.id, n)
      setSaving(false)
      if (err) return alert(err.message)
      setCosts((prev) => ({ ...prev, [p.id]: n }))
      return setEditing(null)
    }
    if (mode === 'entrada' && n === 0) return
    // En "ajuste" el usuario escribe el stock real contado; calculamos la diferencia.
    const delta = mode === 'entrada' ? n : n - stockOf(p)
    if (mode === 'entrada' && n < 0) return alert('La entrada debe ser positiva')
    if (mode === 'ajuste' && n < 0) return alert('El stock no puede ser negativo')
    if (delta === 0) return setEditing(null)

    setSaving(true)
    const { data, error: err } = await adjustStock(p.id, delta, mode)
    setSaving(false)
    if (err) return alert(err.message)
    const nuevo = data as number
    setProducts((prev) =>
      prev.map((x) => (x.id === p.id ? { ...x, stock: nuevo, available: nuevo > 0 } : x))
    )
    setEditing(null)
  }

  if (loading) return <p className="rounded-xl bg-white p-6 shadow-sm">Cargando inventario...</p>

  return (
    <div className="space-y-6">
      <header className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-xl font-semibold sm:text-2xl">Inventario</h1>
        <div className="mt-4 grid grid-cols-3 gap-3 text-center">
          <div className="rounded-lg bg-slate-50 p-3">
            <p className="text-2xl font-semibold">{totals.unidades}</p>
            <p className="text-xs text-slate-600">unidades en stock</p>
          </div>
          <button onClick={() => setFilter('bajo')} className="rounded-lg bg-amber-50 p-3">
            <p className="text-2xl font-semibold text-amber-700">{totals.bajos}</p>
            <p className="text-xs text-amber-800">stock bajo</p>
          </button>
          <button onClick={() => setFilter('agotado')} className="rounded-lg bg-red-50 p-3">
            <p className="text-2xl font-semibold text-red-700">{totals.agotados}</p>
            <p className="text-xs text-red-800">agotados</p>
          </button>
        </div>

        {costError ? (
          <p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
            No se pudieron cargar los costos, así que no puedo calcular la ganancia.
          </p>
        ) : (
          <div className="mt-4 rounded-lg border border-green-200 bg-green-50 p-4">
            <p className="text-sm font-medium text-green-900">Si vendes todo el stock, ganas</p>
            <p className={`text-3xl font-semibold ${profit.ganancia < 0 ? 'text-red-700' : 'text-green-700'}`}>
              {formatPrice(profit.ganancia)}
            </p>
            <p className="mt-1 text-sm text-slate-700">
              Venta total {formatPrice(profit.ventas)} · Costo registrado {formatPrice(profit.costo)}
            </p>
            {profit.sinCosto > 0 && (
              <button
                onClick={() => setFilter('sin-costo')}
                className="mt-2 text-left text-sm font-medium text-amber-800 underline"
              >
                Faltan {profit.sinCosto} producto(s) sin costo, que no están sumados en la ganancia. Ver cuáles
              </button>
            )}
          </div>
        )}
      </header>

      {error && <div className="rounded-xl bg-red-50 p-4 text-red-700">{error}</div>}

      <div className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            placeholder="Buscar por nombre, identificador o código..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 rounded-md border border-slate-200 px-4 py-2 focus:border-slate-900 focus:outline-none"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as Filter)}
            className="rounded-md border border-slate-200 px-3 py-2"
          >
            <option value="todos">Todos</option>
            <option value="bajo">Stock bajo</option>
            <option value="agotado">Agotados</option>
            <option value="sin-costo">Sin costo</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <p className="py-8 text-center text-slate-600">No hay productos</p>
        ) : (
          <ul className="divide-y">
            {filtered.map((p) => {
              const s = stockOf(p)
              const cost = costs[p.id]
              const color =
                s === 0 ? 'bg-red-100 text-red-700' : s <= minOf(p) ? 'bg-amber-100 text-amber-800' : 'bg-green-100 text-green-700'
              return (
                <li key={p.id} className="py-3">
                  <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap sm:gap-3">
                    <div className="w-full min-w-0 sm:w-auto sm:flex-1">
                      <p className="truncate font-medium">{p.name}</p>
                      <p className="text-xs text-slate-500">
                        {p.identifier}
                        {p.barcode ? ` · ${p.barcode}` : ''}
                      </p>
                      {!costError && (
                        <p className="text-xs text-slate-600">
                          Venta {formatPrice(salePrice(p))} ·{' '}
                          {cost === undefined ? (
                            <span className="text-amber-700">sin costo</span>
                          ) : (
                            <>
                              Costo {formatPrice(cost)} ·{' '}
                              <span className={salePrice(p) < cost ? 'text-red-700' : 'text-green-700'}>
                                Ganas {formatPrice((salePrice(p) - cost) * s)}
                              </span>
                            </>
                          )}
                        </p>
                      )}
                    </div>
                    <span className={`rounded-full px-3 py-1 text-sm font-semibold ${color}`}>{s}</span>
                    <button
                      onClick={() => openEditor(p.id, 'entrada')}
                      className="rounded-md bg-slate-900 px-3 py-1 text-xs font-medium text-white hover:bg-slate-700"
                    >
                      + Ingresar
                    </button>
                    <button
                      onClick={() => openEditor(p.id, 'ajuste')}
                      className="rounded-md bg-slate-200 px-3 py-1 text-xs hover:bg-slate-300"
                    >
                      Ajustar
                    </button>
                    {!costError && (
                      <button
                        onClick={() => openEditor(p.id, 'costo')}
                        className="rounded-md bg-slate-200 px-3 py-1 text-xs hover:bg-slate-300"
                      >
                        Costo
                      </button>
                    )}
                  </div>
                  {editing === p.id && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault()
                        save(p)
                      }}
                      className="mt-2 flex items-center gap-2 rounded-lg bg-slate-50 p-2"
                    >
                      <label className="text-xs text-slate-600">
                        {MODE_LABEL[mode]}
                      </label>
                      <input
                        autoFocus
                        type="number"
                        inputMode="numeric"
                        min={0}
                        value={amount}
                        onChange={(e) => setAmount(e.target.value)}
                        className="w-24 rounded-md border border-slate-200 px-2 py-1"
                      />
                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-md bg-green-600 px-3 py-1 text-xs font-medium text-white disabled:opacity-50"
                      >
                        {saving ? 'Guardando...' : 'Guardar'}
                      </button>
                      <button type="button" onClick={() => setEditing(null)} className="text-xs text-slate-600">
                        Cancelar
                      </button>
                    </form>
                  )}
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </div>
  )
}
