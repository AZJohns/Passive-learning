import { NavLink, Navigate, useParams } from 'react-router';
import { User, GraduationCap, Mail, Lock, Bell } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import { PATHS } from '../routes/paths';
import ProfileSettings from '../components/settings/ProfileSettings';
import LevelSettings from '../components/settings/LevelSettings';
import EmailSettings from '../components/settings/EmailSettings';
import PasswordSettings from '../components/settings/PasswordSettings';
import NotificationSettings from '../components/settings/NotificationSettings';

/**
 * Configuración de la cuenta (ruta protegida /configuracion/:seccion).
 * Se llega desde el avatar del header, el panel lateral y el footer.
 *
 * Cada sección tiene su propia URL (/configuracion/nivel, /configuracion/correo…)
 * para poder enlazarla directamente. Los datos se guardan en Supabase Auth
 * (correo, contraseña y user_metadata).
 */
const SETTINGS_SECTIONS = [
    { slug: 'perfil', label: 'Perfil', icon: User, Component: ProfileSettings },
    { slug: 'nivel', label: 'Nivel de inglés', icon: GraduationCap, Component: LevelSettings },
    { slug: 'correo', label: 'Correo electrónico', icon: Mail, Component: EmailSettings },
    { slug: 'contrasena', label: 'Contraseña', icon: Lock, Component: PasswordSettings },
    { slug: 'notificaciones', label: 'Notificaciones', icon: Bell, Component: NotificationSettings },
];

const sectionPath = (slug) => `${PATHS.SETTINGS}/${slug}`;

export default function SettingsPage() {
    const { seccion } = useParams();
    const section = SETTINGS_SECTIONS.find((item) => item.slug === seccion);

    // /configuracion o una sección que no existe → Perfil.
    if (!section) {
        return <Navigate to={sectionPath(SETTINGS_SECTIONS[0].slug)} replace />;
    }

    const { Component } = section;

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
                    Configuración
                </h1>
                <p className="mt-2 text-secondary">Tu cuenta, tu nivel de inglés y tus avisos.</p>

                <div className="mt-8 grid gap-6 md:grid-cols-[220px_1fr] md:items-start">
                    <nav aria-label="Secciones de configuración">
                        <ul className="flex gap-2 overflow-x-auto pb-1 md:flex-col md:overflow-visible md:pb-0">
                            {SETTINGS_SECTIONS.map(({ slug, label, icon: Icon }) => (
                                <li key={slug} className="shrink-0">
                                    <NavLink
                                        to={sectionPath(slug)}
                                        className={({ isActive }) =>
                                            `flex items-center gap-3 whitespace-nowrap rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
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
                    <Component key={section.slug} />
                </div>
            </div>
        </AppLayout>
    );
}
