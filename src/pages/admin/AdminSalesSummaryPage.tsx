import { useEffect, useMemo, useState } from 'react'
import { getSalesSince, type Sale } from '../../services/supabase/stockService'
import { formatPrice } from '../../utils/price'

const PAYMENT_LABEL: Record<string, string> = {
  efectivo: 'Efectivo',
  debito: 'Débito',
  credito: 'Crédito',
  transferencia: 'Transferencia',
  otro: 'Otro',
}

function toInputDate(d: Date) {
  const off = d.getTimezoneOffset() * 60000
  return new Date(d.getTime() - off).toISOString().slice(0, 10)
}

export function AdminSalesSummaryPage() {
  const [day, setDay] = useState(toInputDate(new Date()))
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      setError(null)
      const [y, m, d] = day.split('-').map(Number)
      const start = new Date(y, m - 1, d)
      const end = new Date(y, m - 1, d + 1)
      const { data, error: err } = await getSalesSince(start)
      if (err) setError(err.message)
      else setSales(((data as Sale[]) || []).filter((s) => new Date(s.created_at) < end))
      setLoading(false)
    }
    load()
  }, [day])

  const resumen = useMemo(() => {
    const total = sales.reduce((s, v) => s + Number(v.total), 0)
    const porPago: Record<string, number> = {}
    const porProducto: Record<string, { nombre: string; unidades: number; monto: number }> = {}
    for (const v of sales) {
      porPago[v.payment_method] = (porPago[v.payment_method] || 0) + Number(v.total)
      for (const it of v.sale_items || []) {
        const r = (porProducto[it.product_id] ||= { nombre: it.product_name, unidades: 0, monto: 0 })
        r.unidades += it.quantity
        r.monto += Number(it.subtotal)
      }
    }
    const productos = Object.values(porProducto).sort((a, b) => b.unidades - a.unidades)
    const unidades = productos.reduce((s, p) => s + p.unidades, 0)
    return { total, porPago, productos, unidades }
  }, [sales])

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 rounded-xl bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <h1 className="text-xl font-semibold sm:text-2xl">Ventas del día</h1>
        <input
          type="date"
          value={day}
          onChange={(e) => setDay(e.target.value)}
          className="rounded-md border border-slate-200 px-3 py-2"
        />
      </header>

      {error && <div className="rounded-xl bg-red-50 p-4 text-red-700">{error}</div>}

      {loading ? (
        <p className="rounded-xl bg-white p-6 shadow-sm">Cargando...</p>
      ) : (
        <>
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-2xl font-semibold">{formatPrice(resumen.total)}</p>
              <p className="text-xs text-slate-600">total vendido</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-2xl font-semibold">{sales.length}</p>
              <p className="text-xs text-slate-600">ventas</p>
            </div>
            <div className="rounded-xl bg-white p-4 shadow-sm">
              <p className="text-2xl font-semibold">{resumen.unidades}</p>
              <p className="text-xs text-slate-600">unidades</p>
            </div>
          </div>

          <section className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-3 font-semibold">Por medio de pago</h2>
            {Object.keys(resumen.porPago).length === 0 ? (
              <p className="text-sm text-slate-500">Sin ventas este día</p>
            ) : (
              <ul className="space-y-1 text-sm">
                {Object.entries(resumen.porPago).map(([k, v]) => (
                  <li key={k} className="flex justify-between">
                    <span>{PAYMENT_LABEL[k] || k}</span>
                    <span className="font-semibold">{formatPrice(v)}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
            <h2 className="mb-3 font-semibold">Productos vendidos</h2>
            <ul className="divide-y text-sm">
              {resumen.productos.map((p) => (
                <li key={p.nombre} className="flex justify-between py-2">
                  <span>
                    {p.nombre} <span className="text-slate-500">× {p.unidades}</span>
                  </span>
                  <span className="font-semibold">{formatPrice(p.monto)}</span>
                </li>
              ))}
            </ul>
          </section>
        </>
      )}
    </div>
  )
}
