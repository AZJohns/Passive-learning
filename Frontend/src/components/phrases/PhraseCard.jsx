import { Link } from 'react-router';
import { Play, Pause, Layers } from 'lucide-react';
import { PATHS } from '../../routes/paths';

/**
 * Tarjeta de una frase: play, frase en inglés, traducción y tiempo verbal.
 *
 * La usan "Sigue escuchando" (dashboard) y la Biblioteca, para que las dos
 * se vean igual. Con showBreakdownButton se añade el botón "Desglosar",
 * que abre el desglose de esa frase.
 *
 * audio es el reproductor compartido (hooks/useSentenceAudio): solo suena
 * una frase a la vez.
 */
export default function PhraseCard({ lesson, audio, showBreakdownButton = false }) {
    const isPlaying = audio.playingId === lesson.id;
    const breakdownPath = `${PATHS.BREAKDOWN}?frase=${lesson.id}`;

    return (
        <li className="flex items-start gap-5 rounded-3xl border border-border-subtle bg-surface p-6 shadow-widget">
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

            <div className="min-w-0 flex-1">
                <Link
                    to={breakdownPath}
                    lang="en"
                    className="text-lg font-bold text-text hover:text-primary"
                >
                    {lesson.sentence}
                </Link>
                <p className="mt-1 text-secondary">{lesson.sentenceTranslation}</p>
                <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <p className="text-sm font-medium text-tense">{lesson.tense}</p>
                    {showBreakdownButton && (
                        <Link
                            to={breakdownPath}
                            aria-label={`Desglosar: ${lesson.sentence}`}
                            className="inline-flex items-center gap-2 rounded-xl border border-border-subtle px-3.5 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                            <Layers className="h-4 w-4 text-primary" />
                            Desglosar
                        </Link>
                    )}
                </div>
            </div>
        </li>
    );
}
