import AppLayout from '../layouts/AppLayout';
import PhraseCard from '../components/phrases/PhraseCard';
import SearchFilterBar from '../components/ui/SearchFilterBar';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useLevelLessons } from '../hooks/useLevelLessons';
import { ALL_LEVELS } from '../data/englishLevels';
import { PATHS } from '../routes/paths';
import { Link } from 'react-router';
import { useState } from 'react';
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

    // Filtro por nivel: solo si hay más de un nivel entre el que elegir.
    const levels = getFilterLevels(verbs);
    const levelFilters =
        levels.length > 1
            ? [{ value: 'all', label: 'Todos' }, ...levels.map((value) => ({ value, label: value }))]
            : [];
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
                <div className="mt-8">
                    <SearchFilterBar
                        label="Buscar frase"
                        placeholder="Buscar por frase, palabra o traducción"
                        query={query}
                        onQueryChange={setQuery}
                        filterLabel="Nivel"
                        filters={levelFilters}
                        filter={levelFilter}
                        onFilterChange={setLevelFilter}
                    />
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
