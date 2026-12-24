import { personForSubject } from './persons';

/**
 * Explica de dónde sale el verbo de la frase, para quien empieza:
 * «goes» es «go» en Present Simple con he / she / it.
 */
export function verbOrigin(lesson) {
    const inSentence = lesson.conjugation;
    const base = lesson.baseVerb;
    const person = personForSubject(lesson.subject);
    if (!inSentence || !base) return '';
    if (inSentence.toLowerCase() === base.toLowerCase()) {
        return `Aquí se usa tal cual, en su forma base: «${base}» es «to ${base}» sin el «to».`;
    }
    return `«${inSentence}» es el verbo «to ${base}» conjugado en ${lesson.tense} con ${person}. Es el mismo verbo, solo cambia su forma.`;
}
