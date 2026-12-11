import { Outlet, Link, useLocation } from 'react-router-dom'
import { CartButton, CartDrawer } from '../components/CartDrawer'
import { WHATSAPP_NUMBER, whatsappLink } from '../config/store'

const navClass = (active: boolean) =>
  `rounded-lg px-3 py-2 transition sm:px-4 ${
    active ? 'bg-amber-400/10 text-amber-400' : 'text-zinc-400 hover:bg-zinc-800 hover:text-zinc-100'
  }`

const formatPhone = (n: string) => `+${n.slice(0, 2)} ${n.slice(2, 3)} ${n.slice(3, 7)} ${n.slice(7)}`

export function PublicLayout() {
  const { pathname } = useLocation()

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100">
      {/* Franja con los colores del escudo */}
      <div className="h-1 bg-gradient-to-r from-amber-500 via-amber-300 to-reina-400" />
      <header className="sticky top-0 z-20 border-b border-zinc-800/80 bg-zinc-950/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-4 py-2 sm:px-6">
          <Link to="/" className="flex items-center gap-3" aria-label="Inicio">
            <img src="/logo-128.png" alt="Casilla Libre" className="h-14 w-auto drop-shadow-[0_0_12px_rgba(251,191,36,0.25)] sm:h-16" />
            <span className="hidden leading-none sm:block">
              <span className="block text-xl font-black tracking-tight">
                Casilla<span className="text-amber-400">Store</span>
              </span>
              <span className="mt-1 block text-[11px] font-semibold uppercase tracking-[0.2em] text-reina-400">
                Juegos de mesa · 3D
              </span>
            </span>
          </Link>
          <nav className="flex items-center gap-0.5 text-sm font-semibold sm:gap-1">
            <Link to="/productos" className={navClass(pathname === '/productos')}>
              Catálogo
            </Link>
            <Link to="/descuentos" className={navClass(pathname === '/descuentos')}>
              Ofertas
            </Link>
            <CartButton />
          </nav>
        </div>
      </header>
      <CartDrawer />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="mt-24 border-t border-zinc-800 bg-zinc-950 py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="grid gap-10 sm:grid-cols-3">
            <div className="flex items-start gap-4">
              <img src="/logo-128.png" alt="Casilla Libre" className="h-20 w-auto" />
              <div>
                <p className="text-lg font-black">
                  Casilla<span className="text-amber-400">Store</span>
                </p>
                <p className="mt-2 text-sm leading-relaxed text-zinc-500">
                  La tienda de Casilla Libre: juegos de mesa y piezas impresas en 3D, hechas con pasión y detalle.
                </p>
              </div>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-reina-400">Tienda</h4>
              <ul className="space-y-2 text-sm text-zinc-400">
                <li><Link to="/" className="transition hover:text-amber-400">Inicio</Link></li>
                <li><Link to="/productos" className="transition hover:text-amber-400">Catálogo completo</Link></li>
                <li><Link to="/descuentos" className="transition hover:text-amber-400">Ofertas</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-widest text-reina-400">Contacto</h4>
              <a
                href={whatsappLink('¡Hola! Tengo una consulta sobre la tienda.')}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#25D366]/40 px-4 py-2 text-sm font-semibold text-[#25D366] transition hover:bg-[#25D366]/10"
              >
                WhatsApp {formatPhone(WHATSAPP_NUMBER)}
              </a>
              <p className="mt-3 text-sm text-zinc-500">Pedidos y consultas por WhatsApp.</p>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-zinc-800 pt-6 text-xs text-zinc-600 sm:flex-row sm:items-center sm:justify-between">
            <p>© {new Date().getFullYear()} Casilla Libre · Todos los derechos reservados.</p>
            <Link to="/admin/login" className="text-zinc-700 transition hover:text-zinc-400">
              Acceso administrador
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
