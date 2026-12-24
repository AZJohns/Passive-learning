import AppLayout from '../layouts/AppLayout';
import PhraseCard from '../components/phrases/PhraseCard';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useLevelLessons } from '../hooks/useLevelLessons';
import { ALL_LEVELS } from '../data/englishLevels';
import { PATHS } from '../routes/paths';
import { Link } from 'react-router';
import { useState } from 'react';
import { Search } from 'lucide-react';
import { filterLessons, getFilterLevels } from '../utils/filterLessons';

/**
 * Página "Biblioteca" (ruta protegida /biblioteca).
 *
 * Lista las frases de su nivel de inglés (su nivel y los anteriores) con la misma tarjeta que
 * "Sigue escuchando": play, frase, traducción, tiempo verbal y un botón
 * "Desglosar" que abre el desglose de esa frase.
 * Se llega desde "Biblioteca" (header, panel lateral y footer) y desde
 * "Ver todas" en el dashboard.
 *
 * Tiene buscador (frase o traducción) y filtro por nivel entre los niveles
 * que la persona puede ver: todos, o el suyo y los inferiores.
 */
export default function LibraryPage() {
    const audio = useSentenceAudio();
    const { lessons: verbs, level } = useLevelLessons();
    const [query, setQuery] = useState('');
    const [levelFilter, setLevelFilter] = useState('all');

    const levels = getFilterLevels(verbs);
    const visible = filterLessons(verbs, { query, level: levelFilter });

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
                    Biblioteca
                </h1>
                <p className="mt-2 text-secondary">
                    {verbs.length === 1 ? '1 frase' : `${verbs.length} frases`} para escuchar y
                    desglosar
                    {level && level !== ALL_LEVELS.value ? ` hasta tu nivel (${level}). ` : ' de todos los niveles. '}
                    <Link
                        to={PATHS.SETTINGS_LEVEL}
                        className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
                    >
                        Cambiar nivel
                    </Link>
                </p>

                {/* Buscador y filtro por nivel */}
                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <label className="relative min-w-60 flex-1">
                        <span className="sr-only">Buscar frase</span>
                        <Search
                            aria-hidden="true"
                            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                        />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Buscar por frase, palabra o traducción"
                            className="w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </label>
                    {/* Solo si hay más de un nivel entre el que elegir */}
                    {levels.length > 1 && (
                        <div role="group" aria-label="Nivel" className="flex flex-wrap gap-2">
                            {['all', ...levels].map((value) => (
                                <button
                                    key={value}
                                    type="button"
                                    onClick={() => setLevelFilter(value)}
                                    aria-pressed={levelFilter === value}
                                    className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                                        levelFilter === value
                                            ? 'border-primary bg-tense-bg text-primary'
                                            : 'border-border-subtle bg-surface text-secondary hover:text-text'
                                    }`}
                                >
                                    {value === 'all' ? 'Todos' : value}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {visible.length > 0 ? (
                    <ul aria-label="Frases" className="mt-6 grid gap-5 md:grid-cols-2">
                        {visible.map((lesson) => (
                            <PhraseCard
                                key={lesson.id}
                                lesson={lesson}
                                audio={audio}
                                showBreakdownButton
                            />
                        ))}
                    </ul>
                ) : (
                    <p className="mt-8 text-secondary">
                        {verbs.length > 0
                            ? 'No hay frases que coincidan con la búsqueda.'
                            : 'Todavía no hay frases.'}
                    </p>
                )}
            </div>
        </AppLayout>
    );
}
