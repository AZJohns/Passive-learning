import EmptySlot from './EmptySlot';
import { PERSONS, personForSubject } from '../../utils/persons';
import { getVerbForms, getTense, conjugate } from '../../utils/verbForms';

/**
 * Tarjetas de detalle de la página de desglose.
 *
 * Los datos salen de:
 *   - la frase (verbs.json): traducciones, consejos...
 *   - las formas del verbo (verbForms.json): pasado, participio, gerundio.
 *   - la gramática (grammar.json): estructura y conjugación de cada tiempo.
 * Si un dato falta, se muestra un hueco vacío (EmptySlot).
 */

// Título pequeño de cada tarjeta, con el color de su categoría.
function CardTitle({ children, color }) {
    return (
        <h3 className={`text-xs font-semibold uppercase tracking-[0.15em] ${color}`}>
            {children}
        </h3>
    );
}

const cardClass =
    'flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface p-5 shadow-widget';

// Valor o, si no hay dato, hueco vacío.
const valueOrSlot = (value, slotClass) => value || <EmptySlot className={slotClass} />;

/**
 * VERBO: la forma que aparece en la frase, el verbo del que viene
 * (infinitivo) con su traducción, y sus otras formas.
 */
export function VerbCard({ lesson }) {
    const forms = getVerbForms(lesson.baseVerb);
    const items = [
        ['Infinitivo (forma base)', lesson.baseVerb],
        ['Pasado', forms?.past],
        ['Gerundio (-ing)', forms?.gerund],
    ];
    return (
        <section className={cardClass}>
            <CardTitle color="text-conjugation">Verbo</CardTitle>
            <div className="space-y-1">
                <p className="text-xs text-secondary">En la frase</p>
                <p lang="en" className="text-xl font-bold text-conjugation">{lesson.conjugation}</p>
                <p className="pt-2 text-xs text-secondary">Viene del verbo</p>
                <p className="text-2xl font-bold text-text">
                    to {lesson.baseVerb}{' '}
                    <span className="text-base font-normal text-secondary">
                        · {lesson.verbTranslation}
                    </span>
                </p>
            </div>
            <dl className="divide-y divide-border-subtle rounded-lg bg-bg px-3">
                {items.map(([label, value]) => (
                    <div key={label} className="flex items-baseline justify-between gap-3 py-2">
                        <dt className="text-xs text-secondary">{label}</dt>
                        <dd lang="en" className="text-right font-semibold text-text">
                            {valueOrSlot(value?.toLowerCase(), 'h-5 w-20')}
                        </dd>
                    </div>
                ))}
            </dl>
            <p className="text-sm text-secondary">
                {lesson.irregular ? 'Verbo irregular.' : 'Verbo regular.'}
                {forms?.note && <span className="mt-1 block">{forms.note}</span>}
            </p>
        </section>
    );
}

/** TIEMPO VERBAL: nombre, traducción, estructura y para qué se usa. */
export function TenseCard({ lesson }) {
    const tense = getTense(lesson.tense);
    return (
        <section className={cardClass}>
            <CardTitle color="text-tense">Tiempo verbal</CardTitle>
            <div>
                <p className="text-2xl font-bold text-text">{lesson.tense}</p>
                <p className="text-sm text-secondary">{lesson.tenseTranslation}</p>
            </div>
            {tense?.structure?.length ? (
                <ul aria-label="Estructura" className="flex flex-wrap items-center gap-2">
                    {tense.structure.map((piece, index) => (
                        <li key={piece} className="flex items-center gap-2">
                            {index > 0 && <span aria-hidden="true" className="text-secondary">+</span>}
                            <span className="rounded-lg bg-bg px-2.5 py-1.5 text-sm font-semibold text-text">
                                {piece}
                            </span>
                        </li>
                    ))}
                </ul>
            ) : (
                <EmptySlot className="h-8 w-40" />
            )}
            <p className="text-sm text-secondary">
                {valueOrSlot(tense?.description, 'h-12 w-full')}
            </p>
        </section>
    );
}

