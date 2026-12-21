import { useMemo } from 'react';
import { useAuth } from '../context/AuthContext';
import AppLayout from '../layouts/AppLayout';
import PhraseOfDayCard from '../components/dashboard/PhraseOfDayCard';
import ContinueListening from '../components/dashboard/ContinueListening';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import { useFavorites } from '../hooks/useFavorites';
import { getUserName, getGreeting } from '../utils/userProfile';
import { getDailyLessonIndex } from '../utils/getDailyLesson';
import verbs from '../data/verbs.json';

// Cuántas frases se muestran en "Sigue escuchando".
const CONTINUE_COUNT = 3;

/**
 * Página principal tras el login (ruta protegida /dashboard).
 *
 * CAMBIO: rediseñada por secciones:
 *   1. Saludo con el nombre y lema.
 *   2. "Frase del día" con reproductor, desglose y favoritas.
 *   3. "Sigue escuchando" con las siguientes frases.
 *
 * El desglose completo de la frase (lo que antes era el dashboard) está en
 * /desglose, al que se llega con "Desglosar la frase".
 *
 * PRÓXIMO PASO: elegir las frases según user.user_metadata.level.
 */
export default function DashboardPage() {
    const { user } = useAuth();
    const audio = useSentenceAudio();
    const { isFavorite, toggleFavorite } = useFavorites();

    // Frase del día y las siguientes, dando la vuelta al final de la lista.
    const { today, next } = useMemo(() => {
        const index = getDailyLessonIndex(verbs.length);
        if (index === -1) return { today: null, next: [] };
        const following = [];
        for (let step = 1; step <= Math.min(CONTINUE_COUNT, verbs.length - 1); step += 1) {
            following.push(verbs[(index + step) % verbs.length]);
        }
        return { today: verbs[index], next: following };
    }, []);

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
                    />
                ) : (
                    <p className="text-secondary">No hay frases disponibles.</p>
                )}

                <ContinueListening lessons={next} audio={audio} />
            </div>
        </AppLayout>
    );
}
