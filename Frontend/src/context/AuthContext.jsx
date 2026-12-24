import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
} from 'react';

import { supabase } from '../lib/supabaseClient';

// Contexto de autenticación. Vale null fuera de AuthProvider,
// y useAuth() usa ese null para detectar un uso incorrecto.
const AuthContext = createContext(null);

/**
 * Proveedor de autenticación basado en Supabase Auth.
 *
 * Expone el mismo contrato que usaban las páginas con el backend Express
 * (user, loading, login, logout, refreshUser) y añade register.
 *
 * Regla de seguridad: solo hay usuario autenticado si Supabase devuelve
 * una sesión con session.user. Cualquier otro caso deja user en null.
 */
export function AuthProvider({ children }) {
    // Usuario de Supabase (session.user) o null si no hay sesión.
    const [user, setUser] = useState(null);

    // true hasta conocer la sesión inicial. ProtectedRoute muestra un spinner
    // mientras tanto, para no redirigir a /login antes de tiempo.
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        // onAuthStateChange emite INITIAL_SESSION al suscribirse (con la sesión
        // guardada en localStorage, o null), y después SIGNED_IN, SIGNED_OUT,
        // TOKEN_REFRESHED, USER_UPDATED... Así user queda sincronizado también
        // entre pestañas y cuando el token se renueva.
        // 
        // El callback es síncrono a propósito: la documentación de Supabase
        // advierte de que llamar a otros métodos de supabase con await dentro
        // de este callback puede bloquear el cliente.
        const {
            data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user ?? null);
            setLoading(false);
        });

        // Limpieza: cancelamos la suscripción al desmontar el proveedor.
        // En desarrollo, StrictMode monta y desmonta dos veces; sin esta
        // limpieza quedarían dos suscripciones activas.
        return () => {
            subscription.unsubscribe();
        };
    }, []);

    /**
     * Inicia sesión con email y contraseña.
     * Lanza el error de Supabase si las credenciales no son válidas,
     * para que LoginPage pueda capturarlo y mostrar error.message.
     */
    const login = useCallback(async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            throw error;
        }
        setUser(data.user);
        return data.user;
    }, []);

    
    /**
     * Crea la cuenta en Supabase Auth.
     * name y level se guardan en user_metadata (user.user_metadata.name /
     * .level), así que no hace falta una tabla aparte para leerlos.
     */
    const register = useCallback(async ({ name, email, password, level }) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { name, level },
            },
        });

        if (error) {
            throw error;
        }

        
        if (data.session) {
            setUser(data.session.user);
        }

        return { user: data.user, session: data.session };
    }, []);

    /**
     * Cierra la sesión en este dispositivo y limpia el usuario.
     */
    const logout = useCallback(async () => {
        const { error } = await supabase.auth.signOut();

        // Limpiamos el usuario aunque falle la llamada de red: Supabase ya
        // borra la sesión local, y es preferible no dejar la interfaz como
        // si siguiera autenticada.
        setUser(null);

        if (error) {
            throw error;
        }
    }, []);

    
    /**
     * Ajustes de la cuenta (página Configuración).
     * Todas lanzan el error de Supabase para que la página muestre su mensaje.
     */

    // Datos del perfil en user_metadata: nombre, nivel, notificaciones...
    // Solo cambia las claves que se pasan; el resto se mantiene.
    const updateProfile = useCallback(async (changes) => {
        const { data, error } = await supabase.auth.updateUser({ data: changes });
        if (error) throw error;
        setUser(data.user);
        return data.user;
    }, []);

    // Cambio de correo: Supabase envía un enlace de confirmación y el correo
    // no cambia hasta que se pulsa (con "Secure email change", a los dos).
    const updateEmail = useCallback(async (email) => {
        const { data, error } = await supabase.auth.updateUser(
            { email },
            { emailRedirectTo: `${window.location.origin}/configuracion/correo` },
        );
        if (error) throw error;
        return data.user;
    }, []);

    // Cambio de contraseña. Primero se comprueba la actual iniciando sesión
    // con ella: así nadie puede cambiarla desde una sesión abierta ajena, y
    // la sesión cuenta como reciente para "Secure password change".
    const changePassword = useCallback(async ({ currentPassword, newPassword }) => {
        const { data: current } = await supabase.auth.getUser();
        const email = current?.user?.email;
        if (!email) throw new Error('No hay sesión iniciada.');

        const { error: signInError } = await supabase.auth.signInWithPassword({
            email,
            password: currentPassword,
        });
        if (signInError) {
            throw new Error('La contraseña actual no es correcta.');
        }

        const { data, error } = await supabase.auth.updateUser({ password: newPassword });
        if (error) throw error;
        setUser(data.user);
        return data.user;
    }, []);

    const refreshUser = useCallback(async () => {
        const { data, error } = await supabase.auth.getUser();

        // Token inválido, caducado o usuario eliminado: sin sesión.
        const currentUser = error ? null : data.user;

        setUser(currentUser);
        return currentUser;
    }, []);

    // Memorizamos el valor para no re-renderizar a todos los consumidores
    // en cada render del proveedor.
    const value = useMemo(
        () => ({
            user,
            loading,
            login,
            register,
            logout,
            refreshUser,
            updateProfile,
            updateEmail,
            changePassword,
        }),
        [
            user,
            loading,
            login,
            register,
            logout,
            refreshUser,
            updateProfile,
            updateEmail,
            changePassword,
        ],
    );

    return (
        <AuthContext.Provider value={value}>
            {children}
        </AuthContext.Provider>
    );
}

/**
 * Hook para acceder a la autenticación desde cualquier componente.
 * Lanza un error claro si se usa fuera de AuthProvider.
 */
export function useAuth() {
    const context = useContext(AuthContext);

    if (context === null) {
        throw new Error('useAuth debe utilizarse dentro de AuthProvider.');
    }

    return context;
}