/** CONJUGACIÓN: el verbo en ese tiempo para cada persona. */
export function ConjugationCard({ lesson }) {
    const forms = getVerbForms(lesson.baseVerb);
    const ownPerson = personForSubject(lesson.subject);
    return (
        <section className={cardClass}>
            <CardTitle color="text-verb">Conjugación</CardTitle>
            <table className="w-full text-sm">
                <tbody>
                    {PERSONS.map((person) => {
                        // La persona de la frase usa la forma exacta de la frase.
                        const value =
                            person === ownPerson
                                ? lesson.conjugation
                                : conjugate(forms, lesson.tense, person);
                        return (
                            <tr
                                key={person}
                                className={`border-b border-border-subtle last:border-0 ${
                                    person === ownPerson ? 'bg-bg' : ''
                                }`}
                            >
                                <th scope="row" className="py-2.5 pl-1 pr-3 text-left font-normal text-secondary">
                                    {person}
                                </th>
                                <td lang="en" className="py-2.5 font-semibold text-text">
                                    {valueOrSlot(value, 'h-5 w-24')}
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </section>
    );
}

/**
 * Traducción literal con un separador entre palabras: "Yo · he · estado".
 * El separador va pegado a la palabra siguiente para que nunca quede
 * colgando al final de una línea. En los datos la frase va sin separadores.
 */
function WordByWord({ text }) {
    const words = String(text).trim().split(/\s+/);
    return (
        <>
            {/* Los lectores de pantalla leen la frase sin separadores. */}
            <span className="sr-only">{text}</span>
            <span aria-hidden="true" data-testid="literal-words">
                {words.map((word, index) => (
                    <span key={index}>
                        {index > 0 && ' '}
                        <span className="whitespace-nowrap">
                            {index > 0 && (
                                <span className="mr-1 font-bold text-translation">·</span>
                            )}
                            {word}
                        </span>
                    </span>
                ))}
            </span>
        </>
    );
}

/** TRADUCCIÓN: natural, literal y otra forma de decirlo. */
export function TranslationCard({ lesson }) {
    const literal = lesson.literalTranslation ? (
        <WordByWord text={lesson.literalTranslation} />
    ) : null;
    const items = [
        ['Natural', lesson.sentenceTranslation, 'font-semibold text-text'],
        ['Literal, palabra por palabra', literal, 'text-text'],
        ['También se dice', lesson.alternativeTranslation, 'text-text'],
    ];
    return (
        <section className={cardClass}>
            <CardTitle color="text-translation">Traducción</CardTitle>
            {items.map(([label, value, textClass]) => (
                <div key={label}>
                    <p className="text-[11px] text-secondary">{label}</p>
                    <p className={textClass}>{valueOrSlot(value, 'mt-1 h-10 w-full')}</p>
                </div>
            ))}
        </section>
    );
}

/** CONSEJOS de la frase (verbs.json → tips). */
export function TipsCard({ lesson }) {
    const tips = Array.isArray(lesson.tips) ? lesson.tips.filter(Boolean) : [];
    return (
        <section className="rounded-2xl border border-tip-border bg-tip-bg p-5">
            <CardTitle color="text-translation">Consejos</CardTitle>
            {tips.length ? (
                <ul className="mt-3 grid gap-4 text-sm leading-relaxed text-text md:grid-cols-3">
                    {tips.map((tip) => (
                        <li key={tip}>{tip}</li>
                    ))}
                </ul>
            ) : (
                <div className="mt-3 grid gap-4 md:grid-cols-3">
                    <EmptySlot className="h-12 w-full" />
                    <EmptySlot className="h-12 w-full" />
                    <EmptySlot className="h-12 w-full" />
                </div>
            )}
        </section>
    );
}
