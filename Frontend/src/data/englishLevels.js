/**
 * Niveles de inglés del Marco Común Europeo (MCER / CEFR).
 *
 * Se eligen en el registro y se pueden cambiar en Configuración → Nivel.
 * El value es lo que se guarda en Supabase (user_metadata.level) y lo que
 * llevan las frases en verbs.json (campo level).
 * El orden de la lista va de menor a mayor nivel: se usa para saber qué
 * frases corresponden a cada persona (utils/lessonLevels.js).
 */
export const ENGLISH_LEVELS = [
    {
        value: 'A1',
        label: 'A1 · Principiante',
        description: 'Frases muy básicas: presentarte, rutinas y cosas del día a día.',
    },
    {
        value: 'A2',
        label: 'A2 · Elemental',
        description: 'Frases sencillas sobre el pasado, planes y situaciones habituales.',
    },
    {
        value: 'B1',
        label: 'B1 · Intermedio',
        description: 'Te desenvuelves en viajes y conversaciones sobre temas conocidos.',
    },
    {
        value: 'B2',
        label: 'B2 · Intermedio alto',
        description: 'Hablas con fluidez y entiendes ideas complejas.',
    },
    {
        value: 'C1',
        label: 'C1 · Avanzado',
        description: 'Usas el idioma con soltura en lo social, lo académico y lo laboral.',
    },
    {
        value: 'C2',
        label: 'C2 · Maestría',
        description: 'Entiendes prácticamente todo lo que lees y oyes.',
    },
];

export const ENGLISH_LEVEL_VALUES = ENGLISH_LEVELS.map((level) => level.value);

/**
 * Opción extra de Configuración: frases de todos los niveles.
 * Se guarda como 'ALL' en user_metadata.level. Sirve mientras solo haya
 * frases de los primeros niveles.
 */
export const ALL_LEVELS = {
    value: 'ALL',
    label: 'Todos los niveles',
    description: 'Ves todas las frases, sean del nivel que sean.',
};

export const getLevelLabel = (value) =>
    [ALL_LEVELS, ...ENGLISH_LEVELS].find((level) => level.value === value)?.label ?? '';
