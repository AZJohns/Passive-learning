import { useState } from 'react';
import { Mail } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { isValidEmail } from '../../utils/validation';
import { SettingsSection, TextField, SaveButton, FormMessage } from './SettingsUI';
import { useSubmitState } from './useSubmitState';

/**
 * Correo electrónico. Supabase envía un enlace de confirmación y el correo
 * solo cambia cuando se confirma.
 */
export default function EmailSettings() {
    const { user, updateEmail } = useAuth();
    const [email, setEmail] = useState('');
    const { saving, error, success, run, fail } = useSubmitState();
    // Correo pendiente de confirmar (Supabase lo guarda en user.new_email).
    const pending = user?.new_email;

    const handleSubmit = async (event) => {
        event.preventDefault();
        const next = email.trim().toLowerCase();
        if (!isValidEmail(next)) {
            fail('Escribe un correo electrónico válido.');
            return;
        }
        if (next === user?.email?.toLowerCase()) {
            fail('Ese ya es tu correo actual.');
            return;
        }
        const ok = await run(
            () => updateEmail(next),
            `Te hemos enviado un enlace a ${next}. Tu correo cambiará cuando lo confirmes; revisa también tu correo actual.`,
        );
        if (ok) setEmail('');
    };

    return (
        <SettingsSection
            title="Correo electrónico"
            description="Lo usas para iniciar sesión y para recibir los avisos de tu cuenta."
        >
            <div className="mb-6 flex items-center gap-3 rounded-2xl bg-bg px-4 py-3">
                <Mail aria-hidden="true" className="h-5 w-5 text-primary" />
                <div className="min-w-0">
                    <p className="text-xs text-secondary">Correo actual</p>
                    <p className="truncate font-medium text-text">{user?.email}</p>
                </div>
            </div>
            {pending && (
                <p className="mb-6 text-sm text-secondary">
                    Cambio pendiente a <span className="font-medium text-text">{pending}</span>: confirma el
                    enlace que te enviamos.
                </p>
            )}
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <TextField
                    label="Nuevo correo"
                    type="email"
                    name="email"
                    autoComplete="email"
                    placeholder="nombre@ejemplo.com"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    hint="Te enviaremos un enlace para confirmarlo."
                />
                <FormMessage type="error">{error}</FormMessage>
                <FormMessage type="success">{success}</FormMessage>
                <SaveButton saving={saving} disabled={!email.trim()}>
                    Cambiar correo
                </SaveButton>
            </form>
        </SettingsSection>
    );
}
