import { Link, NavLink, Navigate, useParams } from 'react-router';
import { ArrowLeft, Bell, ChevronRight, GraduationCap, Lock, Mail, User } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { PATHS } from '../routes/paths';
import { useAuth } from '../context/AuthContext';
import { getUserLevel } from '../utils/lessonLevels';
import { getLevelLabel } from '../data/englishLevels';
import { getNotificationPrefs } from '../utils/reminders';
import ProfileSettings from '../components/settings/ProfileSettings';
import LevelSettings from '../components/settings/LevelSettings';
import EmailSettings from '../components/settings/EmailSettings';
import PasswordSettings from '../components/settings/PasswordSettings';
import NotificationSettings from '../components/settings/NotificationSettings';

/**
 * Configuración de la cuenta (rutas protegidas /configuracion y
 * /configuracion/:seccion). Se llega desde el avatar del header, el panel
 * lateral y el footer.
 *
 * - /configuracion: lista de ajustes; cada uno con su icono, su nombre y
 *   su valor actual (p. ej. "Nivel de inglés · A2"), para reconocerlo de
 *   un vistazo. Al tocarlo se abre solo ese ajuste.
 * - /configuracion/:seccion: el ajuste abierto. En móvil, con "Ajustes"
 *   para volver a la lista; en tablet y escritorio, con el menú de
 *   secciones a la izquierda.
 *
 * Los datos se guardan en Supabase Auth (correo, contraseña y user_metadata).
 */
const SETTINGS_SECTIONS = [
    {
        slug: 'perfil',
        label: 'Perfil',
        icon: User,
        Component: ProfileSettings,
        value: (user) => user?.user_metadata?.name || 'Añade tu nombre',
    },
    {
        slug: 'nivel',
        label: 'Nivel de inglés',
        icon: GraduationCap,
        Component: LevelSettings,
        value: (user) => {
            const level = getUserLevel(user);
            if (!level) return 'Sin elegir';
            if (level === 'ALL') return getLevelLabel(level);
            return `${level} · ${getLevelLabel(level)}`;
        },
    },
    {
        slug: 'correo',
        label: 'Correo electrónico',
        icon: Mail,
        Component: EmailSettings,
        value: (user) => user?.email ?? '',
    },
    {
        slug: 'contrasena',
        label: 'Contraseña',
        icon: Lock,
        Component: PasswordSettings,
        value: () => 'Cambiar tu contraseña',
    },
    {
        slug: 'notificaciones',
        label: 'Notificaciones',
        icon: Bell,
        Component: NotificationSettings,
        value: (user) => {
            const prefs = getNotificationPrefs(user);
            const on = Object.values(prefs).filter(Boolean).length;
            if (on === 0) return 'Desactivadas';
            return on === Object.keys(prefs).length ? 'Activadas' : 'Algunas activadas';
        },
    },
];

const sectionPath = (slug) => `${PATHS.SETTINGS}/${slug}`;

/** Icono de un ajuste, dentro de un círculo de color. */
function SettingIcon({ icon: Icon }) {
    return (
        <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-tense-bg text-primary">
            <Icon aria-hidden="true" className="h-5 w-5" />
        </span>
    );
}

/** /configuracion: la lista de ajustes con su valor actual. */
function SettingsList({ user }) {
    return (
        <ul
            aria-label="Ajustes"
            className="mt-8 divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-widget"
        >
            {SETTINGS_SECTIONS.map(({ slug, label, icon, value }) => (
                <li key={slug}>
                    <Link
                        to={sectionPath(slug)}
                        className="flex items-center gap-4 px-4 py-4 transition-colors hover:bg-bg sm:px-5"
                    >
                        <SettingIcon icon={icon} />
                        <span className="min-w-0 flex-1">
                            <span className="block font-semibold text-text">{label}</span>
                            <span className="block truncate text-sm text-secondary">{value(user)}</span>
                        </span>
                        <ChevronRight aria-hidden="true" className="h-5 w-5 shrink-0 text-secondary" />
                    </Link>
                </li>
            ))}
        </ul>
    );
}

export default function SettingsPage() {
    const { seccion } = useParams();
    const { user } = useAuth();
    const section = SETTINGS_SECTIONS.find((item) => item.slug === seccion);

    // Una sección que no existe → la lista de ajustes.
    if (seccion && !section) {
        return <Navigate to={PATHS.SETTINGS} replace />;
    }

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
                {section ? (
                    <>
                        {/* Móvil: vuelta a la lista de ajustes */}
                        <Link
                            to={PATHS.SETTINGS}
                            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline md:hidden"
                        >
                            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
                            Ajustes
                        </Link>
                        <h1 className="mt-3 text-3xl font-bold tracking-tight text-text sm:text-4xl md:mt-0">
                            Configuración
                        </h1>

                        <div className="mt-8 grid gap-6 md:grid-cols-[220px_minmax(0,1fr)] md:items-start">
                            {/* Tablet y escritorio: menú de secciones */}
                            <nav aria-label="Secciones de configuración" className="hidden md:block">
                                <ul className="flex flex-col gap-1">
                                    {SETTINGS_SECTIONS.map(({ slug, label, icon: Icon }) => (
                                        <li key={slug}>
                                            <NavLink
                                                to={sectionPath(slug)}
                                                className={({ isActive }) =>
                                                    `flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                                                        isActive
                                                            ? 'bg-tense-bg text-primary'
                                                            : 'text-secondary hover:bg-surface hover:text-text'
                                                    }`
                                                }
                                            >
                                                <Icon aria-hidden="true" className="h-4 w-4" />
                                                {label}
                                            </NavLink>
                                        </li>
                                    ))}
                                </ul>
                            </nav>

                            {/* key: al cambiar de sección, el formulario empieza limpio. */}
                            <div className="min-w-0">
                                <section.Component key={section.slug} />
                            </div>
                        </div>
                    </>
                ) : (
                    <>
                        <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
                            Configuración
                        </h1>
                        <p className="mt-2 text-secondary">Toca un ajuste para cambiarlo.</p>
                        <SettingsList user={user} />
                    </>
                )}
            </div>
        </AppLayout>
    );
}
