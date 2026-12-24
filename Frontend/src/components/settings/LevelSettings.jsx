import { useState } from 'react';
import { Check } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ALL_LEVELS, ENGLISH_LEVELS } from '../../data/englishLevels';
import { getLessonsForLevel, getUserLevel } from '../../utils/lessonLevels';
import { SettingsSection, SaveButton, FormMessage } from './SettingsUI';
import { useSubmitState } from './useSubmitState';
import verbs from '../../data/verbs.json';

const phrasesText = (count) => (count === 1 ? '1 frase' : `${count} frases`);

/**
 * Nivel de inglés (user_metadata.level). Se elige en el registro y aquí se
 * cambia. Decide qué frases se ven: las de ese nivel y las anteriores.
 */
export default function LevelSettings() {
    const { user, updateProfile } = useAuth();
    const savedLevel = getUserLevel(user);
    const [level, setLevel] = useState(savedLevel);
    const { saving, error, success, run, fail } = useSubmitState();

    const handleSubmit = (event) => {
        event.preventDefault();
        if (!level) {
            fail('Elige un nivel.');
            return;
        }
        run(
            () => updateProfile({ level }),
            () => {
                const count = phrasesText(getLessonsForLevel(verbs, level).length);
                return level === ALL_LEVELS.value
                    ? `Nivel guardado. Ahora verás ${count} de todos los niveles.`
                    : `Nivel guardado. Ahora verás ${count} hasta el nivel ${level}.`;
            },
        );
    };

    return (
        <SettingsSection
            title="Nivel de inglés"
            description="Elegimos tus frases según tu nivel: verás las de tu nivel y las de los niveles anteriores. Con «Todos los niveles» verás todas."
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                <fieldset>
                    <legend className="sr-only">Nivel de inglés</legend>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {[ALL_LEVELS, ...ENGLISH_LEVELS].map((option) => {
                            const selected = level === option.value;
                            const count = getLessonsForLevel(verbs, option.value).length;
                            return (
                                <label
                                    key={option.value}
                                    className={`relative flex cursor-pointer ${
                                        option.value === ALL_LEVELS.value ? 'sm:col-span-2' : ''
                                    } flex-col gap-1 rounded-2xl border p-4 transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-primary ${
                                        selected
                                            ? 'border-primary bg-tense-bg'
                                            : 'border-border-subtle bg-surface hover:bg-bg'
                                    }`}
                                >
                                    <input
                                        type="radio"
                                        name="level"
                                        value={option.value}
                                        checked={selected}
                                        onChange={() => setLevel(option.value)}
                                        className="sr-only"
                                    />
                                    <span className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-text">{option.label}</span>
                                        {selected && (
                                            <Check aria-hidden="true" className="h-4 w-4 text-primary" />
                                        )}
                                    </span>
                                    <span className="text-sm text-secondary">{option.description}</span>
                                    <span className="mt-1 flex flex-wrap gap-2 text-xs">
                                        <span className="font-medium text-tense">{phrasesText(count)}</span>
                                        {option.value === savedLevel && (
                                            <span className="rounded-full bg-primary px-2 py-0.5 font-semibold text-white">
                                                Tu nivel
                                            </span>
                                        )}
                                    </span>
                                </label>
                            );
                        })}
                    </div>
                </fieldset>
                <FormMessage type="error">{error}</FormMessage>
                <FormMessage type="success">{success}</FormMessage>
                <SaveButton saving={saving} disabled={!level || level === savedLevel}>
                    Guardar nivel
                </SaveButton>
            </form>
        </SettingsSection>
    );
}
