/**
 * Spinner a pantalla completa que se muestra mientras se comprueba la sesión.
 * role="status" permite a lectores de pantalla (y a los tests) identificarlo.
 */
export default function FullScreenLoader() {
    return (
        <div
            role="status"
            aria-label="Comprobando sesión"
            className="flex min-h-screen items-center justify-center bg-gray-50"
        >
            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-blue-600 border-t-transparent" />
        </div>
    );
}
