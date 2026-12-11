import { useEffect, useState } from 'react'
import QRCode from 'qrcode'
import { STORE_NAME, WHATSAPP_NUMBER } from '../../config/store'

const formatPhone = (n: string) => `+${n.slice(0, 2)} ${n.slice(2, 3)} ${n.slice(3, 7)} ${n.slice(7)}`

export function AdminQrPosterPage() {
  const [url, setUrl] = useState(`${window.location.origin}/productos`)
  const [title, setTitle] = useState('¡Mira todo nuestro catálogo!')
  const [subtitle, setSubtitle] = useState('Escanea con la cámara de tu celular')
  const [qr, setQr] = useState('')

  useEffect(() => {
    QRCode.toDataURL(url, { width: 600, margin: 1, errorCorrectionLevel: 'M' })
      .then(setQr)
      .catch(() => setQr(''))
  }, [url])

  return (
    <div className="space-y-6">
      <style>{`
        @media print {
          body * { visibility: hidden; }
          #qr-poster, #qr-poster * { visibility: visible; }
          #qr-poster { position: absolute; inset: 0; margin: 0; box-shadow: none; border: none; }
          @page { size: A4 portrait; margin: 12mm; }
        }
      `}</style>

      <header className="rounded-xl bg-white p-4 shadow-sm sm:p-6">
        <h1 className="text-xl font-semibold sm:text-2xl">Cartel QR para el stand</h1>
        <p className="mt-1 text-sm text-slate-600">
          Ajusta los textos y presiona Imprimir. Sale en una hoja tamaño carta/A4.
        </p>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <label className="text-sm">
            <span className="text-slate-600">Enlace</span>
            <input value={url} onChange={(e) => setUrl(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" />
          </label>
          <label className="text-sm">
            <span className="text-slate-600">Título</span>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" />
          </label>
          <label className="text-sm">
            <span className="text-slate-600">Subtítulo</span>
            <input value={subtitle} onChange={(e) => setSubtitle(e.target.value)} className="mt-1 w-full rounded-md border px-3 py-2" />
          </label>
        </div>
        <button
          onClick={() => window.print()}
          className="mt-4 rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
        >
          🖨️ Imprimir cartel
        </button>
        {qr && (
          <a href={qr} download="qr-catalogo.png" className="ml-3 text-sm text-slate-700 underline">
            Descargar solo el QR
          </a>
        )}
      </header>

      <div
        id="qr-poster"
        className="mx-auto flex max-w-xl flex-col items-center gap-6 rounded-2xl border bg-white p-10 text-center shadow-sm"
      >
        <p className="text-4xl font-black tracking-tight text-zinc-900">
          🎲 Casilla<span className="text-amber-500">Store</span>
        </p>
        <p className="text-2xl font-bold text-zinc-800">{title}</p>
        {qr && <img src={qr} alt="QR del catálogo" className="w-80 max-w-full" />}
        <p className="text-lg text-zinc-600">{subtitle}</p>
        <div className="space-y-1 text-lg text-zinc-800">
          <p>
            📱 Pedidos por WhatsApp: <strong>{formatPhone(WHATSAPP_NUMBER)}</strong>
          </p>
          <p className="text-sm text-zinc-500">{url.replace(/^https?:\/\//, '')}</p>
        </div>
        <p className="text-sm text-zinc-400">🎄 ¡Felices fiestas te desea {STORE_NAME}! 🎄</p>
      </div>
    </div>
  )
}
