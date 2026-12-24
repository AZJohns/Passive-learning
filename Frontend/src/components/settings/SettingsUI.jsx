import { useId, useState } from 'react';
import { AlertCircle, CheckCircle2, Eye, EyeOff, Loader2 } from 'lucide-react';

/**
 * Piezas comunes de la página Configuración: tarjeta de sección, campos,
 * interruptor, mensajes y botón de guardar. Así todas las secciones se ven
 * y se comportan igual.
 */

/** Tarjeta de una sección con su título y una frase que la explica. */
export function SettingsSection({ title, description, children }) {
    return (
        <section
            aria-labelledby="settings-section-title"
            className="rounded-3xl border border-border-subtle bg-surface p-6 shadow-widget sm:p-8"
        >
            <h2 id="settings-section-title" className="text-xl font-bold tracking-tight text-text">
                {title}
            </h2>
            {description && <p className="mt-1 text-sm text-secondary">{description}</p>}
            <div className="mt-6">{children}</div>
        </section>
    );
}

/** Mensaje de resultado: error en rojo, éxito en verde. */
export function FormMessage({ type, children }) {
    if (!children) return null;
    const isError = type === 'error';
    const Icon = isError ? AlertCircle : CheckCircle2;
    return (
        <p
            role={isError ? 'alert' : 'status'}
            className={`flex items-start gap-2 rounded-xl px-4 py-3 text-sm ${
                isError ? 'bg-red-50 text-red-700' : 'bg-verb-bg text-verb'
            }`}
        >
            <Icon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{children}</span>
        </p>
    );
}

const inputClass =
    'w-full rounded-xl border border-border-subtle bg-bg px-4 py-2.5 text-sm text-text placeholder:text-secondary/70 transition-colors focus:border-transparent focus:bg-surface focus:outline-none focus:ring-2 focus:ring-primary disabled:cursor-not-allowed disabled:opacity-60';

/** Campo de texto con su etiqueta y una ayuda opcional debajo. */
export function TextField({ label, hint, ...inputProps }) {
    const id = useId();
    const hintId = `${id}-hint`;
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-text">
                {label}
            </label>
            <input
                id={id}
                aria-describedby={hint ? hintId : undefined}
                className={inputClass}
                {...inputProps}
            />
            {hint && (
                <p id={hintId} className="text-xs text-secondary">
                    {hint}
                </p>
            )}
        </div>
    );
}

/** Campo de contraseña con botón para mostrarla u ocultarla. */
export function PasswordField({ label, hint, ...inputProps }) {
    const id = useId();
    const hintId = `${id}-hint`;
    const [visible, setVisible] = useState(false);
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-sm font-medium text-text">
                {label}
            </label>
            <div className="relative">
                <input
                    id={id}
                    type={visible ? 'text' : 'password'}
                    aria-describedby={hint ? hintId : undefined}
                    className={`${inputClass} pr-11`}
                    {...inputProps}
                />
                <button
                    type="button"
                    onClick={() => setVisible((value) => !value)}
                    aria-label={visible ? `Ocultar ${label.toLowerCase()}` : `Mostrar ${label.toLowerCase()}`}
                    className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-secondary transition-colors hover:text-text cursor-pointer"
                >
                    {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
            </div>
            {hint && (
                <p id={hintId} className="text-xs text-secondary">
                    {hint}
                </p>
            )}
        </div>
    );
}

/** Interruptor encendido / apagado (role="switch"). */
export function Toggle({ label, description, checked, onChange, disabled = false }) {
    const id = useId();
    return (
        <div className="flex items-start justify-between gap-6 py-4">
            <div>
                <p id={`${id}-label`} className="text-sm font-medium text-text">
                    {label}
                </p>
                {description && (
                    <p id={`${id}-desc`} className="mt-0.5 text-sm text-secondary">
                        {description}
                    </p>
                )}
            </div>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-labelledby={`${id}-label`}
                aria-describedby={description ? `${id}-desc` : undefined}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer ${
                    checked ? 'bg-primary' : 'bg-border-subtle'
                }`}
            >
                <span
                    aria-hidden="true"
                    className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                        checked ? 'translate-x-5' : 'translate-x-0.5'
                    }`}
                />
            </button>
        </div>
    );
}

/** Botón principal de cada formulario, con estado "Guardando…". */
export function SaveButton({ saving, disabled, children = 'Guardar cambios' }) {
    return (
        <button
            type="submit"
            disabled={saving || disabled}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-primary-hover active:bg-primary-active disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
        >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            {saving ? 'Guardando…' : children}
        </button>
    );
}
