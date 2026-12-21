import { Link, useParams } from "react-router";
import Header from "../layouts/Header";
import Footer from "../layouts/Footer";
import NotFoundPage from "./NotFoundPage";
import { LEGAL_PAGES } from "../routes/paths";

/**
 * Página legal genérica (ruta libre /legal/:slug).
 *
 * PROVISIONAL: el texto legal está pendiente de redactar. Cuando lo tengas,
 * puedes añadir un campo "content" a cada entrada de LEGAL_PAGES (paths.js)
 * o crear un componente por página.
 */
export default function LegalPage() {
    const { slug } = useParams();
    const page = LEGAL_PAGES.find((item) => item.slug === slug);

    // /legal/lo-que-sea que no exista: 404.
    if (!page) {
        return <NotFoundPage />;
    }

    return (
        <div className="flex min-h-dvh flex-col bg-bg">
            <Header />

            <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-12">
                <h1 className="text-3xl font-bold tracking-tight text-text">
                    {page.title}
                </h1>
                <p className="mt-2 text-sm text-secondary">
                    Última actualización: pendiente
                </p>

                <div className="mt-8 rounded-xl border border-border-subtle bg-surface p-6 text-sm leading-6 text-secondary">
                    El contenido de esta página está pendiente de redactar.
                </div>

                {/* Enlaces entre páginas legales */}
                <nav aria-label="Otras páginas legales" className="mt-8 flex flex-wrap gap-4 text-sm">
                    {LEGAL_PAGES.filter((item) => item.slug !== slug).map((item) => (
                        <Link key={item.slug} to={item.path} className="text-primary hover:underline">
                            {item.title}
                        </Link>
                    ))}
                </nav>
            </main>

            <Footer />
        </div>
    );
}
