// Texto en minúsculas y sin tildes, para comparar.
const normalize = (text) =>
    String(text ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

/**
 * ¿Aparece query en alguno de los textos? No distingue mayúsculas ni tildes.
 * Con la búsqueda vacía, siempre es true.
 */
export function matchesQuery(query, texts) {
    const needle = normalize(query.trim());
    return !needle || texts.some((text) => normalize(text).includes(needle));
}
