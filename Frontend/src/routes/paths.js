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
};

/**
 * Destino por defecto tras iniciar sesión o registrarse con sesión activa.
 */
export const AFTER_LOGIN_PATH = PATHS.DASHBOARD;
