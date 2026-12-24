/**
 * Pruebas de la página "Verbos" y de la lista de verbos.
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
import { VERB_FORMS as VERB_LIST } from '../src/utils/verbForms';
import { buildVerbTable, filterVerbs } from '../src/utils/buildVerbTable';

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

const bodyRows = () => screen.getAllByRole('row').slice(1);

beforeEach(() => {
    auth.user = { id: 'u1', email: 'tester@example.com', user_metadata: { name: 'Tester' } };
    auth.logout = vi.fn();
    localStorage.clear();
});

describe('Lista de verbos', () => {
    it('tiene los 109 irregulares de la hoja, sin repetidos', () => {
        expect(VERB_LIST.filter((verb) => verb.irregular)).toHaveLength(109);
        const names = VERB_LIST.map((verb) => verb.verb.toLowerCase());
        expect(new Set(names).size).toBe(names.length);
    });

    it('incluye todos los verbos de verbs.json', () => {
        const table = buildVerbTable(VERB_LIST, verbs);
        const names = new Set(table.map((row) => row.verb.toLowerCase()));
        for (const lesson of verbs) {
            expect(names.has(lesson.baseVerb.toLowerCase())).toBe(true);
        }
    });

    it('lleva las formas corregidas de la hoja', () => {
        const find = (name) => VERB_LIST.find((verb) => verb.verb === name);
        expect(find('Learn').past).toBe('Learnt / Learned');
        expect(find('Shine').participle).toBe('Shone');
        expect(find('Spin').past).toBe('Spun');
        expect(find('Lie').translation).toBe('Tumbarse / Estar tumbado');
    });

    it('un verbo nuevo de verbs.json sin formas se añade con huecos', () => {
        const table = buildVerbTable(VERB_LIST, [
            ...verbs,
            { id: 999, baseVerb: 'jump', verbTranslation: 'saltar', irregular: false },
        ]);
        expect(table.find((row) => row.verb === 'Jump')).toMatchObject({
            past: null,
            participle: null,
            translation: 'Saltar',
            lessonId: 999,
        });
    });

    it('la búsqueda ignora mayúsculas y tildes', () => {
        const table = buildVerbTable(VERB_LIST, verbs);
        const found = filterVerbs(table, { query: 'sonar' }).map((row) => row.verb);
        expect(found).toContain('Dream'); // Soñar
        expect(found).toContain('Ring'); // Llamar / Sonar
    });
});

describe('Página /verbos', () => {
    it('sin sesión redirige a /login', () => {
        auth.user = null;
        renderAt('/verbos');
        expect(screen.getByTestId('location')).toHaveTextContent('/login');
    });

    it('el panel lateral tiene "Verbos" y lleva a la página', async () => {
        renderAt('/dashboard');
        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Abrir menú' }));
        const panel = within(screen.getByRole('complementary', { name: 'Menú principal' }));
        await user.click(panel.getByRole('link', { name: 'Verbos' }));

        expect(screen.getByTestId('location')).toHaveTextContent('/verbos');
        expect(screen.getByRole('heading', { level: 1, name: 'Verbos' })).toBeInTheDocument();
    });

    it('muestra la tabla con todos los verbos y sus columnas', () => {
        renderAt('/verbos');
        const total = buildVerbTable(VERB_LIST, verbs).length;
        expect(bodyRows()).toHaveLength(total);
        for (const name of ['Nº', 'Verbo', 'Pasado simple', 'Participio', 'Traducción']) {
            expect(screen.getByRole('columnheader', { name })).toBeInTheDocument();
        }
        const goRow = screen.getByRole('rowheader', { name: 'Go' }).closest('tr');
        expect(goRow).toHaveTextContent('Went');
        expect(goRow).toHaveTextContent('Gone');
        expect(goRow).toHaveTextContent('Ir');
    });

    it('filtra por regulares e irregulares', async () => {
        renderAt('/verbos');
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: 'Regulares' }));
        expect(bodyRows()).toHaveLength(VERB_LIST.filter((verb) => !verb.irregular).length);
        expect(screen.getByRole('rowheader', { name: /Work/ })).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Irregulares' }));
        expect(bodyRows()).toHaveLength(109);
    });

    it('busca y avisa cuando no hay resultados', async () => {
        renderAt('/verbos');
        const user = userEvent.setup();
        const search = screen.getByRole('searchbox', { name: 'Buscar verbo' });

        await user.type(search, 'swum');
        expect(bodyRows()).toHaveLength(1);
        expect(screen.getByRole('rowheader', { name: 'Swim' })).toBeInTheDocument();

        await user.clear(search);
        await user.type(search, 'zzz');
        expect(screen.getByText('No hay verbos que coincidan con la búsqueda.')).toBeInTheDocument();
    });

    it('"Ver frase" lleva al desglose de una frase con ese verbo', async () => {
        renderAt('/verbos');
        const lesson = verbs.find((item) => item.baseVerb === 'go');

        await userEvent.setup().click(screen.getByRole('link', { name: 'Ver frase con Go' }));

        expect(screen.getByTestId('location')).toHaveTextContent(`/desglose?frase=${lesson.id}`);
    });

    it('los verbos sin frase no tienen enlace', () => {
        renderAt('/verbos');
        expect(screen.queryByRole('link', { name: 'Ver frase con Forbid' })).toBeNull();
    });
});

describe('Página Verbos en móvil', () => {
    it('la lista abre la ficha del verbo con sus formas y frases', async () => {
        const user = userEvent.setup();
        renderAt('/verbos');
        const list = within(screen.getByRole('list', { name: 'Lista de verbos' }));
        await user.click(list.getByRole('button', { name: 'Ver ficha de Go' }));

        const sheet = within(screen.getByRole('dialog', { name: 'Go' }));
        expect(sheet.getByText('Went')).toBeInTheDocument();
        expect(sheet.getByText('Gone')).toBeInTheDocument();
        const goLessons = verbs.filter((l) => l.baseVerb.toLowerCase() === 'go');
        for (const lesson of goLessons) {
            expect(sheet.getByText(lesson.sentence)).toBeInTheDocument();
        }
        await user.click(sheet.getByRole('link', { name: 'Ver frase desglosada' }));
        expect(screen.getByTestId('location')).toHaveTextContent(`/desglose?frase=${goLessons[0].id}`);
    });

    it('un verbo sin frases no muestra frases ni "Ver frase desglosada"; se cierra con la X', async () => {
        const user = userEvent.setup();
        renderAt('/verbos');
        const list = within(screen.getByRole('list', { name: 'Lista de verbos' }));
        await user.click(list.getByRole('button', { name: 'Ver ficha de Swim' }));

        const sheet = within(screen.getByRole('dialog', { name: 'Swim' }));
        expect(sheet.queryByText('Frases con este verbo')).toBeNull();
        expect(sheet.queryByRole('link', { name: 'Ver frase desglosada' })).toBeNull();
        await user.click(sheet.getByRole('button', { name: 'Cerrar' }));
        expect(screen.queryByRole('dialog')).toBeNull();
    });
});
