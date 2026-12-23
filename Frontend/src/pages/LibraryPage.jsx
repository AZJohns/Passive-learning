import AppLayout from '../layouts/AppLayout';
import PhraseCard from '../components/phrases/PhraseCard';
import { useSentenceAudio } from '../hooks/useSentenceAudio';
import verbs from '../data/verbs.json';

/**
 * Página "Biblioteca" (ruta protegida /biblioteca).
 *
 * Lista todas las frases de verbs.json con la misma tarjeta que
 * "Sigue escuchando": play, frase, traducción, tiempo verbal y un botón
 * "Desglosar" que abre el desglose de esa frase.
 * Se llega desde "Biblioteca" (header, panel lateral y footer) y desde
 * "Ver todas" en el dashboard.
 */
export default function LibraryPage() {
    const audio = useSentenceAudio();

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6">
                <h1 className="text-3xl font-bold tracking-tight text-text sm:text-4xl">
                    Biblioteca
                </h1>
                <p className="mt-2 text-secondary">
                    {verbs.length === 1 ? '1 frase' : `${verbs.length} frases`} para escuchar y
                    desglosar.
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
