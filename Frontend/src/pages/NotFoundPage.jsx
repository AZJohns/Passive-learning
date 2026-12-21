import { Link } from 'react-router';
import { PATHS } from '../routes/paths';

/**
 * Página 404 para cualquier URL que no coincida con ninguna ruta.
 * Es una ruta libre: se ve con o sin sesión.
 */
export default function NotFoundPage() {
    return (
        <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-[#F8FAFC] p-4 text-center">
            <h1 className="text-2xl font-bold text-slate-900">Página no encontrada</h1>
            <p className="text-sm text-slate-500">La dirección que buscas no existe.</p>
            <Link
                to={PATHS.HOME_PUBLIC}
                className="font-semibold text-blue-600 hover:text-blue-700"
            >
                Volver al inicio
            </Link>
        </div>
    );
}
