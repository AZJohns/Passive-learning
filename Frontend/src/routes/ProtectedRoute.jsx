import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { PATHS } from './paths';
import FullScreenLoader from '../components/FullScreenLoader';

/**
 * Guarda de rutas protegidas.
 *
 * Se usa como "layout route" (un <Route> sin path) que envuelve a todas las
 * rutas que requieren sesión de Supabase:
 *
 *   <Route element={<ProtectedRoute />}>
 *     <Route path="/dashboard" element={<DashboardPage />} />
 *   </Route>
 *
 * - Mientras AuthContext comprueba la sesión inicial (loading), muestra un
 *   spinner. Así no se redirige a /login antes de saber si hay sesión.
 * - Sin sesión, redirige a /login y guarda en state.from la URL que el
 *   usuario quería abrir, para volver a ella después de iniciar sesión.
 * - Con sesión, renderiza la ruta hija mediante <Outlet />.
 *
 * También acepta children, para poder envolver un único componente si
 * hiciera falta: <ProtectedRoute><Pagina /></ProtectedRoute>.
 */
export default function ProtectedRoute({ children }) {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return <FullScreenLoader />;
    }

    if (!user) {
        return (
            <Navigate
                to={PATHS.LOGIN}
                replace
                // Guardamos ruta, query y hash para restaurarlos tras el login.
                state={{ from: location }}
            />
        );
    }

    return children ?? <Outlet />;
}
