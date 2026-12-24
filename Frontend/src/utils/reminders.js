import reminders from '../data/reminders.json';

/**
 * Recordatorios dentro de la página (avisos emergentes).
 *
 * Tipos (se activan en Configuración → Notificaciones):
 *   - dailyPhrase: avisa de que hay una frase nueva hoy.
 *   - tips:        un consejo distinto cada día.
 * Cada aviso sale como mucho una vez al día. Lo que ya se ha visto hoy se
 * guarda en localStorage.
 */
export const DEFAULT_NOTIFICATIONS = { dailyPhrase: true, tips: true };

const STORAGE_KEY = 'passive-learning:reminders-seen';

const dayKey = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// Número de día, para elegir el consejo de hoy.
const dayNumber = (date) =>
    Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000);

export function getNotificationPrefs(user) {
    const saved = user?.user_metadata?.notifications;
    const prefs = { ...DEFAULT_NOTIFICATIONS };
    if (saved && typeof saved === 'object') {
        for (const key of Object.keys(DEFAULT_NOTIFICATIONS)) {
            if (typeof saved[key] === 'boolean') prefs[key] = saved[key];
        }
    }
    return prefs;
}

function readSeen(date) {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
        return saved?.date === dayKey(date) && Array.isArray(saved.ids) ? saved.ids : [];
    } catch {
        return [];
    }
}

export function markReminderSeen(id, date = new Date()) {
    const ids = [...new Set([...readSeen(date), id])];
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: dayKey(date), ids }));
    } catch {
        // Sin localStorage: el aviso puede volver a salir en otra visita.
    }
}

// Avisos de hoy que aún no se han visto, en orden.
export function getPendingReminders(prefs, date = new Date()) {
    const list = [];
    if (prefs.dailyPhrase) {
        list.push({ id: 'dailyPhrase', ...reminders.dailyPhrase });
    }
    if (prefs.tips && reminders.tips.length > 0) {
        const index = dayNumber(date) % reminders.tips.length;
        list.push({ id: `tip-${index}`, ...reminders.tips[index] });
    }
    const seen = readSeen(date);
    return list.filter((reminder) => !seen.includes(reminder.id));
}
