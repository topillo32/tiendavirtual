import { useEffect, useState } from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import { onAuthStateChange } from './services/supabase/authService'
import { AdminLayout } from './layouts/AdminLayout'
import { PublicLayout } from './layouts/PublicLayout'
import { ProtectedRoute } from './routes/ProtectedRoute'
import { AdminLoginPage } from './pages/admin/AdminLoginPage'
import { AdminProductsPage } from './pages/admin/AdminProductsPage'
import { AdminProductFormPage } from './pages/admin/AdminProductFormPage'
import { AdminInventoryPage } from './pages/admin/AdminInventoryPage'
import { AdminSellPage } from './pages/admin/AdminSellPage'
import { AdminSalesSummaryPage } from './pages/admin/AdminSalesSummaryPage'
import { HomePage } from './pages/public/HomePage'
import { ProductsPage } from './pages/public/ProductsPage'
import { ProductDetailPage } from './pages/public/ProductDetailPage'
import { DiscountsPage } from './pages/public/DiscountsPage'
import { AdminQrPosterPage } from './pages/admin/AdminQrPosterPage'

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubscribe = onAuthStateChange((event, session) => {
      setIsAuthenticated(!!session)
      setLoading(false)
    })

    return () => {
      unsubscribe?.data?.subscription?.unsubscribe()
    }
  }, [])

  if (loading) {
    return <div className="flex h-screen items-center justify-center">Cargando...</div>
  }

  return (
    <Routes>
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/productos" element={<ProductsPage />} />
        <Route path="/descuentos" element={<DiscountsPage />} />
        <Route path="/producto/:id" element={<ProductDetailPage />} />
      </Route>

      <Route path="/admin/login" element={<AdminLoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="productos" replace />} />
        <Route path="productos" element={<AdminProductsPage />} />
        <Route path="productos/nuevo" element={<AdminProductFormPage />} />
        <Route path="productos/:id/editar" element={<AdminProductFormPage />} />
        <Route path="inventario" element={<AdminInventoryPage />} />
        <Route path="vender" element={<AdminSellPage />} />
        <Route path="ventas" element={<AdminSalesSummaryPage />} />
        <Route path="cartel-qr" element={<AdminQrPosterPage />} />
      </Route>
    </Routes>
  )
}

export default App
