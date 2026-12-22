import verbForms from '../data/verbForms.json';
import grammar from '../data/grammar.json';

/**
 * Formas de los verbos y conjugación.
 *
 * Una sola fuente de datos:
 *   - data/verbForms.json: pasado, participio, gerundio y traducción de cada
 *     verbo (lo usan la página Verbos y el desglose).
 *   - data/grammar.json: estructura y plantillas de cada tiempo verbal.
 * La tercera persona del presente (goes, watches, studies) no se guarda:
 * sale de las reglas de abajo. Los verbos especiales (be, have) llevan sus
 * formas en "personForms" dentro de verbForms.json.
 */

export const VERB_FORMS = verbForms;

const byVerb = new Map(verbForms.map((entry) => [entry.verb.toLowerCase(), entry]));

// Formas de un verbo por su forma base (sin distinguir mayúsculas).
export const getVerbForms = (baseVerb) =>
    byVerb.get(String(baseVerb ?? '').trim().toLowerCase()) ?? null;

// Tercera persona del singular del presente simple.
export function thirdPerson(base) {
    const verb = String(base ?? '').toLowerCase();
    if (/(s|sh|ch|x|z|o)$/.test(verb)) return `${verb}es`; // goes, watches
    if (/[^aeiou]y$/.test(verb)) return `${verb.slice(0, -1)}ies`; // studies
    return `${verb}s`; // works, plays
}

// Datos de un tiempo verbal (estructura, descripción, plantillas).
export const getTense = (tense) => grammar.tenses[tense] ?? null;

/**
 * Forma conjugada de un verbo para un tiempo y una persona, o null si no
 * hay datos para calcularla.
 */
export function conjugate(forms, tense, person) {
    if (!forms) return null;

    const special = forms.personForms?.[tense]?.[person];
    if (special) return special;

    const template = getTense(tense)?.persons?.[person];
    if (!template) return null;

    const base = forms.verb.toLowerCase();
    const values = {
        base,
        third: thirdPerson(base),
        past: forms.past?.toLowerCase(),
        participle: forms.participle?.toLowerCase(),
        gerund: forms.gerund?.toLowerCase(),
    };

    let missing = false;
    const result = template.replace(/\{(\w+)\}/g, (_, token) => {
        if (!values[token]) missing = true;
        return values[token] ?? '';
    });
    return missing ? null : result;
}
