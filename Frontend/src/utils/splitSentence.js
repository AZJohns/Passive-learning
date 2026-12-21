/**
 * Divide la frase en partes según los datos de verbs.json:
 *   - subject: el sujeto (lesson.subject)
 *   - verb:    el verbo conjugado (lesson.conjugation)
 *   - rest:    lo que va después del verbo
 * El texto sin parte (por ejemplo, algo antes del sujeto) lleva part: null.
 *
 * Si el verbo no aparece tal cual, devuelve la frase entera sin partes.
 */
export function splitSentence(lesson) {
    const sentence = String(lesson?.sentence ?? '');
    const subject = String(lesson?.subject ?? '');
    const conjugation = String(lesson?.conjugation ?? '');
    const lower = sentence.toLowerCase();

    const subjectStart = subject ? lower.indexOf(subject.toLowerCase()) : -1;
    const subjectEnd = subjectStart === -1 ? 0 : subjectStart + subject.length;
    const verbStart = conjugation ? lower.indexOf(conjugation.toLowerCase(), subjectEnd) : -1;

    if (verbStart === -1) {
        return [{ part: null, text: sentence }];
    }

    const verbEnd = verbStart + conjugation.length;
    const segments = [];
    const push = (part, text) => {
        if (text.trim()) segments.push({ part, text: text.trim() });
    };

    if (subjectStart === -1) {
        push(null, sentence.slice(0, verbStart));
    } else {
        push(null, sentence.slice(0, subjectStart));
        push('subject', sentence.slice(subjectStart, subjectEnd));
        push(null, sentence.slice(subjectEnd, verbStart));
    }
    push('verb', sentence.slice(verbStart, verbEnd));

    // El punto final no forma parte del complemento.
    const rest = sentence.slice(verbEnd).trim();
    const punctuation = rest.match(/[.!?]+$/)?.[0] ?? '';
    push('rest', rest.slice(0, rest.length - punctuation.length));
    if (punctuation) segments.push({ part: null, text: punctuation, attach: true });

    return segments;
}

// Clases de color de cada parte (mismos colores en dashboard y desglose).
export const PART_COLORS = {
    subject: 'text-subject',
    verb: 'text-conjugation',
    rest: 'text-verb',
};
