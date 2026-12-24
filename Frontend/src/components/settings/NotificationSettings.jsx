import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { DEFAULT_NOTIFICATIONS, getNotificationPrefs } from '../../utils/reminders';
import { SettingsSection, Toggle, SaveButton, FormMessage } from './SettingsUI';
import { useSubmitState } from './useSubmitState';

/**
 * Notificaciones: avisos emergentes dentro de la propia página
 * (components/notifications/ReminderPopup). No se envían correos ni
 * notificaciones del navegador. Se guardan en user_metadata.notifications.
 */
export default function NotificationSettings() {
    const { user, updateProfile } = useAuth();
    const saved = getNotificationPrefs(user);
    const [prefs, setPrefs] = useState(saved);
    const { saving, error, success, run } = useSubmitState();

    const set = (field) => (value) => setPrefs((current) => ({ ...current, [field]: value }));
    const unchanged = Object.keys(DEFAULT_NOTIFICATIONS).every((key) => prefs[key] === saved[key]);

    const handleSubmit = (event) => {
        event.preventDefault();
        run(() => updateProfile({ notifications: prefs }), 'Preferencias guardadas.');
    };

    return (
        <SettingsSection
            title="Notificaciones"
            description="Avisos que aparecen en la página, como mucho una vez al día, para que no pierdas el ritmo."
        >
            <form onSubmit={handleSubmit} className="space-y-5">
                <div className="divide-y divide-border-subtle">
                    <Toggle
                        label="Frase nueva del día"
                        description="Te recuerda que hoy tienes una frase nueva para escuchar."
                        checked={prefs.dailyPhrase}
                        onChange={set('dailyPhrase')}
                    />
                    <Toggle
                        label="Consejos para aprender"
                        description="Una recomendación distinta cada día: el desglose, la Biblioteca, los verbos…"
                        checked={prefs.tips}
                        onChange={set('tips')}
                    />
                </div>
                <FormMessage type="error">{error}</FormMessage>
                <FormMessage type="success">{success}</FormMessage>
                <SaveButton saving={saving} disabled={unchanged} />
            </form>
        </SettingsSection>
    );
}
