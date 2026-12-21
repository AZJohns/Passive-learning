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
    // Página de prueba a la que se llega después del login.
    // Su contenido definitivo se decidirá más adelante.
    DASHBOARD: '/dashboard',
    HOME: '/home',
    LESSON: '/lesson',
};

/**
 * Destino por defecto tras iniciar sesión o registrarse con sesión activa.
 */
export const AFTER_LOGIN_PATH = PATHS.DASHBOARD;
