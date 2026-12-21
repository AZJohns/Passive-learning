import { Link, useSearchParams } from 'react-router';
import { ArrowLeft } from 'lucide-react';
import AppLayout from '../layouts/AppLayout';
import TodayLesson from '../components/lesson/TodayLesson';
import { PATHS } from '../routes/paths';
import { getDailyLesson } from '../utils/getDailyLesson';
import verbs from '../data/verbs.json';

/**
 * Página secundaria "Desglosar frase" (ruta protegida /desglose).
 *
 * CAMBIO: es lo que antes mostraba el dashboard (la lección con verbo,
 * tiempo, regla, audio y "Otra frase").
 *
 * - /desglose?frase=12  → desglose de la frase con id 12.
 * - /desglose           → desglose de la frase del día (acceso rápido del
 *                         panel lateral). Un id que no existe también cae aquí.
 */
export default function BreakdownPage() {
    const [searchParams] = useSearchParams();
    const requestedId = Number(searchParams.get('frase'));
    const lesson =
        verbs.find((item) => item.id === requestedId) ?? getDailyLesson(verbs);

    return (
        <AppLayout>
            <div className="mx-auto w-full max-w-3xl px-4 pt-6">
                <Link
                    to={PATHS.DASHBOARD}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-secondary hover:text-primary"
                >
                    <ArrowLeft className="h-4 w-4" />
                    Volver al inicio
                </Link>
            </div>
            {/* key: al cambiar de frase se reinicia el estado de la tarjeta */}
            <TodayLesson key={lesson?.id} lesson={lesson} />
        </AppLayout>
    );
}
