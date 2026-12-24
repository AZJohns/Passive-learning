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
 * "Guardar en favoritas" (corazón dorado al marcarla) y "Frase aleatoria".
 * En móvil: frase y traducción centradas; onda; velocidad, play y frase
 * aleatoria en una fila; "Desglosar la frase" como botón secundario; y
 * debajo, el corazón pequeño a la derecha.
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
                className="mt-8 text-center text-3xl font-bold leading-tight tracking-tight text-text sm:text-left sm:text-5xl"
            >
                <ColoredSentence lesson={lesson} />
            </p>
            <p className="mt-3 text-center text-lg text-secondary sm:text-left">{lesson.sentenceTranslation}</p>

            {/* Reproductor y acciones, en una sola rejilla.
                Móvil (como la imagen de referencia):
                  onda a todo el ancho
                  velocidad (izq.) · play (centro) · frase aleatoria (der.)
                  "Desglosar la frase" a todo el ancho (secundario)
                  corazón de favoritas, pequeño, a la derecha, debajo
                Desde sm:
                  play · onda · velocidad · frase aleatoria
                  "Desglosar la frase" (principal) ........ favoritas */}
            <div className="mt-8 grid grid-cols-3 items-center gap-y-4 sm:grid-cols-[auto_1fr_auto_auto] sm:gap-x-6 sm:gap-y-8">
                {/* Onda: las barras ya escuchadas se pintan en el color principal */}
                <div
                    aria-hidden="true"
                    className="col-span-3 flex h-12 min-w-0 items-center justify-center gap-[3px] overflow-hidden sm:col-span-1 sm:col-start-2 sm:row-start-1 sm:justify-start"
                >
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

                {/* Velocidad. En móvil solo se ve 0.75× (pulsarlo otra vez vuelve a 1×). */}
                <div
                    role="group"
                    aria-label="Velocidad"
                    className="flex gap-2 justify-self-start sm:col-start-3 sm:row-start-1"
                >
                    {SPEEDS.map((speed) => {
                        const active = audio.rate === speed;
                        const isSlow = speed < 1;
                        return (
                            <button
                                key={speed}
                                type="button"
                                onClick={() => audio.setRate(isSlow && active ? 1 : speed)}
                                aria-pressed={active}
                                className={`${
                                    isSlow ? 'flex' : 'hidden sm:flex'
                                } h-12 w-12 items-center justify-center rounded-full border text-sm font-semibold transition-colors cursor-pointer sm:h-auto sm:w-auto sm:rounded-xl sm:px-4 sm:py-2.5 ${
                                    active
                                        ? 'border-primary bg-tense-bg text-primary'
                                        : 'border-border-subtle text-secondary hover:text-text'
                                }`}
                            >
                                {speed}×
                            </button>
                        );
                    })}
                </div>

                <button
                    type="button"
                    onClick={() => audio.toggle(lesson.id)}
                    aria-label={isPlaying ? 'Pausar la frase del día' : 'Escuchar la frase del día'}
                    className="flex h-20 w-20 items-center justify-center justify-self-center rounded-full bg-primary text-white shadow-lg shadow-primary/25 transition-colors hover:bg-primary-hover active:bg-primary-active focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 cursor-pointer sm:col-start-1 sm:row-start-1"
                >
                    {isPlaying ? (
                        <Pause className="h-7 w-7" fill="currentColor" />
                    ) : (
                        <Play className="ml-1 h-7 w-7" fill="currentColor" />
                    )}
                </button>

                {/* Frase aleatoria: en móvil, botón redondo con el icono. */}
                <button
                    type="button"
                    onClick={onRandom}
                    aria-label="Frase aleatoria"
                    className="flex h-12 w-12 items-center justify-center justify-self-end rounded-full border border-border-subtle text-text transition-colors hover:bg-bg cursor-pointer sm:col-start-4 sm:row-start-1 sm:h-auto sm:w-auto sm:gap-2 sm:rounded-xl sm:px-4 sm:py-2.5 sm:text-sm sm:font-semibold"
                >
                    <Shuffle className="h-5 w-5 text-secondary sm:h-4 sm:w-4" />
                    <span aria-hidden="true" className="hidden sm:inline">
                        Frase aleatoria
                    </span>
                </button>

                {/* Favoritas: corazón pequeño a la derecha; dorado al marcarla.
                    En móvil va el último, debajo de "Desglosar la frase". */}
                <button
                    type="button"
                    onClick={onToggleFavorite}
                    aria-pressed={favorite}
                    aria-label={favorite ? 'En favoritas' : 'Guardar en favoritas'}
                    className={`order-last col-span-3 inline-flex h-10 w-10 items-center justify-center justify-self-end rounded-full border transition-colors hover:bg-bg cursor-pointer sm:order-none sm:col-span-2 sm:col-start-3 sm:row-start-2 sm:h-auto sm:w-auto sm:gap-2 sm:rounded-2xl sm:px-6 sm:py-3.5 sm:text-base sm:font-semibold sm:text-text ${
                        favorite ? 'border-translation bg-translation-bg' : 'border-border-subtle'
                    }`}
                >
                    <Heart
                        className={`h-4 w-4 ${favorite ? 'text-translation' : 'text-secondary'}`}
                        fill={favorite ? 'currentColor' : 'none'}
                    />
                    <span aria-hidden="true" className="hidden sm:inline">
                        {favorite ? 'En favoritas' : 'Guardar en favoritas'}
                    </span>
                </button>

                <Link
                    to={`${PATHS.BREAKDOWN}?frase=${lesson.id}`}
                    className="col-span-3 inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-border-subtle bg-bg px-6 py-3.5 text-base font-semibold text-text transition-colors hover:bg-surface sm:col-span-2 sm:col-start-1 sm:row-start-2 sm:w-auto sm:justify-self-start sm:border-transparent sm:bg-primary sm:text-white sm:hover:bg-primary-hover sm:active:bg-primary-active"
                >
                    Desglosar la frase
                    <ArrowRight className="h-4 w-4" />
                </Link>
            </div>
        </section>
    );
}
