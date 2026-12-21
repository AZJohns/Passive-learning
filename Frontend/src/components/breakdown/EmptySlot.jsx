/**
 * Hueco vacío para un dato que todavía no tenemos en verbs.json
 * (fonética, otras formas del verbo, traducción literal, consejos...).
 *
 * Se ve como una caja discontinua; los lectores de pantalla leen
 * "Pendiente". Cuando el dato exista, se sustituye por su valor.
 */
export default function EmptySlot({ className = 'h-5 w-32' }) {
    return (
        <span
            title="Pendiente de añadir"
            className={`inline-block rounded-md border border-dashed border-border-subtle bg-bg align-middle ${className}`}
        >
            <span className="sr-only">Pendiente</span>
        </span>
    );
}
