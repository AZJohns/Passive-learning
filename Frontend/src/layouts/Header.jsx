import { NavLink, useNavigate } from "react-router";
import { Menu } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { PATHS } from "../routes/paths";
import BrandLogo from "../components/BrandLogo";
import { getUserName, getUserInitial } from "../utils/userProfile";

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
            {/* Botón hamburguesa (solo si la página tiene panel lateral).
                CAMBIO: va pegado al margen izquierdo de la pantalla, fuera del
                contenedor centrado, para que el logo no se mueva de su sitio. */}
            {onMenuClick && (
                <button
                    ref={menuButtonRef}
                    type="button"
                    onClick={onMenuClick}
                    aria-label="Abrir menú"
                    aria-expanded={menuOpen}
                    aria-controls="dashboard-menu"
                    className="absolute left-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-secondary hover:bg-bg hover:text-text focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                >
                    <Menu className="h-5 w-5" />
                </button>
            )}

            {/* Con hamburguesa, en pantallas estrechas se deja hueco a la
                izquierda (pl-14) para que no tape el logo; desde xl hay
                margen de sobra y el logo vuelve a su posición normal. */}
            <div
                className={`mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 ${onMenuClick ? 'pl-14 sm:pl-14 xl:pl-6' : ''
                    }`}
            >

                {/* Logo */}
                <NavLink
                    to={logoTarget}
                    aria-label="Passive Learning, ir al inicio"
                    className="flex items-center gap-2.5"
                >
                    <BrandLogo />
                </NavLink>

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

                    {/* "Biblioteca": todas las frases (ruta protegida). */}
                    <NavLink to={PATHS.LIBRARY} className={navLinkClass}>
                        {({ isActive }) => (
                            <>Biblioteca {isActive && (
                                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-primary" />
                            )}
                            </>
                        )}
                    </NavLink>
                    <NavLink to={PATHS.VERBS} className={navLinkClass}>
                        {({ isActive }) => (
                            <>Verbos {isActive && (
                                <span className="absolute bottom-0 left-0 h-0.5 w-full rounded-full bg-primary" />
                            )}
                            </>
                        )}
                    </NavLink>


                    {/* CAMBIO: eliminado "Progreso". */}
                </nav>

                {/* Cuenta: cambia según haya sesión o no.
                    Con sesión: avatar con la inicial del nombre (lleva a la
                    configuración del perfil). Cerrar sesión está en el panel
                    lateral; sin panel, se muestra también aquí. */}
                <div className={`items-center gap-3 ${user ? "flex" : "hidden md:flex"}`}>
                    {user ? (
                        <>
                            {!onMenuClick && (
                                <button
                                    type="button"
                                    onClick={handleLogout}
                                    className=" rounded-md bg-primary px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active cursor-pointer "
                                >
                                    Cerrar sesión
                                </button>
                            )}
                            <NavLink
                                to={PATHS.SETTINGS}
                                aria-label={`Configuración del perfil de ${getUserName(user)}`}
                                title="Configuración del perfil"
                                className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-white transition-colors hover:bg-primary-hover focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2"
                            >
                                <span aria-hidden="true">{getUserInitial(user)}</span>
                            </NavLink>
                        </>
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