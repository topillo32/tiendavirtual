import { useEffect, useRef, useState } from 'react'
import { BrowserMultiFormatReader, type IScannerControls } from '@zxing/browser'

type Props = {
  onDetected: (code: string) => void
  onClose: () => void
}

/**
 * Escáner de códigos de barras con la cámara trasera del celular.
 * Requiere HTTPS (Netlify ya lo entrega) o localhost.
 */
export function BarcodeScanner({ onDetected, onClose }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const lastRef = useRef<{ code: string; at: number }>({ code: '', at: 0 })
  const [error, setError] = useState<string | null>(null)
  const handlerRef = useRef(onDetected)
  handlerRef.current = onDetected

  useEffect(() => {
    let controls: IScannerControls | undefined
    let cancelled = false
    const reader = new BrowserMultiFormatReader()

    reader
      .decodeFromConstraints(
        { video: { facingMode: { ideal: 'environment' } }, audio: false },
        videoRef.current!,
        (result) => {
          if (!result) return
          const code = result.getText()
          const now = Date.now()
          // Evita leer el mismo código varias veces seguidas
          if (code === lastRef.current.code && now - lastRef.current.at < 2000) return
          lastRef.current = { code, at: now }
          navigator.vibrate?.(80)
          handlerRef.current(code)
        }
      )
      .then((c) => {
        if (cancelled) c.stop()
        else controls = c
      })
      .catch((e) => {
        setError(
          e?.name === 'NotAllowedError'
            ? 'Debes permitir el uso de la cámara en el navegador.'
            : 'No se pudo abrir la cámara.'
        )
      })

    return () => {
      cancelled = true
      controls?.stop()
    }
  }, [])

  return (
    <div className="relative overflow-hidden rounded-xl bg-black">
      <video ref={videoRef} className="h-56 w-full object-cover sm:h-72" muted playsInline />
      <div className="pointer-events-none absolute inset-x-8 top-1/2 h-0.5 -translate-y-1/2 bg-red-500/80" />
      {error && (
        <p className="absolute inset-x-0 bottom-0 bg-red-600 p-2 text-center text-sm text-white">{error}</p>
      )}
      <button
        onClick={onClose}
        className="absolute right-2 top-2 rounded-full bg-white/90 px-3 py-1 text-xs font-medium"
      >
        Cerrar cámara
      </button>
    </div>
  )
}
