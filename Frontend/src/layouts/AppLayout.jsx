import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { X, BookOpen, Layers, Languages, Library, Settings, LogOut, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PATHS } from '../routes/paths';
import Header from './Header';
import Footer from './Footer';
import ReminderPopup from '../components/notifications/ReminderPopup';

/**
 * Entradas del panel lateral.
 *
 * - to: ruta a la que lleva. Si es null, la sección aún no existe y se
 *       muestra desactivada con la etiqueta "Pronto".
 *
 * CAMBIO: "Perfil" sale del panel (el perfil se abre desde el avatar del
 * header) y entra "Desglosar frase" como acceso rápido.
 */
const MENU_ITEMS = [
    { label: 'Lección de hoy', icon: BookOpen, to: PATHS.DASHBOARD },
    { label: 'Desglosar frase', icon: Layers, to: PATHS.BREAKDOWN },
    { label: 'Biblioteca', icon: Library, to: PATHS.LIBRARY },
    { label: 'Verbos', icon: Languages, to: PATHS.VERBS },
    { label: 'Configuración', icon: Settings, to: PATHS.SETTINGS },
];

/**
 * Esqueleto de las páginas con sesión: Header con hamburguesa, contenido,
 * Footer y el panel lateral con las secciones y el botón discreto de
 * cerrar sesión abajo.
 *
 * CAMBIO: antes vivía dentro de DashboardPage. Se separa para que la página
 * de desglose y la de configuración tengan el mismo menú.
 */
export default function AppLayout({ children }) {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const [menuOpen, setMenuOpen] = useState(false);
    const [loggingOut, setLoggingOut] = useState(false);
    const [error, setError] = useState('');

    // Al cambiar de página (p. ej. "Ver todas" → Biblioteca) se empieza
    // desde arriba, no a la altura en la que estaba la página anterior.
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo(0, 0);
    }, [pathname]);

    // Foco: al abrir va al botón de cerrar; al cerrar vuelve a la hamburguesa.
    const menuButtonRef = useRef(null);
    const closeButtonRef = useRef(null);

    const closeMenu = () => {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
    };

    // Con el panel abierto: Escape lo cierra.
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
        <div className="min-h-dvh w-full flex flex-col bg-bg">
            <Header
                onMenuClick={() => setMenuOpen(true)}
                menuOpen={menuOpen}
                menuButtonRef={menuButtonRef}
            />

            <main className="flex-1">
                {error && (
                    <p role="alert" className="px-4 pt-4 text-center text-sm text-red-700">
                        {error}
                    </p>
                )}
                {children}
            </main>

            <Footer />

            {/* Recordatorios del día (Configuración → Notificaciones) */}
            <ReminderPopup />

            {/* Fondo oscuro detrás del panel; al pulsarlo se cierra el menú */}
            <div
                onClick={closeMenu}
                aria-hidden="true"
                className={`fixed inset-0 z-[55] bg-slate-900/40 transition-opacity duration-200 ${
                    menuOpen ? 'opacity-100' : 'pointer-events-none opacity-0'
                }`}
            />

            {/* Panel lateral. Cerrado: fuera de la pantalla e "inert"
                (ni foco, ni clics, ni lectores de pantalla). */}
            <aside
                id="dashboard-menu"
                aria-label="Menú principal"
                inert={!menuOpen}
                className={`fixed inset-y-0 left-0 z-[60] flex w-72 max-w-[85vw] flex-col bg-surface shadow-xl transition-transform duration-200 ${
                    menuOpen ? 'translate-x-0' : '-translate-x-full'
                }`}
            >
                <div className="flex h-14 items-center justify-between border-b border-border-subtle px-4">
                    <span className="font-bold text-text">Menú</span>
                    <button
                        ref={closeButtonRef}
                        type="button"
                        onClick={closeMenu}
                        aria-label="Cerrar menú"
                        className="rounded-lg p-2 text-secondary hover:bg-bg focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
                                        className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-text hover:bg-bg"
                                    >
                                        <Icon className="h-4 w-4 text-primary" />
                                        {label}
                                    </Link>
                                ) : (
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
                <div className="flex items-center justify-between gap-2 border-t border-border-subtle px-4 py-3">
                    <span className="truncate text-xs text-slate-400">{user?.email}</span>
                    <button
                        type="button"
                        onClick={handleLogout}
                        disabled={loggingOut}
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                        className="rounded-md p-1.5 text-slate-400 hover:bg-bg hover:text-secondary disabled:opacity-60 focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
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
