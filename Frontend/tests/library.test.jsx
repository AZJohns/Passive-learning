/**
 * Página "Biblioteca" (/biblioteca): todas las frases con su botón de desglose.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';

const auth = vi.hoisted(() => ({ user: null, loading: false, logout: null }));
vi.mock('../src/context/AuthContext', () => ({
    useAuth: () => auth,
    AuthProvider: ({ children }) => children,
}));

import App from '../src/App';
import verbs from '../src/data/verbs.json';

function LocationDisplay() {
    const location = useLocation();
    return <div data-testid="location">{location.pathname + location.search}</div>;
}

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App />
            <LocationDisplay />
        </MemoryRouter>,
    );
}

const location = () => screen.getByTestId('location').textContent;
const phraseList = () => within(screen.getByRole('list', { name: 'Frases' }));

beforeEach(() => {
    auth.user = { id: 'u1', email: 'tester@example.com', user_metadata: { name: 'Tester' } };
    auth.logout = vi.fn();
    localStorage.clear();
});

describe('Biblioteca', () => {
    it('sin sesión redirige a /login', () => {
        auth.user = null;
        renderAt('/biblioteca');
        expect(location()).toBe('/login');
    });

    it('lista todas las frases de verbs.json', () => {
        renderAt('/biblioteca');
        expect(screen.getByRole('heading', { level: 1, name: 'Biblioteca' })).toBeInTheDocument();
        expect(
            screen.getByText(new RegExp(`^${verbs.length} frases para escuchar y desglosar`)),
        ).toBeInTheDocument();
        expect(phraseList().getAllByRole('listitem')).toHaveLength(verbs.length);
        for (const lesson of verbs) {
            expect(phraseList().getByText(lesson.sentence)).toBeInTheDocument();
        }
    });

    it('cada frase tiene play, traducción y tiempo verbal, como en "Sigue escuchando"', () => {
        renderAt('/biblioteca');
        const [lesson] = verbs;
        const card = within(phraseList().getByText(lesson.sentence).closest('li'));
        expect(card.getByRole('button', { name: `Escuchar: ${lesson.sentence}` })).toBeInTheDocument();
        expect(card.getByText(lesson.sentenceTranslation)).toBeInTheDocument();
        expect(card.getByText(lesson.tense)).toBeInTheDocument();
    });

    it('el botón "Desglosar" abre el desglose de esa frase', async () => {
        renderAt('/biblioteca');
        const lesson = verbs[4];
        const buttons = phraseList().getAllByRole('link', { name: /^Desglosar: / });
        expect(buttons).toHaveLength(verbs.length);

        await userEvent
            .setup()
            .click(phraseList().getByRole('link', { name: `Desglosar: ${lesson.sentence}` }));

        expect(location()).toBe(`/desglose?frase=${lesson.id}`);
    });

    it('"Ver todas" en el dashboard lleva a la Biblioteca', async () => {
        renderAt('/dashboard');
        await userEvent.setup().click(screen.getByRole('link', { name: 'Ver todas' }));
        expect(location()).toBe('/biblioteca');
    });

    it('"Sigue escuchando" no muestra el botón "Desglosar"', () => {
        renderAt('/dashboard');
        expect(screen.queryAllByRole('link', { name: /^Desglosar: / })).toHaveLength(0);
    });

    it('el panel lateral y el footer enlazan a la Biblioteca', async () => {
        renderAt('/dashboard');
        await userEvent.setup().click(screen.getByRole('button', { name: 'Abrir menú' }));
        const links = screen.getAllByRole('link', { name: 'Biblioteca' });
        // Header, panel lateral y footer.
        expect(links.length).toBeGreaterThanOrEqual(3);
        for (const link of links) {
            expect(link).toHaveAttribute('href', '/biblioteca');
        }
    });

    it('busca por frase o por traducción, sin importar tildes', async () => {
        const user = userEvent.setup();
        renderAt('/biblioteca');
        const search = screen.getByRole('searchbox', { name: 'Buscar frase' });

        await user.type(search, 'brothers');
        expect(phraseList().getAllByRole('listitem')).toHaveLength(
            verbs.filter((l) => l.sentence.toLowerCase().includes('brothers')).length,
        );

        await user.clear(search);
        await user.type(search, 'dias');
        const expected = verbs.filter((l) =>
            l.sentenceTranslation.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().includes('dias'),
        );
        expect(expected.length).toBeGreaterThan(0);
        expect(phraseList().getAllByRole('listitem')).toHaveLength(expected.length);

        await user.clear(search);
        await user.type(search, 'zzzz');
        expect(screen.getByText('No hay frases que coincidan con la búsqueda.')).toBeInTheDocument();
    });

    it('filtra por nivel entre los niveles que puede ver', async () => {
        const user = userEvent.setup();
        renderAt('/biblioteca');
        const group = within(screen.getByRole('group', { name: 'Nivel' }));
        expect(group.getAllByRole('button').map((b) => b.textContent)).toEqual(['Todos', 'A1', 'A2']);

        await user.click(group.getByRole('button', { name: 'A2' }));
        expect(phraseList().getAllByRole('listitem')).toHaveLength(
            verbs.filter((l) => l.level === 'A2').length,
        );
    });

    it('con nivel A1 no hay filtro de nivel (solo tiene un nivel)', () => {
        auth.user.user_metadata = { name: 'Tester', level: 'A1' };
        renderAt('/biblioteca');
        expect(screen.queryByRole('group', { name: 'Nivel' })).toBeNull();
    });
});
