import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { getUserInitial, getUserName } from '../../utils/userProfile';
import { getUserLevel } from '../../utils/lessonLevels';
import { getLevelLabel } from '../../data/englishLevels';
import { SettingsSection, TextField, SaveButton, FormMessage } from './SettingsUI';
import { useSubmitState } from './useSubmitState';

/** Perfil: nombre visible (user_metadata.name). */
export default function ProfileSettings() {
    const { user, updateProfile } = useAuth();
    const [name, setName] = useState(user?.user_metadata?.name ?? '');
    const { saving, error, success, run, fail } = useSubmitState();
    const level = getUserLevel(user);

    const unchanged = name.trim() === (user?.user_metadata?.name ?? '').trim();

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!name.trim()) {
            fail('Escribe tu nombre.');
            return;
        }
        run(() => updateProfile({ name: name.trim() }), 'Nombre guardado.');
    };

    return (
        <SettingsSection title="Perfil" description="Así te saludamos y así aparece tu inicial arriba a la derecha.">
            <div className="mb-6 flex items-center gap-4">
                <span
                    aria-hidden="true"
                    className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-2xl font-bold text-white"
                >
                    {getUserInitial(user)}
                </span>
                <div className="min-w-0">
                    <p className="truncate text-lg font-semibold text-text">{getUserName(user)}</p>
                    <p className="truncate text-sm text-secondary">{user?.email}</p>
                    {level && (
                        <p className="mt-1 inline-block rounded-full bg-tense-bg px-2.5 py-0.5 text-xs font-semibold text-tense">
                            {getLevelLabel(level)}
                        </p>
                    )}
                </div>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <TextField
                    label="Nombre"
                    name="name"
                    autoComplete="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                />
                <FormMessage type="error">{error}</FormMessage>
                <FormMessage type="success">{success}</FormMessage>
                <SaveButton saving={saving} disabled={unchanged} />
            </form>
        </SettingsSection>
    );
}
