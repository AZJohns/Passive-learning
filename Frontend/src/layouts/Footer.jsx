import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";
import { PATHS, LEGAL_PAGES } from "../routes/paths";
import BrandLogo from "../components/BrandLogo";

/**
 * Pie de página común.
 *
 * Columnas:
 *   - Marca: logo, lema y derechos reservados.
 *   - Aprender / Cuenta / Legal: enlaces agrupados por páginas.
 *
 * Una entrada con to: null aún no tiene página y se muestra en gris con
 * "Pronto". Para activarla, basta con darle su ruta.
 */
export default function Footer() {
    const { user } = useAuth();

    const sections = [
        {
            title: "Aprender",
            links: [
                // Sin sesión, "Lección de hoy" lleva a la home pública.
                { label: "Lección de hoy", to: user ? PATHS.DASHBOARD : PATHS.HOME_PUBLIC },
                // Ruta protegida: sin sesión, pide iniciar sesión y vuelve aquí.
                { label: "Biblioteca", to: PATHS.LIBRARY },
            ],
        },
        {
            title: "Cuenta",
            // Con sesión: configuración del perfil.
            // Sin sesión: accesos a login y registro.
            links: user
                ? [
                      { label: "Configuración", to: PATHS.SETTINGS },
                  ]
                : [
                      { label: "Iniciar sesión", to: PATHS.LOGIN },
                      { label: "Crear cuenta", to: PATHS.REGISTER },
                  ],
        },
        {
            title: "Legal",
            links: LEGAL_PAGES.map(({ title, path }) => ({ label: title, to: path })),
        },
    ];

    return (
        <footer className="mt-auto w-full border-t border-border-subtle bg-surface">
            <div className="mx-auto grid max-w-6xl gap-10 px-6 py-10 sm:grid-cols-2 lg:grid-cols-4">
                {/* Marca */}
                <div className="space-y-3">
                    <Link
                        to={user ? PATHS.DASHBOARD : PATHS.HOME_PUBLIC}
                        aria-label="Passive Learning, ir al inicio"
                        className="inline-flex"
                    >
                        <BrandLogo />
                    </Link>
                    <p className="text-sm text-secondary">
                        Aprende inglés con una lección al día.
                    </p>
                </div>

                {/* Secciones */}
                {sections.map((section) => (
                    <nav key={section.title} aria-label={section.title}>
                        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-text">
                            {section.title}
                        </h2>
                        <ul className="space-y-2 text-sm">
                            {section.links.map(({ label, to }) => (
                                <li key={label}>
                                    {to ? (
                                        <Link
                                            to={to}
                                            className="text-secondary transition-colors hover:text-primary"
                                        >
                                            {label}
                                        </Link>
                                    ) : (
                                        <span
                                            aria-disabled="true"
                                            className="cursor-not-allowed text-secondary opacity-60"
                                        >
                                            {label}{" "}
                                            <span className="text-[10px] uppercase tracking-wider">
                                                · Pronto
                                            </span>
                                        </span>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </nav>
                ))}
            </div>

            {/* Derechos reservados */}
            <div className="border-t border-border-subtle">
                <p className="mx-auto max-w-6xl px-6 py-4 text-xs text-secondary">
                    &copy; {new Date().getFullYear()} Passive Learning. Todos los derechos
                    reservados.
                </p>
            </div>
        </footer>
    );
}
