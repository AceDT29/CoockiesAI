import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { DataProvider } from './context/DataContext'
import Header from './components/Header'
import WelcomePage from './pages/WelcomePage'
import HomePage from './pages/HomePage'
import CatalogPage from './pages/CatalogPage'
import AdminPage from './pages/AdminPage'
import LoginPage from './pages/LoginPage'

function App() {
  return (
    <DataProvider>
      <BrowserRouter>
        <Header />
        <Routes>
          <Route path="/" element={<WelcomePage />} />
          <Route path="/feed" element={<HomePage />} />
          <Route path="/demo" element={<HomePage />} />
          <Route path="/catalogo" element={<CatalogPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/admin" element={<AdminPage />} />
          {/* Ruta dinámica para tenant individual en el futuro */}
          <Route path="/:tenantSlug" element={<HomePage />} />
          <Route path="/:tenantSlug/catalogo" element={<CatalogPage />} />
        </Routes>
      </BrowserRouter>
    </DataProvider>
  )
}

export default App
