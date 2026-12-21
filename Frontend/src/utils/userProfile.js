/**
 * Datos de perfil que se leen del usuario de Supabase.
 * El nombre se guarda al registrarse en user_metadata.name.
 */

// Nombre visible: el del registro o, si no hay, la parte del email antes de @.
export function getUserName(user) {
    const name = user?.user_metadata?.name;
    if (typeof name === 'string' && name.trim()) {
        return name.trim();
    }
    return user?.email?.split('@')[0] ?? '';
}

// Primera letra del nombre en mayúscula, para el avatar del header.
export function getUserInitial(user) {
    const name = getUserName(user);
    return name ? name.charAt(0).toLocaleUpperCase('es') : '?';
}

// Saludo según la hora local.
export function getGreeting(date = new Date()) {
    const hour = date.getHours();
    if (hour >= 6 && hour < 14) return 'Buenos días';
    if (hour >= 14 && hour < 21) return 'Buenas tardes';
    return 'Buenas noches';
}
