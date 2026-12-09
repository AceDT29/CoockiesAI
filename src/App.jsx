import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import Header from './components/Header'
import GuestOnlyRoute from './components/GuestOnlyRoute'
import WelcomePage from './pages/WelcomePage'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import AccountStatusPage from './pages/AccountStatusPage'
import QrRedirectPage from './pages/QrRedirectPage'

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/feed" element={<HomePage />} />
          <Route path="/demo" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route
            path="/login"
            element={
              <GuestOnlyRoute>
                <LoginPage />
              </GuestOnlyRoute>
            }
          />
          <Route
            path="/register"
            element={
              <GuestOnlyRoute>
                <RegisterPage />
              </GuestOnlyRoute>
            }
          />
          <Route path="/pendiente" element={<AccountStatusPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/q/:code" element={<QrRedirectPage />} />
          {/* Rutas dinámicas para cada negocio registrado */}
          <Route path="/:tenantSlug" element={<HomePage />} />
          <Route path="/:tenantSlug/catalogo" element={<CatalogPage />} />
          <Route path="/:tenantSlug/catalogo/:itemId" element={<CatalogPage />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
