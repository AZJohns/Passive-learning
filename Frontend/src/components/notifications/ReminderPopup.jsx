import { useState } from 'react';
import { Link } from 'react-router';
import { Bell, Lightbulb, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import {
    getNotificationPrefs,
    getPendingReminders,
    markReminderSeen,
} from '../../utils/reminders';

/**
 * Aviso emergente abajo a la derecha con el recordatorio del día
 * (frase nueva o consejo). Sale en las páginas con sesión, uno cada vez;
 * al cerrarlo o pulsar su botón ya no vuelve hasta mañana.
 * Se activan o desactivan en Configuración → Notificaciones.
 */
export default function ReminderPopup() {
    const { user } = useAuth();
    const prefs = getNotificationPrefs(user);
    // Se calcula al entrar; cerrarlo quita el aviso de la cola.
    const [closed, setClosed] = useState([]);
    const reminder = getPendingReminders(prefs).find((item) => !closed.includes(item.id));

    if (!user || !reminder) return null;

    const dismiss = () => {
        markReminderSeen(reminder.id);
        setClosed((current) => [...current, reminder.id]);
    };

    const Icon = reminder.id === 'dailyPhrase' ? Bell : Lightbulb;

    return (
        <aside
            role="status"
            aria-label="Recordatorio"
            className="fixed bottom-4 right-4 left-4 z-40 mx-auto max-w-sm rounded-2xl border border-border-subtle bg-surface p-5 shadow-widget sm:left-auto"
        >
            <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-tense-bg text-primary">
                    <Icon aria-hidden="true" className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                    <p className="font-semibold text-text">{reminder.title}</p>
                    <p className="mt-1 text-sm text-secondary">{reminder.text}</p>
                    {reminder.action && (
                        <Link
                            to={reminder.action.to}
                            onClick={dismiss}
                            className="mt-3 inline-block text-sm font-semibold text-primary underline underline-offset-4 hover:text-primary-hover"
                        >
                            {reminder.action.label}
                        </Link>
                    )}
                </div>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Cerrar recordatorio"
                    className="rounded-lg p-1 text-secondary transition-colors hover:text-text cursor-pointer"
                >
                    <X className="h-4 w-4" />
                </button>
            </div>
        </aside>
    );
}
