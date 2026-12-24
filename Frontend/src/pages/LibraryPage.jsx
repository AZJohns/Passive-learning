import AppLayout from '../layouts/AppLayout';
import PhraseCard from '../components/phrases/PhraseCard';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useLevelLessons } from '../hooks/useLevelLessons';
import { ALL_LEVELS } from '../data/englishLevels';
import { PATHS } from '../routes/paths';
import { Link } from 'react-router';

/**
 * Página "Biblioteca" (ruta protegida /biblioteca).
 *
 * Lista las frases de su nivel de inglés (su nivel y los anteriores) con la misma tarjeta que
 * "Sigue escuchando": play, frase, traducción, tiempo verbal y un botón
 * "Desglosar" que abre el desglose de esa frase.
 * Se llega desde "Biblioteca" (header, panel lateral y footer) y desde
 * "Ver todas" en el dashboard.
 */
export default function LibraryPage() {
    const audio = useSentenceAudio();
    const { lessons: verbs, level } = useLevelLessons();

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
                    Biblioteca
                </h1>
                <p className="mt-2 text-secondary">
                    {verbs.length === 1 ? '1 frase' : `${verbs.length} frases`} para escuchar y
                    desglosar
                    {level && level !== ALL_LEVELS.value ? ` hasta tu nivel (${level}). ` : ' de todos los niveles. '}
                    <Link
                        to={PATHS.SETTINGS_LEVEL}
                        className="font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
                    >
                        Cambiar nivel
                    </Link>
                </p>

                {verbs.length > 0 ? (
                    <ul aria-label="Frases" className="mt-8 grid gap-5 md:grid-cols-2">
                        {verbs.map((lesson) => (
                            <PhraseCard
                                key={lesson.id}
                                lesson={lesson}
                                audio={audio}
                                showBreakdownButton
                            />
                        ))}
                    </ul>
                ) : (
                    <p className="mt-8 text-secondary">Todavía no hay frases.</p>
                )}
            </div>
        </AppLayout>
    );
}
