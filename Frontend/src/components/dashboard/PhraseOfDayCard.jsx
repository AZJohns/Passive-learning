import { Link } from 'react-router';
import { Play, Pause, ArrowRight, Heart, Shuffle } from 'lucide-react';
import { PATHS } from '../../routes/paths';
import ColoredSentence from './ColoredSentence';

// Alturas de las barras de la onda (decorativa). Fijas para que no
// "bailen" en cada render.
const WAVE = [
    30, 45, 60, 40, 70, 85, 55, 75, 50, 65, 90, 45, 70, 80, 40, 60, 95, 55,
    40, 50, 70, 35, 45, 60, 80, 50, 40, 65, 30, 50, 70, 45, 60, 35, 50, 75,
    40, 55, 30, 45, 25, 35,
];

const SPEEDS = [0.75, 1];

/**
 * Tarjeta "Frase del día" del dashboard.
 *
 * Muestra la frase coloreada, la traducción, el reproductor (play, onda
 * de progreso y velocidad) y los botones "Desglosar la frase",
 * "Guardar en favoritas" y "Frase aleatoria".
 */
export default function PhraseOfDayCard({ lesson, audio, favorite, onToggleFavorite, onRandom }) {
    const isPlaying = audio.playingId === lesson.id;
    const progress = isPlaying ? audio.progress : 0;
    const playedBars = Math.round(progress * WAVE.length);

    return (
        <section
            aria-labelledby="phrase-of-day-title"
            className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-widget sm:p-10"
        >
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h2
                    id="phrase-of-day-title"
                    className="text-xs font-semibold uppercase tracking-[0.2em] text-secondary"
                >
                    Frase del día
                </h2>
                <span className="rounded-full bg-tense-bg px-4 py-1.5 text-sm font-medium text-tense">
                    {lesson.tense}
                </span>
            </div>

            <p
                lang="en"
                className="mt-8 text-3xl font-bold leading-tight tracking-tight text-text sm:text-5xl"
            >
                <ColoredSentence lesson={lesson} />
            </p>
            <p className="mt-3 text-lg text-secondary">{lesson.sentenceTranslation}</p>

            {/* Reproductor */}
            <div className="mt-8 flex flex-wrap items-center gap-6">
                <button
                    type="button"
                    onClick={() => audio.toggle(lesson.id)}
                    aria-label={isPlaying ? 'Pausar la frase del día' : 'Escuchar la frase del día'}
                    className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/25 transition-colors hover:bg-primary-hover active:bg-primary-active focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer sm:h-20 sm:w-20"
                >
                    {isPlaying ? (
                        <Pause className="h-7 w-7" fill="currentColor" />
                    ) : (
                        <Play className="ml-1 h-7 w-7" fill="currentColor" />
                    )}
                </button>

                {/* Onda: las barras ya escuchadas se pintan en el color principal */}
                <div aria-hidden="true" className="flex h-12 min-w-0 flex-1 items-center gap-[3px] overflow-hidden">
                    {WAVE.map((height, index) => (
                        <span
                            key={index}
                            style={{ height: `${height}%` }}
                            className={`w-1 shrink-0 rounded-full transition-colors ${
                                index < playedBars ? 'bg-primary' : 'bg-border-subtle'
                            }`}
                        />
                    ))}
                </div>

                {/* Velocidad */}
                <div role="group" aria-label="Velocidad" className="ml-auto flex gap-2">
                    {SPEEDS.map((speed) => (
                        <button
                            key={speed}
                            type="button"
                            onClick={() => audio.setRate(speed)}
                            aria-pressed={audio.rate === speed}
                            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                                audio.rate === speed
                                    ? 'border-primary bg-tense-bg text-primary'
                                    : 'border-border-subtle text-secondary hover:text-text'
                            }`}
                        >
                            {speed}×
                        </button>
                    ))}
                </div>
            </div>

            {/* Acciones */}
            <div className="mt-8 flex flex-wrap gap-3">
                <Link
                    to={`${PATHS.BREAKDOWN}?frase=${lesson.id}`}
                    className="inline-flex items-center gap-2 rounded-2xl bg-primary px-6 py-3.5 text-base font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active"
                >
                    Desglosar la frase
                    <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                    type="button"
                    onClick={onToggleFavorite}
                    aria-pressed={favorite}
                    className="inline-flex items-center gap-2 rounded-2xl border border-border-subtle px-6 py-3.5 text-base font-semibold text-text transition-colors hover:bg-bg cursor-pointer"
                >
                    <Heart
                        className={`h-4 w-4 ${favorite ? 'text-red-500' : 'text-secondary'}`}
                        fill={favorite ? 'currentColor' : 'none'}
                    />
                    {favorite ? 'En favoritas' : 'Guardar en favoritas'}
                </button>
                <button
                    type="button"
                    onClick={onRandom}
                    className="inline-flex items-center gap-2 rounded-2xl border border-border-subtle px-6 py-3.5 text-base font-semibold text-text transition-colors hover:bg-bg cursor-pointer"
                >
                    <Shuffle className="h-4 w-4 text-secondary" />
                    Frase aleatoria
                </button>
            </div>
        </section>
    );
}
