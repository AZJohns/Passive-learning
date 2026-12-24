/**
 * Rutas de la aplicación en un único sitio.
 *
 * Usar estas constantes en lugar de escribir '/login' o '/dashboard' a mano
 * evita errores de escritura y permite cambiar una URL tocando un solo archivo.
 */
export const PATHS = {
    // --- Rutas libres (cualquiera puede verlas) ---
    HOME_PUBLIC: '/',

    // --- Rutas solo para invitados (sin sesión) ---
    // Si el usuario ya ha iniciado sesión, se le redirige a DASHBOARD.
    LOGIN: '/login',
    REGISTER: '/register',

    // --- Rutas protegidas (requieren sesión de Supabase) ---
    // Página a la que se llega después del login: la lección de hoy.
    DASHBOARD: '/dashboard',
    // Antigua URL de la lección de hoy; redirige a DASHBOARD.
    HOME: '/home',
    LESSON: '/lesson',
    // Página secundaria con el desglose de una frase (antes era el dashboard).
    // Acepta ?frase=<id>; sin él muestra la frase del día.
    BREAKDOWN: '/desglose',
    // Lista de verbos (irregulares de la hoja de referencia y los de verbs.json).
    VERBS: '/verbos',
    // Todas las frases, cada una con su botón de desglose.
    LIBRARY: '/biblioteca',
    // Configuración de la cuenta (a ella lleva el avatar del header).
    // /configuracion abre la primera sección; cada sección tiene su URL.
    SETTINGS: '/configuracion',
    SETTINGS_SECTION: '/configuracion/:seccion',
    SETTINGS_LEVEL: '/configuracion/nivel',

    // --- Páginas legales (libres) ---
    LEGAL_TERMS: '/legal/terminos',
    LEGAL_PRIVACY: '/legal/privacidad',
    LEGAL_COOKIES: '/legal/cookies',
    LEGAL_NOTICE: '/legal/aviso-legal',
};

/**
 * Páginas legales: la misma lista alimenta las rutas (App.jsx), el pie de
 * página (Footer.jsx) y la página que las muestra (LegalPage.jsx).
 * Para añadir otra, basta con sumar una entrada aquí.
 */
export const LEGAL_PAGES = [
    { slug: 'terminos', path: PATHS.LEGAL_TERMS, title: 'Términos y condiciones' },
    { slug: 'privacidad', path: PATHS.LEGAL_PRIVACY, title: 'Política de privacidad' },
    { slug: 'cookies', path: PATHS.LEGAL_COOKIES, title: 'Política de cookies' },
    { slug: 'aviso-legal', path: PATHS.LEGAL_NOTICE, title: 'Aviso legal' },
];

/**
 * Destino por defecto tras iniciar sesión o registrarse con sesión activa.
 */
export const AFTER_LOGIN_PATH = PATHS.DASHBOARD;
