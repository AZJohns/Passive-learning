import './App.css'

import { Routes, Route, Navigate } from 'react-router'

import { PATHS } from './routes/paths'
import ProtectedRoute from './routes/ProtectedRoute'
import PublicOnlyRoute from './routes/PublicOnlyRoute'

import HomePublic from './pages/HomePublic'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import DashboardPage from './pages/DashboardPage'
import LessonCard from './components/LessonCard'
import NotFoundPage from './pages/NotFoundPage'
import LegalPage from './pages/LegalPage'
import BreakdownPage from './pages/BreakdownPage'
import SettingsPage from './pages/SettingsPage'
import VerbsPage from './pages/VerbsPage'
import LibraryPage from './pages/LibraryPage'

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
        {/* Páginas legales (términos, privacidad, cookies, aviso legal).
            LegalPage busca la página por :slug en LEGAL_PAGES (paths.js). */}
        <Route path="/legal/:slug" element={<LegalPage />} />

        {/* 2. RUTAS SOLO PARA INVITADOS ----------------------------------- */}
        <Route element={<PublicOnlyRoute />}>
          <Route path={PATHS.LOGIN} element={<LoginPage />} />
          <Route path={PATHS.REGISTER} element={<RegisterPage />} />
        </Route>

        {/* 3. RUTAS PROTEGIDAS (requieren sesión) ------------------------- */}
        <Route element={<ProtectedRoute />}>
          {/* Página principal tras el login: frase del día y "Sigue escuchando". */}
          <Route path={PATHS.DASHBOARD} element={<DashboardPage />} />
          {/* CAMBIO: /home ya no tiene página propia; la lección de hoy vive
              en /dashboard. Redirigimos para no romper enlaces antiguos. */}
          <Route path={PATHS.HOME} element={<Navigate to={PATHS.DASHBOARD} replace />} />
          <Route path={PATHS.LESSON} element={<LessonCard />} />
          {/* Desglose de una frase (página secundaria del dashboard). */}
          <Route path={PATHS.BREAKDOWN} element={<BreakdownPage />} />
          {/* Lista de verbos con sus formas. */}
          <Route path={PATHS.VERBS} element={<VerbsPage />} />
          <Route path={PATHS.LIBRARY} element={<LibraryPage />} />
          {/* Configuración del perfil (avatar del header). Provisional. */}
          <Route path={PATHS.SETTINGS} element={<SettingsPage />} />
          <Route path={PATHS.SETTINGS_SECTION} element={<SettingsPage />} />
        </Route>

        {/* Cualquier otra URL: 404 (libre). */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </div>
  )
}

export default App
