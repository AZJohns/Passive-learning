import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { LogOut, BookOpen, GraduationCap, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PATHS } from '../routes/paths';

/**
 * Página de prueba posterior al login (ruta protegida /dashboard).
 *
 * PROVISIONAL: su contenido definitivo se decidirá más adelante.
 * De momento sirve para comprobar que:
 *   1. el login redirige aquí,
 *   2. solo se ve con sesión de Supabase,
 *   3. se puede cerrar sesión y volver a la parte pública.
 */
export default function DashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    // Supabase guarda los datos extra del registro (name) en user_metadata.
    const displayName = user?.user_metadata?.name || user?.email || 'usuario';

    const handleLogout = async () => {
        setError('');
        setLoggingOut(true);
        try {
            await logout();
            // replace: el botón "atrás" no debe devolver a una página protegida.
            navigate(PATHS.HOME_PUBLIC, { replace: true });
        } catch (err) {
            // AuthContext ya limpia el usuario aunque falle la red, así que
            // ProtectedRoute nos sacará de aquí. Solo mostramos el aviso.
            setError(err?.message || 'No se pudo cerrar la sesión.');
            setLoggingOut(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-4">
            <div className="w-full max-w-lg bg-white rounded-2xl shadow-xl shadow-slate-200/80 border border-slate-100 overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-blue-500 via-blue-600 to-indigo-600" />

                <div className="p-8 sm:p-10 space-y-6">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold uppercase tracking-wider">
                        Página de prueba
                    </span>

                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">
                            Hola, {displayName}
                        </h1>
                        <p className="text-sm text-slate-500 mt-1">
                            Has iniciado sesión correctamente. El contenido de esta
                            página se definirá más adelante.
                        </p>
                    </div>

                    {/* Datos de la sesión, útiles mientras desarrollamos. */}
                    <dl className="text-sm bg-slate-50 border border-slate-100 rounded-xl p-4 space-y-1">
                        <div className="flex gap-2">
                            <dt className="font-medium text-slate-700">Email:</dt>
                            <dd className="text-slate-600">{user?.email}</dd>
                        </div>
                    </dl>

                    {/* Accesos a las otras rutas protegidas ya existentes. */}
                    <nav aria-label="Secciones" className="grid gap-3 sm:grid-cols-2">
                        <Link
                            to={PATHS.HOME}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            <BookOpen className="w-4 h-4 text-blue-600" />
                            Lección de hoy
                        </Link>
                        <Link
                            to={PATHS.LESSON}
                            className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                        >
                            <GraduationCap className="w-4 h-4 text-blue-600" />
                            Lección aleatoria
                        </Link>
                    </nav>

                    {error && (
                        <p role="alert" className="text-sm text-red-700">
                            {error}
                        </p>
                    )}

                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-semibold rounded-xl text-sm flex items-center justify-center gap-2 cursor-pointer"
                    >
                        {loggingOut ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <LogOut className="w-4 h-4" />
                        )}
                        Cerrar sesión
                    </button>
                </div>
            </div>
        </div>
    );
}
