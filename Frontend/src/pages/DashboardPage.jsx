import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import {
    Menu,
    X,
    BookOpen,
    UserRound,
    Settings,
    LogOut,
    Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PATHS } from '../routes/paths';

/**
 * Entradas del panel lateral.
 *
 * - to:       ruta a la que lleva. Si es null, la sección aún no existe y se
 *             muestra desactivada con la etiqueta "Pronto".
 * - Para activar una sección más adelante (por ejemplo el CRUD de perfil),
 *   basta con crear su página, añadir su ruta protegida en App.jsx y poner
 *   aquí su "to".
 */
const MENU_ITEMS = [
    { label: 'Lección de hoy', icon: BookOpen, to: PATHS.HOME },
    // PROVISIONAL: CRUD de perfil con sesiones guardadas, por definir.
    { label: 'Perfil', icon: UserRound, to: null },
    // PROVISIONAL: página de configuración, por definir.
    { label: 'Configuración', icon: Settings, to: null },
];

/**
 * Página de prueba posterior al login (ruta protegida /dashboard).
 *
 * Ocupa toda la pantalla. Arriba hay una barra con el botón de menú
 * (hamburguesa) que abre un panel lateral con las secciones y, al final del
 * panel, un botón discreto para cerrar sesión.
 *
 * El contenido central es PROVISIONAL: se definirá más adelante.
 */
export default function DashboardPage() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    // Estado del panel lateral (abierto / cerrado).
    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    // Referencia al botón hamburguesa para devolverle el foco al cerrar.
    const menuButtonRef = useRef(null);
    // Referencia al botón de cerrar del panel para darle el foco al abrir.
    const closeButtonRef = useRef(null);

    // Supabase guarda los datos extra del registro (name) en user_metadata.
    const displayName = user?.user_metadata?.name || user?.email || 'usuario';

    const closeMenu = () => {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
    };

    // Con el panel abierto: Escape lo cierra y el foco pasa al panel.
    useEffect(() => {
        if (!menuOpen) return undefined;

        closeButtonRef.current?.focus();

        const handleKeyDown = (event) => {
            if (event.key === 'Escape') {
                setMenuOpen(false);
                menuButtonRef.current?.focus();
            }
        };

        document.addEventListener('keydown', handleKeyDown);
        // Limpieza: quitamos el listener al cerrar el panel o desmontar.
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [menuOpen]);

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
        // min-h-dvh: alto completo también en móviles (barra del navegador).
        <div className="min-h-dvh w-full flex flex-col bg-[#F8FAFC]">
            {/* Barra superior con el botón de menú */}
            <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-slate-200 bg-white px-4">
                <button
                    ref={menuButtonRef}
                    type="button"
                    onClick={() => setMenuOpen(true)}
                    aria-label="Abrir menú"
                    aria-expanded={menuOpen}
                    aria-controls="dashboard-menu"
                    className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                >
                    <Menu className="h-5 w-5" />
                </button>
                <span className="font-bold text-slate-800">Passive Learning</span>
            </header>

            {/* Contenido principal: ocupa todo el espacio restante */}
            <main className="flex flex-1 flex-col items-center justify-center gap-3 p-6 text-center">
                <span className="inline-block px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-semibold uppercase tracking-wider">
                    Página de prueba
                </span>
                <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
                    Hola, {displayName}
                </h1>
                <p className="max-w-md text-sm text-slate-500">
                    Has iniciado sesión correctamente. Abre el menú para ir a las
                    secciones. El contenido de esta página se definirá más adelante.
                </p>
                {error && (
                    <p role="alert" className="text-sm text-red-700">
                        {error}
                    </p>
                )}
            </main>

            {/* Fondo oscuro detrás del panel; al pulsarlo se cierra el menú */}
            <div
                onClick={closeMenu}
                aria-hidden="true"
                className={`fixed inset-0 z-40 bg-slate-900/40 transition-opacity duration-200 ${
                    menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
            />

            {/* Panel lateral.
                Cerrado: se desplaza fuera de la pantalla y queda "inert"
                (ni foco, ni clics, ni lectores de pantalla). */}
            <aside
                id="dashboard-menu"
                aria-label="Menú principal"
                inert={!menuOpen}
                className={`fixed inset-y-0 left-0 z-50 flex w-72 max-w-[85vw] flex-col bg-white shadow-xl transition-transform duration-200 ${
                    menuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-14 items-center justify-between border-b border-slate-100 px-4">
                    <span className="font-bold text-slate-800">Menú</span>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={closeMenu}
                        aria-label="Cerrar menú"
                        className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                {/* Secciones: flex-1 empuja el botón de cerrar sesión abajo */}
                <nav aria-label="Secciones" className="flex-1 overflow-y-auto p-3">
                    <ul className="space-y-1">
                        {MENU_ITEMS.map(({ label, icon: Icon, to }) => (
                            <li key={label}>
                                {to ? (
                                    <Link
                                        to={to}
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
                                    >
                                        <Icon className="h-4 w-4 text-blue-600" />
                                        {label}
                                    </Link>
                                ) : (
                                    // Sección aún no disponible.
                                    <span
                                        aria-disabled="true"
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-400 cursor-not-allowed"
                                    >
                                        <Icon className="h-4 w-4" />
                                        {label}
                                        <span className="ml-auto rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                                            Pronto
                                        </span>
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                </nav>

                {/* Pie del panel: email y botón discreto de cerrar sesión */}
                <div className="flex items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
                    <span className="truncate text-xs text-slate-400">{user?.email}</span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-blue-500 cursor-pointer"
                    >
                        {loggingOut ? (
                            <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                            <LogOut className="h-4 w-4" />
                        )}
                    </button>
                </div>
            </aside>
        </div>
    );
}
