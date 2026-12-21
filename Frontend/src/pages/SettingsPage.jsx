import AppLayout from '../layouts/AppLayout';

/**
 * Configuración del perfil (ruta protegida /configuracion).
 * Se llega desde el avatar del header y desde el panel lateral.
 *
 * PROVISIONAL: página vacía; el CRUD del perfil se definirá más adelante.
 */
export default function SettingsPage() {
    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-3xl px-6 py-12">
                <h1 className="text-3xl font-bold tracking-tight text-text">
                    Configuración del perfil
                </h1>
                <p className="mt-4 text-secondary">Próximamente.</p>
            </div>
        </AppLayout>
    );
}
