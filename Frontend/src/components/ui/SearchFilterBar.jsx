import { Search } from 'lucide-react';

/**
 * Buscador con botones de filtro opcionales. Lo usan Biblioteca y Verbos.
 *
 * No guarda estado: la página tiene el texto y el filtro elegido, y decide
 * qué se muestra con ellos.
 *
 * - label, placeholder:    nombre accesible y texto de ayuda del buscador.
 * - query, onQueryChange:  texto buscado.
 * - filters:               [{ value, label }]; sin filtros solo sale el buscador.
 * - filterLabel:           nombre accesible del grupo de filtros.
 * - filter, onFilterChange: value del filtro elegido.
 */
export default function SearchFilterBar({
    label,
    placeholder,
    query,
    onQueryChange,
    filters = [],
    filterLabel,
    filter,
    onFilterChange,
}) {
    return (
        <div className="flex flex-wrap items-center gap-3">
            <label className="relative min-w-60 flex-1">
                <span className="sr-only">{label}</span>
                <Search
                    aria-hidden="true"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-secondary"
                />
                <input
                    type="search"
                    value={query}
                    onChange={(event) => onQueryChange(event.target.value)}
                    placeholder={placeholder}
                    className="w-full rounded-xl border border-border-subtle bg-surface py-2.5 pl-10 pr-4 text-sm text-text placeholder:text-secondary focus:outline-none focus:ring-2 focus:ring-primary"
                />
            </label>
            {filters.length > 0 && (
                <div role="group" aria-label={filterLabel} className="flex flex-wrap gap-2">
                    {filters.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => onFilterChange(option.value)}
                            aria-pressed={filter === option.value}
                            className={`rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors cursor-pointer ${
                                filter === option.value
                                    ? 'border-primary bg-tense-bg text-primary'
                                    : 'border-border-subtle bg-surface text-secondary hover:text-text'
                            }`}
                        >
                            {option.label}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}
