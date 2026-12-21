import { Navigate, Outlet } from 'react-router';
import { useAuth } from '../context/AuthContext';
import { AFTER_LOGIN_PATH } from './paths';
import FullScreenLoader from '../components/FullScreenLoader';

/**
 * Guarda de rutas "solo para invitados" (login y registro).
 *
 * Son rutas libres, pero no tiene sentido mostrarlas a quien ya tiene sesión:
 * en ese caso se le manda directamente a la página posterior al login.
 *
 * Se usa igual que ProtectedRoute, como layout route sin path:
 *
 *   <Route element={<PublicOnlyRoute />}>
 *     <Route path="/login" element={<LoginPage />} />
 *   </Route>
 */
export default function PublicOnlyRoute({ children }) {
    const { user, loading } = useAuth();

    // Esperamos a conocer la sesión para no mostrar el formulario un instante
    // y luego saltar al dashboard.
    if (loading) {
        return <FullScreenLoader />;
    }

    if (user) {
        return <Navigate to={AFTER_LOGIN_PATH} replace />;
    }

    return children ?? <Outlet />;
}
