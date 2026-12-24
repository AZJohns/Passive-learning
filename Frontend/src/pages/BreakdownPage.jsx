import { Fragment, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router';
import { ArrowLeft, Play, Pause, Volume2 } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import EmptySlot from '../components/breakdown/EmptySlot';
import {
    VerbCard,
    TenseCard,
    ConjugationCard,
    TranslationCard,
    TipsCard,
} from '../components/breakdown/BreakdownCards';
import { PATHS } from '../routes/paths';
import { splitSentence, PART_COLORS } from '../utils/splitSentence';
import { getCurrentLesson, setCurrentLesson, getSiblingLesson } from '../utils/currentPhrase';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useSpeech } from '../hooks/useSpeech';
import { personForSubject, getPersonNote } from '../utils/persons';
import { useLevelLessons } from '../hooks/useLevelLessons';

// Subrayado de cada parte de la frase.
const PART_UNDERLINE = {
    subject: 'border-subject',
    verb: 'border-conjugation',
    rest: 'border-verb',
};

const PART_LABEL = { subject: 'Sujeto', verb: 'Verbo', rest: 'Complemento' };

/**
 * Página secundaria "Desglosar frase" (ruta protegida /desglose).
 *
 * Qué frase muestra:
 *   - /desglose?frase=12 → la frase con id 12.
 *   - /desglose          → la frase actual: la del día o la que el usuario
 *                          haya elegido hoy en el dashboard.
 *
 * Estructura: frase por partes (se toca cada parte para ver su detalle),
 * audio, tarjeta de la parte elegida, cuatro tarjetas (verbo, tiempo,
 * conjugación, traducción), consejos y navegación entre frases.
 *
 * Los textos salen de los datos (verbs.json, verbForms.json y
 * grammar.json); si falta alguno, se muestra un hueco vacío.
 */
export default function BreakdownPage() {
    const [searchParams] = useSearchParams();
    const { lessons, allLessons } = useLevelLessons();
    const requestedId = Number(searchParams.get('frase'));
    // Con ?frase= se abre cualquier frase (también desde Verbos); sin él, la
    // frase actual de su nivel.
    const lesson =
        allLessons.find((item) => item.id === requestedId) ?? getCurrentLesson(lessons);
    // Anterior / siguiente recorren las frases de su nivel; si la frase
    // abierta es de otro nivel, recorren todas.
    const siblings = lessons.some((item) => item.id === lesson?.id) ? lessons : allLessons;

    // key: al cambiar de frase se reinicia la parte seleccionada.
    return (
        <AppLayout>
            {lesson ? (
                <Breakdown key={lesson.id} lesson={lesson} siblings={siblings} />
            ) : (
                <p className="p-10 text-center text-secondary">No hay frases disponibles.</p>
            )}
        </AppLayout>
    );
}

function Breakdown({ lesson, siblings }) {
    const navigate = useNavigate();
    const audio = useSentenceAudio();
    const segments = splitSentence(lesson);
    // Parte elegida; por defecto, el verbo.
    const [selected, setSelected] = useState('verb');
    const isPlaying = audio.playingId === lesson.id;

    // Frase anterior / siguiente: también pasa a ser la frase actual, para
    // que el dashboard muestre la misma.
    const goTo = (step) => {
        const target = getSiblingLesson(siblings, lesson.id, step);
        if (!target) return;
        setCurrentLesson(target.id);
        navigate(`${PATHS.BREAKDOWN}?frase=${target.id}`);
    };

    const playAt = (rate) => {
        audio.setRate(rate);
        // Si ya suena a esa velocidad, el botón pausa.
        if (!isPlaying || audio.rate === rate) audio.toggle(lesson.id);
    };

    const selectedText = segments.find((segment) => segment.part === selected)?.text ?? '';

    return (
        <div className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6">
            <Link
                to={PATHS.DASHBOARD}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
            >
                <ArrowLeft className="h-4 w-4" />
                Volver al inicio
            </Link>

            {/* Frase por partes */}
            <header className="mt-6 text-center">
                <h1 lang="en" className="flex flex-wrap items-baseline justify-center gap-x-3 gap-y-2 text-3xl font-bold tracking-tight sm:text-5xl">
                    {segments.map((segment, index) => (
                        // Espacio real entre partes (la separación visual la
                        // da gap; el espacio es para lectores de pantalla).
                        <Fragment key={index}>
                        {index > 0 && !segment.attach ? ' ' : null}
                        {segment.part ? (
                            <button
                                type="button"
                                onClick={() => setSelected(segment.part)}
                                aria-pressed={selected === segment.part}
                                aria-label={`${PART_LABEL[segment.part]}: ${segment.text}`}
                                className={`rounded-lg border-b-2 px-1.5 pb-1 transition-colors cursor-pointer ${PART_COLORS[segment.part]} ${PART_UNDERLINE[segment.part]} ${
                                    selected === segment.part ? 'bg-surface shadow-widget' : 'hover:bg-surface'
                                }`}
                            >
                                {segment.text}
                            </button>
                        ) : (
                            <span className={`text-text ${segment.attach ? '-ml-3' : ''}`}>
                                {segment.text}
                            </span>
                        )}
                        </Fragment>
                    ))}
                </h1>
                <p className="mt-4 text-lg text-secondary">{lesson.sentenceTranslation}</p>
                {/* Fonética de la frase completa: une la de cada parte */}
                {sentencePhonetic(lesson) && (
                    <p lang="en-fonipa" className="mt-1 text-sm text-secondary">
                        /{sentencePhonetic(lesson)}/
                    </p>
                )}

                {/* Audio de la frase completa */}
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                    <button
                        type="button"
                        onClick={() => playAt(1)}
                        className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
                    >
                        {isPlaying && audio.rate === 1 ? (
                            <Pause className="h-4 w-4" fill="currentColor" />
                        ) : (
                            <Play className="h-4 w-4" fill="currentColor" />
                        )}
                        Escuchar frase
                    </button>
                    <button
                        type="button"
                        onClick={() => playAt(0.75)}
                        className="inline-flex items-center gap-2 rounded-xl border border-border-subtle bg-surface px-5 py-2.5 text-sm font-semibold text-text transition-colors hover:bg-bg cursor-pointer"
                    >
                        Lento 0.75×
                    </button>
                </div>
                <p className="mt-3 text-xs text-secondary">
                    Toca cada parte de la frase para ver su explicación
                </p>
            </header>

            {/* Detalle de la parte elegida */}
            <PartDetail lesson={lesson} part={selected} text={selectedText} />

            {/* Tarjetas de detalle */}
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <VerbCard lesson={lesson} />
                <TenseCard lesson={lesson} />
                <ConjugationCard lesson={lesson} />
                <TranslationCard lesson={lesson} />
            </div>

            <div className="mt-6">
                <TipsCard lesson={lesson} />
            </div>

            {/* Navegación entre frases */}
            <nav aria-label="Otras frases" className="mt-8 flex justify-between gap-3">
                <button
                    type="button"
                    onClick={() => goTo(-1)}
                    className="rounded-xl border border-border-subtle bg-surface px-5 py-3 text-sm font-semibold text-text transition-colors hover:bg-bg cursor-pointer"
                >
                    Frase anterior
                </button>
                <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover cursor-pointer"
                >
                    Siguiente frase
                </button>
            </nav>
        </div>
    );
}

