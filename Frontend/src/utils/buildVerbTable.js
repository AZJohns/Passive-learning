import { matchesQuery } from './textSearch';

/**
 * Junta las formas de los verbos (data/verbForms.json) con las frases de verbs.json.
 *
 * - Cada verbo de la lista lleva lessonId si tiene alguna frase en
 *   verbs.json (para el enlace "Ver frase" al desglose).
 * - Si verbs.json tiene un verbo que no está en la lista, se añade igual,
 *   con el pasado y el participio vacíos (la página los muestra como hueco).
 * - Resultado ordenado alfabéticamente.
 */
const capitalize = (text) => text.charAt(0).toUpperCase() + text.slice(1);

export function buildVerbTable(verbList, lessons) {
    // Primera frase de cada verbo base (en minúsculas).
    const firstLesson = new Map();
    for (const lesson of lessons) {
        const key = String(lesson.baseVerb ?? '').toLowerCase();
        if (key && !firstLesson.has(key)) firstLesson.set(key, lesson);
    }

    const rows = verbList.map((entry) => ({
        ...entry,
        lessonId: firstLesson.get(entry.verb.toLowerCase())?.id ?? null,
    }));

    const known = new Set(rows.map((row) => row.verb.toLowerCase()));
    for (const [key, lesson] of firstLesson) {
        if (known.has(key)) continue;
        rows.push({
            verb: capitalize(key),
            past: null,
            participle: null,
            translation: capitalize(String(lesson.verbTranslation ?? '')),
            irregular: Boolean(lesson.irregular),
            lessonId: lesson.id,
        });
    }

    return rows.sort((a, b) => a.verb.localeCompare(b.verb, 'en'));
}

export function filterVerbs(rows, { query = '', type = 'all' } = {}) {
    return rows.filter((row) => {
        if (type === 'irregular' && !row.irregular) return false;
        if (type === 'regular' && row.irregular) return false;
        return matchesQuery(query, [row.verb, row.past, row.participle, row.translation]);
    });
}
