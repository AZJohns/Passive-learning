import { getDailyLesson } from './getDailyLesson';

/**
 * Frase "actual" que comparten el dashboard y la página de desglose.
 *
 * - Por defecto es la frase del día (getDailyLesson, cambia cada día).
 * - Si el usuario pide otra ("Frase aleatoria" en el dashboard, o
 *   "Siguiente / Frase anterior" en el desglose), se guarda aquí para que
 *   las dos páginas muestren la misma.
 * - La elección solo vale para hoy: al día siguiente vuelve la del día.
 */
const STORAGE_KEY = 'passive-learning:current-phrase';

// Fecha local en formato AAAA-MM-DD.
const todayKey = (date = new Date()) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export function getCurrentLesson(lessons, date = new Date()) {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');
        if (saved?.date === todayKey(date)) {
            const lesson = lessons.find((item) => item.id === saved.id);
            if (lesson) return lesson;
        }
    } catch {
        // Dato corrupto o localStorage no disponible: usamos la del día.
    }
    return getDailyLesson(lessons, date);
}

export function setCurrentLesson(id, date = new Date()) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({ date: todayKey(date), id }));
    } catch {
        // Sin localStorage: la elección dura solo mientras se ve la página.
    }
}

// Lección anterior o siguiente en la lista (da la vuelta en los extremos).
export function getSiblingLesson(lessons, currentId, step) {
    const index = lessons.findIndex((item) => item.id === currentId);
    if (index === -1 || lessons.length === 0) return null;
    return lessons[(index + step + lessons.length) % lessons.length];
}
