import { ENGLISH_LEVEL_VALUES } from '../data/englishLevels';
import { normalize } from './buildVerbTable';

/**
 * Búsqueda y filtro de la Biblioteca.
 *
 * - query: busca en la frase en inglés y en su traducción, sin distinguir
 *   mayúsculas ni tildes (vale una palabra o un trozo de frase).
 * - level: 'all' o un nivel (A1, A2…) para ver solo las frases de ese nivel.
 */
export function filterLessons(lessons, { query = '', level = 'all' } = {}) {
    const needle = normalize(query.trim());
    return lessons.filter((lesson) => {
        if (level !== 'all' && lesson.level !== level) return false;
        if (!needle) return true;
        return [lesson.sentence, lesson.sentenceTranslation].some((text) =>
            normalize(text).includes(needle),
        );
    });
}

/**
 * Niveles por los que se puede filtrar: los que tienen alguna frase entre
 * las que ve el usuario (las de su nivel y las inferiores, o todas), en
 * orden de A1 a C2.
 */
export function getFilterLevels(lessons) {
    const present = new Set(lessons.map((lesson) => lesson.level));
    return ENGLISH_LEVEL_VALUES.filter((level) => present.has(level));
}
