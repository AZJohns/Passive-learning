import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { ChevronRight } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import EmptySlot from '../components/breakdown/EmptySlot';
import { PATHS } from '../routes/paths';
import { VERB_FORMS } from '../utils/verbForms';
import { buildVerbTable, filterVerbs } from '../utils/buildVerbTable';
import verbs from '../data/verbs.json';
import VerbSheet from '../components/verbs/VerbSheet';
import SearchFilterBar from '../components/ui/SearchFilterBar';

const FILTERS = [
    { value: 'all', label: 'Todos' },
    { value: 'irregular', label: 'Irregulares' },
    { value: 'regular', label: 'Regulares' },
];

/**
 * Página "Verbos" (ruta protegida /verbos).
 *
 * Tabla con todos los verbos: los irregulares de la hoja de referencia y
 * los de verbs.json. Columnas como en la hoja: nº, verbo, pasado simple,
 * participio y traducción, más un enlace al desglose si el verbo tiene
 * alguna frase. Se puede buscar y filtrar por regulares / irregulares.
 *
 * En móvil la tabla se cambia por una lista (verbo y traducción, pasado ·
 * participio); al tocar un verbo se abre su ficha en un panel inferior.
 */
export default function VerbsPage() {
    const rows = useMemo(() => buildVerbTable(VERB_FORMS, verbs), []);
    const [query, setQuery] = useState('');
    const [type, setType] = useState('all');
    const [openVerb, setOpenVerb] = useState(null);

    // Frases de cada verbo (por su forma base), para la ficha del verbo.
    const lessonsByVerb = useMemo(() => {
        const map = new Map();
        for (const lesson of verbs) {
            const key = String(lesson.baseVerb ?? '').toLowerCase();
            if (!key) continue;
            if (!map.has(key)) map.set(key, []);
            map.get(key).push(lesson);
        }
        return map;
    }, []);

    const visible = filterVerbs(rows, { query, type });
    const irregularCount = rows.filter((row) => row.irregular).length;

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-5xl px-4 py-10 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">Verbos</h1>
                <p className="mt-2 text-secondary">
                    {rows.length} verbos: {irregularCount} irregulares y{' '}
                    {rows.length - irregularCount} regulares.
                </p>

                {/* Buscador y filtro */}
                <div className="mt-8">
                    <SearchFilterBar
                        label="Buscar verbo"
                        placeholder="Buscar verbo, forma o traducción"
                        query={query}
                        onQueryChange={setQuery}
                        filterLabel="Tipo de verbo"
                        filters={FILTERS}
                        filter={type}
                        onFilterChange={setType}
                    />
                </div>

                {/* Móvil: lista; al tocar un verbo se abre su ficha */}
                {visible.length > 0 && (
                    <ul
                        aria-label="Lista de verbos"
                        className="mt-6 divide-y divide-border-subtle overflow-hidden rounded-2xl border border-border-subtle bg-surface shadow-widget md:hidden"
                    >
                        {visible.map((row) => (
                            <li key={row.verb}>
                                <button
                                    type="button"
                                    onClick={() => setOpenVerb(row)}
                                    aria-label={`Ver ficha de ${row.verb}`}
                                    className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-bg cursor-pointer"
                                >
                                    <span className="min-w-0 flex-1">
                                        <span lang="en" className="block font-bold text-text">
                                            {row.verb}
                                            {!row.irregular && (
                                                <span className="ml-2 rounded-full bg-verb-bg px-2 py-0.5 align-middle text-[10px] font-semibold uppercase tracking-wider text-verb">
                                                    Regular
                                                </span>
                                            )}
                                        </span>
                                        <span className="block truncate text-sm text-secondary">{row.translation}</span>
                                    </span>
                                    <span lang="en" className="shrink-0 text-right text-sm text-secondary">
                                        {row.past && row.participle ? `${row.past} · ${row.participle}` : ''}
                                    </span>
                                    <ChevronRight aria-hidden="true" className="h-4 w-4 shrink-0 text-secondary" />
                                </button>
                            </li>
                        ))}
                    </ul>
                )}

                {/* Tabla (tablet y escritorio) */}
                <div className="mt-6 hidden overflow-x-auto rounded-2xl border border-border-subtle bg-surface shadow-widget md:block">
                    <table className="w-full min-w-[640px] text-sm">
                        <caption className="sr-only">Lista de verbos</caption>
                        <thead>
                            <tr className="border-b border-border-subtle bg-bg text-left text-xs font-semibold uppercase tracking-wider text-secondary">
                                <th scope="col" className="w-12 px-4 py-3 text-center">Nº</th>
                                <th scope="col" className="px-4 py-3">Verbo</th>
                                <th scope="col" className="px-4 py-3">Pasado simple</th>
                                <th scope="col" className="px-4 py-3">Participio</th>
                                <th scope="col" className="px-4 py-3">Traducción</th>
                                <th scope="col" className="px-4 py-3"><span className="sr-only">Frase</span></th>
                            </tr>
                        </thead>
                        <tbody>
                            {visible.map((row, index) => (
                                <tr key={row.verb} className="border-b border-border-subtle last:border-0 hover:bg-bg">
                                    <td className="px-4 py-3 text-center text-secondary">{index + 1}</td>
                                    <th scope="row" lang="en" className="px-4 py-3 text-left font-semibold text-text">
                                        {row.verb}
                                        {!row.irregular && (
                                            <span className="ml-2 rounded-full bg-verb-bg px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-verb">
                                                Regular
                                            </span>
                                        )}
                                    </th>
                                    <td lang="en" className="px-4 py-3 text-text">
                                        {row.past ?? <EmptySlot className="h-5 w-20" />}
                                    </td>
                                    <td lang="en" className="px-4 py-3 text-text">
                                        {row.participle ?? <EmptySlot className="h-5 w-20" />}
                                    </td>
                                    <td className="px-4 py-3 text-secondary">
                                        {row.translation}
                                        {row.note && (
                                            <span className="mt-0.5 block text-xs text-secondary/80">{row.note}</span>
                                        )}
                                    </td>
                                    <td className="px-4 py-3 text-right">
                                        {row.lessonId != null && (
                                            <Link
                                                to={`${PATHS.BREAKDOWN}?frase=${row.lessonId}`}
                                                aria-label={`Ver frase con ${row.verb}`}
                                                className="whitespace-nowrap text-sm font-medium text-primary hover:underline"
                                            >
                                                Ver frase
                                            </Link>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                {visible.length === 0 && (
                    <p className="mt-6 rounded-2xl border border-border-subtle bg-surface px-4 py-8 text-center text-secondary">
                        No hay verbos que coincidan con la búsqueda.
                    </p>
                )}
            </div>
            {openVerb && (
                <VerbSheet
                    row={openVerb}
                    lessons={lessonsByVerb.get(openVerb.verb.toLowerCase()) ?? []}
                    onClose={() => setOpenVerb(null)}
                />
            )}
        </AppLayout>
    );
}
