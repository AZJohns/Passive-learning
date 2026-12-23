import { Link } from 'react-router';
import PhraseCard from '../phrases/PhraseCard';
import { PATHS } from '../../routes/paths';

/**
 * Sección "Sigue escuchando": tarjetas con otras frases para escuchar.
 *
 * Cada tarjeta tiene su botón de play (comparte reproductor con la frase
 * del día) y la frase enlaza a su desglose. "Ver todas" lleva a la
 * Biblioteca, que usa la misma tarjeta (components/phrases/PhraseCard).
 */
export default function ContinueListening({ lessons, audio }) {
    if (lessons.length === 0) return null;

    return (
        <section aria-labelledby="continue-listening-title" className="mt-12">
            <div className="mb-5 flex items-end justify-between gap-4">
                <h2
                    id="continue-listening-title"
                    className="text-2xl font-bold tracking-tight text-text"
                >
                    Sigue escuchando
                </h2>
                <Link
                    to={PATHS.LIBRARY}
                    className="text-sm font-medium text-primary underline underline-offset-4 hover:text-primary-hover"
                >
                    Ver todas
                </Link>
            </div>

            <ul className="grid gap-5 md:grid-cols-2">
                {lessons.map((lesson) => (
                    <PhraseCard key={lesson.id} lesson={lesson} audio={audio} />
                ))}
            </ul>
        </section>
    );
}
