import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { MIN_PASSWORD_LENGTH } from '../../utils/validation';
import { SettingsSection, PasswordField, SaveButton, FormMessage } from './SettingsUI';
import { useSubmitState } from './useSubmitState';

const EMPTY = { current: '', next: '', confirm: '' };

/** Contraseña: pide la actual, la nueva y repetirla. */
export default function PasswordSettings() {
    const { changePassword } = useAuth();
    const [form, setForm] = useState(EMPTY);
    const { saving, error, success, run, fail } = useSubmitState();

    const update = (field) => (event) =>
        setForm((current) => ({ ...current, [field]: event.target.value }));

    const handleSubmit = async (event) => {
        event.preventDefault();
        if (!form.current) {
            fail('Escribe tu contraseña actual.');
            return;
        }
        if (form.next.length < MIN_PASSWORD_LENGTH) {
            fail(`La nueva contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.`);
            return;
        }
        if (form.next !== form.confirm) {
            fail('Las contraseñas nuevas no coinciden.');
            return;
        }
        if (form.next === form.current) {
            fail('La nueva contraseña debe ser distinta de la actual.');
            return;
        }
        const ok = await run(
            () => changePassword({ currentPassword: form.current, newPassword: form.next }),
            'Contraseña cambiada.',
        );
        if (ok) setForm(EMPTY);
    };

    return (
        <SettingsSection
            title="Contraseña"
            description="Para cambiarla necesitamos tu contraseña actual."
        >
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <PasswordField
                    label="Contraseña actual"
                    name="current-password"
                    autoComplete="current-password"
                    value={form.current}
                    onChange={update('current')}
                />
                <PasswordField
                    label="Nueva contraseña"
                    name="new-password"
                    autoComplete="new-password"
                    value={form.next}
                    onChange={update('next')}
                    hint={`Mínimo ${MIN_PASSWORD_LENGTH} caracteres.`}
                />
                <PasswordField
                    label="Repite la nueva contraseña"
                    name="confirm-password"
                    autoComplete="new-password"
                    value={form.confirm}
                    onChange={update('confirm')}
                />
                <FormMessage type="error">{error}</FormMessage>
                <FormMessage type="success">{success}</FormMessage>
                <SaveButton saving={saving}>Cambiar contraseña</SaveButton>
            </form>
        </SettingsSection>
    );
}
