import { useState } from 'react';

/**
 * Estado de envío de un formulario: saving, error y success.
 * run(fn, successText) ejecuta fn y deja el mensaje que toque.
 */
export function useSubmitState() {
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const run = async (action, successText) => {
        setSaving(true);
        setError('');
        setSuccess('');
        try {
            await action();
            setSuccess(typeof successText === 'function' ? successText() : successText);
            return true;
        } catch (err) {
            setError(err?.message || 'No se han podido guardar los cambios.');
            return false;
        } finally {
            setSaving(false);
        }
    };

    const fail = (message) => {
        setSuccess('');
        setError(message);
    };

    return { saving, error, success, run, fail };
}
