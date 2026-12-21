/**
 * Niveles de inglés del Marco Común Europeo (MCER / CEFR).
 *
 * Se usan en el registro para que cada persona indique su nivel actual.
 * El value es lo que se guarda en Supabase (user_metadata.level).
 *
 * PRÓXIMO PASO: elegir las frases según este nivel.
 */
export const ENGLISH_LEVELS = [
    { value: 'A1', label: 'A1 · Principiante' },
    { value: 'A2', label: 'A2 · Elemental' },
    { value: 'B1', label: 'B1 · Intermedio' },
    { value: 'B2', label: 'B2 · Intermedio alto' },
    { value: 'C1', label: 'C1 · Avanzado' },
    { value: 'C2', label: 'C2 · Maestría' },
];

export const ENGLISH_LEVEL_VALUES = ENGLISH_LEVELS.map((level) => level.value);
