import { NavLink, useNavigate } from "react-router";
import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PATHS } from "../routes/paths";

/**
 * Cabecera con logo, navegación y accesos de cuenta.
 *
 * Props opcionales (las usa /dashboard para su panel lateral):
 * - onMenuClick:    si se pasa, se muestra el botón hamburguesa a la izquierda.
 * - menuOpen:       estado del panel, para aria-expanded.
 * - menuButtonRef:  ref del botón, para devolverle el foco al cerrar el panel.
 */
export default function Header({ onMenuClick, menuOpen = false, menuButtonRef }) {
    const { user, logout } = useAuth();

    // CAMBIO: con sesión, el logo lleva a /dashboard (la lección de hoy);
    // sin sesión, a la home pública.
    const logoTarget = user ? PATHS.DASHBOARD : PATHS.HOME_PUBLIC;
    const navigate = useNavigate();

    const handleLogout = async () => {
        try {
            await logout();
        } catch (error) {
            // Aunque falle la red, AuthContext ya limpió el usuario local.
            console.error('Error al cerrar sesión:', error);
        }
        navigate(PATHS.HOME_PUBLIC, { replace: true });
    };

    const navLinkClass = ({ isActive }) =>
        `
      relative flex h-full items-center px-1
      text-sm font-medium
      transition-colors duration-200
      ${isActive
            ? "text-primary"
            : "text-secondary hover:text-text"
        }
    `;

    return (
        <header className="sticky top-0 z-50 w-full border-b border-border-subtle bg-surface">
            <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">

                <div className="flex items-center gap-2">
                {/* Botón hamburguesa (solo si la página tiene panel lateral) */}
                {onMenuClick && (
                    <button
                        ref={menuButtonRef}
                        type="button"
                        onClick={onMenuClick}
                        aria-label="Abrir menú"
                        aria-expanded={menuOpen}
                        aria-controls="dashboard-menu"
                        className="rounded-lg p-2 text-secondary hover:bg-bg hover:text-text focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                    >
                        <Menu className="h-5 w-5" />
                    </button>
                )}

                {/* Logo */}
                <NavLink
                    to={logoTarget}
                    aria-label="Passive Learning, ir al inicio"
                    className="flex items-center gap-2.5"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                        <svg
                            viewBox="0 0 24 24"
                            className="h-5 w-5"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                            <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                        </svg>
                    </div>

                    <span className="font-heading text-lg font-bold tracking-tight text-text">
                        Passive Learning
                    </span>
                </NavLink>
                </div>

                {/* Navegación */}
                <nav className="hidden h-full items-center gap-8 md:flex">
                    {/* CAMBIO: "Hoy" lleva a la lección de hoy, que ahora es
                        /dashboard (protegida), no a la home pública. */}
                    <NavLink
                        to={PATHS.DASHBOARD}
                        end
                        className={navLinkClass}
                    >
                        {({ isActive }) => (
                            <>Hoy {isActive && (
                                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-primary" />
                            )}
                            </>
                        )}
                    </NavLink>

                    {/* CAMBIO: "Biblioteca" todavía no tiene ruta.
                        Se muestra como texto desactivado; cuando exista la
                        página, se sustituye por un NavLink a su ruta. */}
                    <span
                        aria-disabled="true"
                        title="Próximamente"
                        className="flex h-full cursor-not-allowed items-center px-1 text-sm font-medium text-secondary opacity-60"
                    >
                        Biblioteca
                    </span>

                    {/* CAMBIO: eliminado "Progreso". */}
                </nav>

                {/* Cuenta: cambia según haya sesión o no.
                    CAMBIO: con sesión y panel lateral, cerrar sesión está en
                    el panel, así que aquí no se muestra nada. */}
                <div className="hidden items-center gap-3 md:flex">
                    {user ? (
                        !onMenuClick && (
                            <button
                                type="button"
                                onClick={handleLogout}
                                className=" rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active cursor-pointer "
                            >
                                Cerrar sesión
                            </button>
                        )
                    ) : (
                        <>
                            <NavLink
                                to={PATHS.LOGIN}
                                className=" rounded-md px-4 py-2 text-sm font-semibold text-secondary transition-colors hover:bg-bg hover:text-text "
                            >
                                Iniciar sesión
                            </NavLink>

                            <NavLink
                                to={PATHS.REGISTER}
                                className=" rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active "
                            >
                                Crear cuenta
                            </NavLink>
                        </>
                    )}
                </div>

            </div>
            {/* <section className="text-center max-w-xl mx-auto mb-10 md:mb-12">
                <div className="inline-flex items-center gap-space-xs px-3 py-1 rounded-full bg-surface-container text-on-surface-variant mb-3 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse"></span>
                    <span className="font-label-caps text-label-caps uppercase tracking-wider text-on-surface-variant">Lección de hoy · 24 de Octubre</span>
                </div>
                <h1 className="font-headline-lg text-headline-lg tracking-tight text-on-surface mb-2">Inmersión Diaria Asistida</h1>
                <p className="font-body-base text-body-base text-secondary max-w-md mx-auto">
                    Aprende mediante exposición natural y contextual, asimilando patrones sin memorización forzada.
                </p>
            </section> */}
        </header>





    );
}