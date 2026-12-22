import { useMemo, useState } from 'react';
import { Link } from 'react-router';
import { Search } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import EmptySlot from '../components/breakdown/EmptySlot';
import { PATHS } from '../routes/paths';
import { VERB_FORMS } from '../utils/verbForms';
import { buildVerbTable, filterVerbs } from '../utils/buildVerbTable';
import verbs from '../data/verbs.json';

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
 */
export default function VerbsPage() {
    const rows = useMemo(() => buildVerbTable(VERB_FORMS, verbs), []);
    const [query, setQuery] = useState('');
    const [type, setType] = useState('all');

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
                <div className="mt-8 flex flex-wrap items-center gap-3">
                    <label className="relative min-w-60 flex-1">
                        <span className="sr-only">Buscar verbo</span>
                        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary" />
                        <input
                            type="search"
                            value={query}
                            onChange={(event) => setQuery(event.target.value)}
                            placeholder="Buscar verbo, forma o traducción"
                            className="w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                        />
                    </label>
                    <div role="group" aria-label="Tipo de verbo" className="flex gap-2">
                        {FILTERS.map((filter) => (
                            <button
                                key={filter.value}
                                type="button"
                                onClick={() => setType(filter.value)}
                                aria-pressed={type === filter.value}
                                className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                                    type === filter.value
                                        ? 'border-primary bg-tense-bg text-primary'
                                        : 'border-border-subtle bg-surface text-secondary hover:text-text'
                                }`}
                            >
                                {filter.label}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Tabla */}
                <div className="mt-6 overflow-x-auto rounded-2xl border border-border-subtle bg-surface shadow-widget">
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
                    {visible.length === 0 && (
                        <p className="px-4 py-8 text-center text-secondary">
                            No hay verbos que coincidan con la búsqueda.
                        </p>
                    )}
                </div>
            </div>
        </AppLayout>
    );
}
