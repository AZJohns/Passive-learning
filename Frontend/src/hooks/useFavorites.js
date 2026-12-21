import { useCallback, useState } from 'react';

const STORAGE_KEY = 'passive-learning:favorites';

function readFavorites() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        const ids = raw ? JSON.parse(raw) : [];
        return Array.isArray(ids) ? ids : [];
    } catch {
        return [];
    }
}

/**
 * Frases favoritas guardadas en este navegador.
 *
 * PROVISIONAL: se guardan en localStorage. Cuando exista el perfil con
 * sesiones guardadas, se pasarán a Supabase sin cambiar esta interfaz.
 */
export function useFavorites() {
    const [favorites, setFavorites] = useState(readFavorites);

    const isFavorite = useCallback((id) => favorites.includes(id), [favorites]);

    const toggleFavorite = useCallback((id) => {
        setFavorites((current) => {
            const next = current.includes(id)
                ? current.filter((item) => item !== id)
                : [...current, id];
            try {
                localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
            } catch {
                // Sin espacio o modo privado: se mantiene solo en memoria.
            }
            return next;
        });
    }, []);

    return { isFavorite, toggleFavorite };
}
