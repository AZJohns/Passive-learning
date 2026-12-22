/**
 * Coherencia de los datos: verbs.json, verbForms.json y grammar.json.
 * Si alguien añade una frase o un verbo, estas pruebas avisan de lo que falta.
 */
import { describe, it, expect } from 'vitest';
import verbs from '../src/data/verbs.json';
import grammar from '../src/data/grammar.json';
import { VERB_FORMS, getVerbForms, conjugate, thirdPerson } from '../src/utils/verbForms';
import { personForSubject, PERSONS } from '../src/utils/persons';
import { validateLessons, breakdownLessonFields } from '../src/utils/validateLessons';
import { splitSentence } from '../src/utils/splitSentence';

describe('verbs.json', () => {
    it('pasa el validador', () => {
        expect(validateLessons(verbs)).toEqual([]);
    });

    it.each(verbs.map((lesson) => [lesson.id, lesson]))(
        'la frase %i tiene todos los campos del desglose',
        (_, lesson) => {
            for (const field of breakdownLessonFields) {
                expect(lesson, field).toHaveProperty(field);
            }
        },
    );

    it('cada frase se divide en sujeto, verbo y complemento', () => {
        for (const lesson of verbs) {
            const parts = splitSentence(lesson).map((segment) => segment.part).filter(Boolean);
            expect(parts, lesson.sentence).toEqual(['subject', 'verb', 'rest']);
        }
    });
});

describe('verbForms.json', () => {
    it('tiene las formas de todos los verbos de verbs.json', () => {
        for (const lesson of verbs) {
            expect(getVerbForms(lesson.baseVerb), lesson.baseVerb).not.toBeNull();
        }
    });

    it('cada verbo tiene pasado, participio y gerundio', () => {
        for (const entry of VERB_FORMS) {
            for (const field of ['past', 'participle', 'gerund', 'translation']) {
                expect(entry[field], `${entry.verb}.${field}`).toBeTruthy();
            }
        }
    });

    it('la conjugación calculada coincide con la de cada frase', () => {
        for (const lesson of verbs) {
            const computed = conjugate(
                getVerbForms(lesson.baseVerb),
                lesson.tense,
                personForSubject(lesson.subject),
            );
            expect(computed, lesson.sentence).toBe(lesson.conjugation);
        }
    });

    it.each([
        ['go', 'goes'],
        ['watch', 'watches'],
        ['study', 'studies'],
        ['play', 'plays'],
        ['work', 'works'],
    ])('tercera persona de %s: %s', (base, expected) => {
        expect(thirdPerson(base)).toBe(expected);
    });

    it('be y have usan sus formas especiales', () => {
        expect(conjugate(getVerbForms('be'), 'Present Simple', 'He / She / It')).toBe('is');
        expect(conjugate(getVerbForms('be'), 'Past Simple', 'They')).toBe('were');
        expect(conjugate(getVerbForms('have'), 'Present Simple', 'He / She / It')).toBe('has');
    });
});

describe('grammar.json', () => {
    it('cada tiempo de verbs.json tiene estructura, descripción y todas las personas', () => {
        for (const tense of new Set(verbs.map((lesson) => lesson.tense))) {
            const data = grammar.tenses[tense];
            expect(data, tense).toBeTruthy();
            expect(data.structure.length).toBeGreaterThan(0);
            expect(data.description).toBeTruthy();
            for (const person of PERSONS) {
                expect(data.persons[person], `${tense} · ${person}`).toBeTruthy();
            }
        }
    });
});
