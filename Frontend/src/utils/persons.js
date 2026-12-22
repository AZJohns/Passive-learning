import grammar from '../data/grammar.json';

// Personas de la tabla de conjugación (data/grammar.json).
export const PERSONS = grammar.persons.map((person) => person.id);

// Explicación de cada persona, para la parte "sujeto" del desglose.
export const getPersonNote = (personId) =>
    grammar.persons.find((person) => person.id === personId)?.note ?? null;

// Persona de la tabla que corresponde al sujeto de la frase.
export function personForSubject(subject) {
    const value = String(subject ?? '').trim().toLowerCase();
    if (value === 'i') return 'I';
    if (value === 'you') return 'You';
    if (value === 'we') return 'We';
    // they y sujetos en plural ("The students").
    if (value === 'they' || /s$/.test(value)) return 'They';
    // he, she, it, nombres propios y sujetos en singular ("My brother").
    return 'He / She / It';
}
