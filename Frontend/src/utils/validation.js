/**
 * Reglas de los formularios de cuenta (registro y configuración).
 * Un solo sitio para que el registro y los ajustes pidan lo mismo.
 */
export const MIN_PASSWORD_LENGTH = 8;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) => EMAIL_PATTERN.test(String(value ?? '').trim());
