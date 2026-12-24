import { ALL_LEVELS, ENGLISH_LEVEL_VALUES } from '../data/englishLevels';

/**
 * Frases según el nivel de inglés de la persona.
 *
 * Se muestran las frases de su nivel y de los niveles anteriores
 * (con B1 salen A1, A2 y B1). Con "Todos los niveles" (ALL), sin nivel
 * guardado o con un nivel no válido, se muestran todas.
 */
const rank = (level) => ENGLISH_LEVEL_VALUES.indexOf(level);

export function getLessonsForLevel(lessons, level) {
    if (!Array.isArray(lessons)) return [];
    const userRank = rank(level);
    if (userRank === -1) return lessons;
    return lessons.filter((lesson) => {
        const lessonRank = rank(lesson.level);
        return lessonRank !== -1 && lessonRank <= userRank;
    });
}

// Nivel guardado del usuario de Supabase: A1–C2, 'ALL' o '' si no tiene.
export function getUserLevel(user) {
    const level = user?.user_metadata?.level;
    if (level === ALL_LEVELS.value) return level;
    return ENGLISH_LEVEL_VALUES.includes(level) ? level : '';
}
