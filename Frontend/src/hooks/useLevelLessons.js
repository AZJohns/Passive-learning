import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import { getLessonsForLevel, getUserLevel } from '../utils/lessonLevels';
import verbs from '../data/verbs.json';

/**
 * Frases que corresponden al nivel de inglés del usuario.
 * Las usan el dashboard, la biblioteca y el desglose.
 * Al cambiar el nivel en Configuración, se actualizan solas.
 */
export function useLevelLessons() {
    const { user } = useAuth();
    const level = getUserLevel(user);
    const lessons = useMemo(() => getLessonsForLevel(verbs, level), [level]);
    return { level, lessons, allLessons: verbs };
}
