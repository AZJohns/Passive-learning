import { useMemo, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';
import PhraseOfDayCard from '../components/dashboard/PhraseOfDayCard';
import ContinueListening from '../components/dashboard/ContinueListening';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useFavorites } from '../hooks/useFavorites';
import { getUserName, getGreeting } from '../utils/userProfile';
import { getDailyLessonIndex } from '../utils/getDailyLesson';
import { getRandomLesson } from '../utils/getRandomLesson';
import { getCurrentLesson, setCurrentLesson } from '../utils/currentPhrase';
import { useLevelLessons } from '../hooks/useLevelLessons';

// Cuántas frases se muestran en "Sigue escuchando".
const CONTINUE_COUNT = 4;

/**
 * Página principal tras el login (ruta protegida /dashboard).
 *
 * CAMBIO: rediseñada por secciones:
 *   1. Saludo con el nombre y lema.
 *   2. "Frase del día" con reproductor, desglose, favoritas y frase aleatoria.
 *      Muestra la frase del día o la que el usuario haya elegido hoy
 *      (utils/currentPhrase.js); el desglose sigue a esa misma frase.
 *   3. "Sigue escuchando" con las siguientes frases.
 *
 * El desglose completo de la frase (lo que antes era el dashboard) está en
 * /desglose, al que se llega con "Desglosar la frase".
 *
 * Las frases son las del nivel de inglés del usuario (hooks/useLevelLessons):
 * su nivel y los anteriores. Se cambia en Configuración → Nivel de inglés.
 */
export default function DashboardPage() {
    const { user } = useAuth();
    const audio = useSentenceAudio();
    const { isFavorite, toggleFavorite } = useFavorites();
    const { lessons: verbs } = useLevelLessons();

    // Frase que se muestra: la del día, o la elegida hoy con "Frase aleatoria".
    const [today, setToday] = useState(() => getCurrentLesson(verbs));

    const handleRandom = () => {
        const lesson = getRandomLesson(verbs, today?.id);
        if (!lesson) return;
        // Paramos el audio de la frase anterior y guardamos la nueva para
        // que el desglose muestre la misma.
        if (audio.playingId === today?.id) audio.toggle(today.id);
        setCurrentLesson(lesson.id);
        setToday(lesson);
    };

    // "Sigue escuchando": las frases que siguen a la del día, dando la vuelta
    // al final de la lista. (Se adaptará más adelante.)
    const next = useMemo(() => {
        const index = getDailyLessonIndex(verbs.length);
        if (index === -1) return [];
        const following = [];
        for (let step = 1; step <= Math.min(CONTINUE_COUNT, verbs.length - 1); step += 1) {
            following.push(verbs[(index + step) % verbs.length]);
        }
        return following;
    }, [verbs]);

    const name = getUserName(user);

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
                {/* Saludo */}
                <p className="text-secondary">
                    {getGreeting()}
                    {name ? `, ${name}` : ''}
                </p>
                <h1 className="mt-2 mb-10 text-3xl font-bold tracking-tight text-text sm:text-5xl">
                    Escucha, repite, olvídate del esfuerzo.
                </h1>

                {today ? (
                    <PhraseOfDayCard
                        lesson={today}
                        audio={audio}
                        favorite={isFavorite(today.id)}
                        onToggleFavorite={() => toggleFavorite(today.id)}
                        onRandom={handleRandom}
                    />
                ) : (
                    <p className="text-secondary">No hay frases disponibles.</p>
                )}

                <ContinueListening lessons={next} audio={audio} />
            </div>
        </AppLayout>
    );
}
