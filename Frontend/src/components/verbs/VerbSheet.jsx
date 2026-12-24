import { useEffect } from 'react';
import { Link } from 'react-router';
import { ArrowRight, Volume2, X } from 'lucide-react';
import EmptySlot from '../breakdown/EmptySlot';
import { useSpeech } from '../../hooks/useSpeech';
import { PATHS } from '../../routes/paths';

const breakdownLink = (lesson) => `${PATHS.BREAKDOWN}?frase=${lesson.id}`;

/**
 * Panel inferior (móvil) con la ficha de un verbo de la página Verbos:
 * verbo, traducción, audio, sus tres formas y las frases que lo usan.
 *
 * - El audio usa la voz del navegador (todavía no hay mp3 de verbos).
 * - "Ver frase desglosada" abre el desglose de una frase con ese verbo; si el
 *   verbo no tiene frases, no aparece ni la sección ni el botón.
 * - Se cierra con la X, tocando fuera o con Escape.
 */
export default function VerbSheet({ row, lessons, onClose }) {
    const speech = useSpeech();

    useEffect(() => {
        const onKey = (event) => event.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const forms = [
        ['Base', row.verb],
        ['Pasado', row.past],
        ['Participio', row.participle],
    ];

    return (
        <div className="fixed inset-0 z-50 md:hidden">
            <button
                type="button"
                aria-label="Cerrar ficha"
                tabIndex={-1}
                onClick={onClose}
                className="absolute inset-0 h-full w-full bg-text/40 cursor-default"
            />
            <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="verb-sheet-title"
                className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-surface px-5 pb-6 pt-3 shadow-widget"
            >
                <div aria-hidden="true" className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-border-subtle" />

                <div className="flex items-start gap-3">
                    <div className="min-w-0 flex-1">
                        <h2 id="verb-sheet-title" lang="en" className="text-3xl font-bold text-text">
                            {row.verb}
                        </h2>
                        <p className="text-secondary">{row.translation}</p>
                    </div>
                    {speech.supported && (
                        <button
                            type="button"
                            onClick={() => (speech.speaking ? speech.stop() : speech.speak(row.verb))}
                            aria-label={speech.speaking ? 'Parar' : `Escuchar ${row.verb}`}
                            className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-tense-bg text-primary cursor-pointer"
                        >
                            <Volume2 className="h-5 w-5" />
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Cerrar"
                        className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-bg text-text cursor-pointer"
                    >
                        <X className="h-5 w-5" />
                    </button>
                </div>

                <dl className="mt-5 grid grid-cols-3 gap-2">
                    {forms.map(([label, value]) => (
                        <div key={label} className="min-w-0 rounded-xl bg-bg px-3 py-2.5">
                            <dt className="text-xs text-secondary">{label}</dt>
                            <dd lang="en" className="break-words font-bold text-text">
                                {value ?? <EmptySlot className="mt-1 block h-5 w-full" />}
                            </dd>
                        </div>
                    ))}
                </dl>
                {row.note && <p className="mt-2 text-xs text-secondary">{row.note}</p>}

                {lessons.length > 0 && (
                    <>
                        <h3 className="mt-6 text-xs font-semibold uppercase tracking-[0.15em] text-secondary">
                            Frases con este verbo
                        </h3>
                        <ul className="mt-2 flex flex-col gap-2">
                            {lessons.map((lesson) => (
                                <li key={lesson.id}>
                                    <Link
                                        to={breakdownLink(lesson)}
                                        className="flex items-center gap-3 rounded-xl border border-border-subtle px-4 py-3 hover:bg-bg"
                                    >
                                        <span className="min-w-0 flex-1">
                                            <span lang="en" className="block font-semibold text-text">
                                                {lesson.sentence}
                                            </span>
                                            <span className="block text-sm text-secondary">
                                                {lesson.sentenceTranslation}
                                            </span>
                                        </span>
                                        <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-primary" />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        <Link
                            to={breakdownLink(lessons[0])}
                            className="mt-5 flex w-full items-center justify-center rounded-2xl bg-primary py-4 font-semibold text-white transition-colors hover:bg-primary-hover"
                        >
                            Ver frase desglosada
                        </Link>
                    </>
                )}
            </section>
        </div>
    );
}
