import { Link } from 'react-router';
import { Play, Pause } from 'lucide-react';
import { PATHS } from '../../routes/paths';

/**
 * Sección "Sigue escuchando": tarjetas con otras frases para escuchar.
 *
 * Cada tarjeta tiene su botón de play (comparte reproductor con la frase
 * del día) y la frase enlaza a su desglose.
 *
 * "Ver todas" llevará a la Biblioteca cuando exista; por ahora está
 * desactivado.
 */
export default function ContinueListening({ lessons, audio }) {
    if (lessons.length === 0) return null;

    return (
        <section aria-labelledby="continue-listening-title" className="mt-12">
            <div className="mb-5 flex items-end justify-between gap-4">
                <h2
                    id="continue-listening-title"
                    className="text-2xl font-bold tracking-tight text-text"
                >
                    Sigue escuchando
                </h2>
                {/* PROVISIONAL: llevará a la Biblioteca. */}
                <span
                    aria-disabled="true"
                    title="Próximamente"
                    className="cursor-not-allowed text-sm font-medium text-primary underline underline-offset-4 opacity-60"
                >
                    Ver todas
                </span>
            </div>

            <ul className="grid gap-5 md:grid-cols-2">
                {lessons.map((lesson) => {
                    const isPlaying = audio.playingId === lesson.id;
                    return (
                        <li
                            key={lesson.id}
                            className="flex items-start gap-5 rounded-3xl border border-border-subtle bg-surface p-6 shadow-widget"
                        >
                            <button
                                type="button"
                                onClick={() => audio.toggle(lesson.id)}
                                aria-label={`${isPlaying ? 'Pausar' : 'Escuchar'}: ${lesson.sentence}`}
                                className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-bg text-primary transition-colors hover:bg-tense-bg focus:outline-none focus:ring-2 focus:ring-primary cursor-pointer"
                            >
                                {isPlaying ? (
                                    <Pause className="h-5 w-5" fill="currentColor" />
                                ) : (
                                    <Play className="ml-0.5 h-5 w-5" fill="currentColor" />
                                )}
                            </button>

                            <div className="min-w-0">
                                <Link
                                    to={`${PATHS.BREAKDOWN}?frase=${lesson.id}`}
                                    lang="en"
                                    className="text-lg font-bold text-text hover:text-primary"
                                >
                                    {lesson.sentence}
                                </Link>
                                <p className="mt-1 text-secondary">{lesson.sentenceTranslation}</p>
                                <p className="mt-3 text-sm font-medium text-tense">
                                    {lesson.tense}
                                </p>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