// Fonética de la frase: la de sus partes unidas (no se guarda dos veces).
function sentencePhonetic(lesson) {
    const parts = lesson.phonetics;
    if (!parts) return '';
    return [parts.subject, parts.verb, parts.rest].filter(Boolean).join(' ');
}

/**
 * Datos de cada parte de la frase:
 *   - Sujeto: traducción del sujeto y explicación de su persona (grammar.json).
 *   - Verbo:  significado en la frase y la regla de la lección.
 *   - Complemento: traducción y nota de la lección.
 * La fonética de cada parte viene de lesson.phonetics.
 */
function getPartInfo(lesson, part) {
    if (part === 'subject') {
        return {
            title: PART_LABEL.subject,
            translation: lesson.subjectTranslation,
            explanation: getPersonNote(personForSubject(lesson.subject)),
        };
    }
    if (part === 'verb') {
        return {
            title: `${PART_LABEL.verb} · ${lesson.tense}`,
            translation: lesson.verbMeaning,
            explanation: lesson.rule,
        };
    }
    return {
        title: PART_LABEL.rest,
        translation: lesson.complementTranslation,
        explanation: lesson.complementNote,
    };
}

/** Tarjeta destacada con la parte de la frase elegida. */
function PartDetail({ lesson, part, text }) {
    const { title, translation, explanation } = getPartInfo(lesson, part);
    const phonetic = lesson.phonetics?.[part];
    const speech = useSpeech();

    return (
        <section
            aria-label="Detalle de la parte elegida"
            className="mt-8 grid gap-6 rounded-2xl border border-primary/40 bg-surface p-6 shadow-widget md:grid-cols-[2fr_3fr]"
        >
            <div>
                <p className={`text-xs font-semibold uppercase tracking-[0.15em] ${PART_COLORS[part]}`}>
                    {title}
                </p>
                <p lang="en" className="mt-2 text-3xl font-bold text-text">{text}</p>
                <p className="mt-2 text-secondary">
                    = {translation || <EmptySlot className="h-5 w-40" />}
                </p>
                {phonetic ? (
                    <p lang="en-fonipa" className="mt-1 text-sm text-secondary">/{phonetic}/</p>
                ) : (
                    <EmptySlot className="mt-2 block h-4 w-28" />
                )}
                {/* Audio de esta parte: voz del navegador (no hay mp3 por partes) */}
                {speech.supported && (
                    <button
                        type="button"
                        onClick={() => (speech.speaking ? speech.stop() : speech.speak(text))}
                        className="mt-4 inline-flex items-center gap-2 rounded-xl border border-border-subtle px-4 py-2 text-sm font-semibold text-text transition-colors hover:bg-bg cursor-pointer"
                    >
                        <Volume2 className="h-4 w-4 text-primary" />
                        {speech.speaking ? 'Parar' : 'Escuchar esta parte'}
                    </button>
                )}
            </div>
            <div className="text-2xl text-center m-auto font-bold leading-relaxed ">
                {explanation || <EmptySlot className="h-16 w-full" />}
            </div>
        </section>
    );
}
