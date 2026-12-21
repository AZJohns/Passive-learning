import EmptySlot from './EmptySlot';
import { PERSONS, personForSubject } from '../../utils/persons';

/**
 * Tarjetas de detalle de la página de desglose.
 *
 * Regla: solo se rellena lo que hay en verbs.json. Lo que aún no tenemos
 * se queda como hueco vacío (EmptySlot) para completarlo más adelante.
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

/** VERBO: infinitivo, traducción y formas. Solo tenemos la base. */
export function VerbCard({ lesson }) {
    return (
        <section className={cardClass}>
            <CardTitle color="text-conjugation">Verbo</CardTitle>
            <p className="text-2xl font-bold text-text">
                to {lesson.baseVerb}{' '}
                <span className="text-base font-normal text-secondary">
                    · {lesson.verbTranslation}
                </span>
            </p>
            <dl className="grid grid-cols-3 gap-2">
                <div className="rounded-lg bg-bg p-2">
                    <dt className="text-[11px] text-secondary">Base</dt>
                    <dd className="font-semibold text-text">{lesson.baseVerb}</dd>
                </div>
                <div className="rounded-lg bg-bg p-2">
                    <dt className="text-[11px] text-secondary">Pasado</dt>
                    <dd><EmptySlot className="mt-1 h-5 w-full" /></dd>
                </div>
                <div className="rounded-lg bg-bg p-2">
                    <dt className="text-[11px] text-secondary">Gerundio</dt>
                    <dd><EmptySlot className="mt-1 h-5 w-full" /></dd>
                </div>
            </dl>
            <p className="text-sm text-secondary">
                {lesson.irregular ? 'Verbo irregular.' : 'Verbo regular.'}
            </p>
        </section>
    );
}

/** TIEMPO VERBAL: nombre y traducción. Estructura y explicación, pendientes. */
export function TenseCard({ lesson }) {
    return (
        <section className={cardClass}>
            <CardTitle color="text-tense">Tiempo verbal</CardTitle>
            <div>
                <p className="text-2xl font-bold text-text">{lesson.tense}</p>
                <p className="text-sm text-secondary">{lesson.tenseTranslation}</p>
            </div>
            <div className="flex flex-wrap items-center gap-2" aria-label="Estructura">
                <EmptySlot className="h-8 w-20" />
                <span className="text-secondary">+</span>
                <EmptySlot className="h-8 w-16" />
            </div>
            <EmptySlot className="h-12 w-full" />
        </section>
    );
}

/** CONJUGACIÓN: solo conocemos la forma del sujeto de la frase. */
export function ConjugationCard({ lesson }) {
    const person = personForSubject(lesson.subject);
    return (
        <section className={cardClass}>
            <CardTitle color="text-verb">Conjugación</CardTitle>
            <table className="w-full text-sm">
                <tbody>
                    {PERSONS.map((item) => (
                        <tr key={item} className="border-b border-border-subtle last:border-0">
                            <th scope="row" className="py-2.5 pr-3 text-left font-normal text-secondary">
                                {item}
                            </th>
                            <td className="py-2.5 font-semibold text-text">
                                {item === person ? lesson.conjugation : <EmptySlot className="h-5 w-24" />}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </section>
    );
}

/** TRADUCCIÓN: la natural; literal y alternativa, pendientes. */
export function TranslationCard({ lesson }) {
    return (
        <section className={cardClass}>
            <CardTitle color="text-translation">Traducción</CardTitle>
            <div>
                <p className="text-[11px] text-secondary">Natural</p>
                <p className="font-semibold text-text">{lesson.sentenceTranslation}</p>
            </div>
            <div>
                <p className="text-[11px] text-secondary">Literal, palabra por palabra</p>
                <EmptySlot className="mt-1 h-10 w-full" />
            </div>
            <div>
                <p className="text-[11px] text-secondary">También se dice</p>
                <EmptySlot className="mt-1 h-10 w-full" />
            </div>
        </section>
    );
}

/** CONSEJOS: todavía no hay consejos en verbs.json. */
export function TipsCard() {
    return (
        <section className="rounded-2xl border border-tip-border bg-tip-bg p-5">
            <CardTitle color="text-translation">Consejos</CardTitle>
            <div className="mt-3 grid gap-4 md:grid-cols-3">
                <EmptySlot className="h-12 w-full" />
                <EmptySlot className="h-12 w-full" />
                <EmptySlot className="h-12 w-full" />
            </div>
        </section>
    );
}
