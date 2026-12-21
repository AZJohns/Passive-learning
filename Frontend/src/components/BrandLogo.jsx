/**
 * Logo de Passive Learning (icono de libro + nombre).
 * Se comparte entre el Header y el Footer para que siempre sea igual.
 * No incluye enlace: quien lo usa decide si lo envuelve en un Link.
 */
export default function BrandLogo() {
    return (
        <span className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-white">
                <svg
                    viewBox="0 0 24 24"
                    className="h-5 w-5"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                >
                    <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
                    <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
                </svg>
            </span>

            <span className="font-heading text-lg font-bold tracking-tight text-text">
                Passive Learning
            </span>
        </span>
    );
}
