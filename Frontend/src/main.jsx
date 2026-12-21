import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router'
import './index.css'
import App from './App.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {/* BrowserRouter por fuera: AuthProvider (o páginas dentro de él)
        pueden usar hooks del router como useNavigate. */}
    <BrowserRouter>
      {/* AuthProvider envuelve toda la app para que useAuth() funcione
          en ProtectedRoute, LoginPage, RegisterPage y el resto. */}
      <AuthProvider>
        <App />
      </AuthProvider>
    </BrowserRouter>
  </StrictMode>
)
