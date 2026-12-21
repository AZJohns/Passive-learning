import './App.css'

import { Routes, Route } from 'react-router'

import { PATHS } from './routes/paths'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicOnlyRoute from './routes/PublicOnlyRoute'

import HomePublic from './pages/HomePublic'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import Home from './pages/Home'
import LessonCard from './components/LessonCard'
import NotFoundPage from './pages/NotFoundPage'

/**
 * Mapa de rutas de la aplicación.
 *
 * Las rutas se agrupan en tres bloques mediante "layout routes" (un <Route>
 * sin path cuyo element decide si deja pasar o redirige):
 *
 *   1. Libres:            cualquiera las ve, con o sin sesión.
 *   2. Solo invitados:    login y registro; con sesión se redirige a /dashboard.
 *   3. Protegidas:        requieren sesión de Supabase; sin ella se va a /login.
 *
 * Para añadir una página nueva basta con colocar su <Route> en el bloque que
 * le corresponda; no hace falta envolverla a mano en ninguna guarda.
 */
function App() {
  return (
    <div className="App">
      <Routes>
        {/* 1. RUTAS LIBRES ------------------------------------------------ */}
        <Route path={PATHS.HOME_PUBLIC} element={<HomePublic />} />

        {/* 2. RUTAS SOLO PARA INVITADOS ----------------------------------- */}
        <Route element={<PublicOnlyRoute />}>
          <Route path={PATHS.LOGIN} element={<LoginPage />} />
          <Route path={PATHS.REGISTER} element={<RegisterPage />} />
        </Route>

        {/* 3. RUTAS PROTEGIDAS (requieren sesión) ------------------------- */}
        <Route element={<ProtectedRoute />}>
          {/* Página de prueba tras el login; contenido por definir. */}
          <Route path={PATHS.DASHBOARD} element={<DashboardPage />} />
          <Route path={PATHS.HOME} element={<Home />} />
          <Route path={PATHS.LESSON} element={<LessonCard />} />
        </Route>

        {/* Cualquier otra URL: 404 (libre). */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
