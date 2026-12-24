/**
 * Pruebas del enrutado: rutas libres, solo invitados y protegidas.
 *
 * No hablamos con Supabase: sustituimos AuthContext por un doble de prueba
 * cuyo estado (user, loading) controla cada test. Así comprobamos solo la
 * lógica de rutas, sin red ni variables de entorno.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';

// Estado de autenticación falso, compartido con el mock de abajo.
// vi.hoisted lo crea antes de que vi.mock se ejecute.
const auth = vi.hoisted(() => ({
    user: null,
    loading: false,
    login: null,
    register: null,
    logout: null,
}));

vi.mock('../src/context/AuthContext', () => ({
    useAuth: () => auth,
    AuthProvider: ({ children }) => children,
}));

// Las páginas de lección cargan audio y datos que no interesan aquí;
// las sustituimos por marcadores simples.
vi.mock('../src/components/LessonCard', () => ({
    default: () => <h1>Página Lesson protegida</h1>,
}));
vi.mock('../src/pages/HomePublic', () => ({
    default: () => <h1>Home pública</h1>,
}));

import App from '../src/App';
import verbs from '../src/data/verbs.json';
import { getDailyLesson } from '../src/utils/getDailyLesson';
import { personForSubject } from '../src/utils/persons';

// Título de la página de desglose: la frase en inglés.
const breakdownTitle = () => screen.getByRole('heading', { level: 1 }).textContent.replace(/\s+/g, ' ');
const normalized = (sentence) => sentence.replace(/\s+/g, ' ');
const byId = (id) => verbs.find((item) => item.id === id);
import Header from '../src/layouts/Header';

// Muestra la URL actual para poder comprobar las redirecciones.
function LocationDisplay() {
    const location = useLocation();
    return (
        <>
            <div data-testid="location">{location.pathname}</div>
            <div data-testid="search">{location.search}</div>
        </>
    );
}

function renderAt(path) {
    return render(
        <MemoryRouter initialEntries={[path]}>
            <App />
            <LocationDisplay />
        </MemoryRouter>,
    );
}

const currentPath = () => screen.getByTestId('location').textContent;
const currentSearch = () => screen.getByTestId('search').textContent;

// Panel lateral (solo existe en las páginas con sesión).
const sidePanel = () =>
    within(screen.getByRole('complementary', { name: 'Menú principal' }));

const fakeUser = {
    id: 'user-1',
    email: 'test@example.com',
    user_metadata: { name: 'tester', level: 'B1' },
};

beforeEach(() => {
    auth.user = null;
    auth.loading = false;
    auth.login = vi.fn();
    auth.register = vi.fn();
    auth.logout = vi.fn();
    localStorage.clear();
});

describe('Rutas libres', () => {
    it('/ se ve sin sesión', () => {
        renderAt('/');
        expect(screen.getByText('Home pública')).toBeInTheDocument();
    });

    it('/ se ve también con sesión', () => {
        auth.user = fakeUser;
        renderAt('/');
        expect(screen.getByText('Home pública')).toBeInTheDocument();
    });

    it('una URL desconocida muestra la página 404', () => {
        renderAt('/no-existe');
        expect(screen.getByText('Página no encontrada')).toBeInTheDocument();
    });
});

describe('Rutas solo para invitados', () => {
    it.each(['/login', '/register'])('%s se ve sin sesión', (path) => {
        renderAt(path);
        expect(currentPath()).toBe(path);
        expect(screen.getByRole('heading', { level: 1 })).toBeInTheDocument();
    });

    it.each(['/login', '/register'])(
        '%s redirige a /dashboard si ya hay sesión',
        (path) => {
            auth.user = fakeUser;
            renderAt(path);
            expect(currentPath()).toBe('/dashboard');
        },
    );
});

describe('Rutas protegidas', () => {
    it.each(['/dashboard', '/home', '/lesson', '/desglose', '/configuracion'])(
        '%s redirige a /login sin sesión',
        (path) => {
            renderAt(path);
            expect(currentPath()).toBe('/login');
            expect(screen.getByText('Iniciar sesión')).toBeInTheDocument();
        },
    );

    it('muestra un spinner mientras se comprueba la sesión', () => {
        auth.loading = true;
        renderAt('/dashboard');
        expect(
            screen.getByRole('status', { name: 'Comprobando sesión' }),
        ).toBeInTheDocument();
        // No redirige mientras carga.
        expect(currentPath()).toBe('/dashboard');
    });

    it('/dashboard muestra el saludo, la frase del día y "Sigue escuchando"', () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        expect(screen.getByText(/, tester$/)).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Frase del día' })).toBeInTheDocument();
        expect(screen.getByRole('heading', { name: 'Sigue escuchando' })).toBeInTheDocument();
        expect(
            screen.getByText(getDailyLesson(verbs).sentenceTranslation),
        ).toBeInTheDocument();
    });

    it('/home redirige a /dashboard con sesión', () => {
        auth.user = fakeUser;
        renderAt('/home');
        expect(currentPath()).toBe('/dashboard');
    });

    it('/lesson se ve con sesión', () => {
        auth.user = fakeUser;
        renderAt('/lesson');
        expect(screen.getByText('Página Lesson protegida')).toBeInTheDocument();
    });
});

describe('Flujo de login y logout', () => {
    async function fillLoginAndSubmit() {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText('Email'), 'test@example.com');
        await user.type(screen.getByLabelText('Contraseña'), 'secreta123');
        await user.click(screen.getByRole('button', { name: 'Entrar' }));
    }

    it('tras el login lleva a /dashboard', async () => {
        auth.login.mockResolvedValue(fakeUser);
        renderAt('/login');

        await fillLoginAndSubmit();

        expect(auth.login).toHaveBeenCalledWith('test@example.com', 'secreta123');
        expect(currentPath()).toBe('/dashboard');
    });

    it('tras el login vuelve a la ruta protegida que se intentaba abrir', async () => {
        auth.login.mockResolvedValue(fakeUser);
        renderAt('/lesson'); // sin sesión: redirige a /login guardando "from"
        expect(currentPath()).toBe('/login');

        await fillLoginAndSubmit();

        expect(currentPath()).toBe('/lesson');
    });

    it('muestra el error de Supabase si las credenciales fallan', async () => {
        auth.login.mockRejectedValue(new Error('Invalid login credentials'));
        renderAt('/login');

        await fillLoginAndSubmit();

        expect(screen.getByRole('alert')).toHaveTextContent(
            'Invalid login credentials',
        );
        expect(currentPath()).toBe('/login');
    });

    it('cerrar sesión desde /dashboard lleva a la home pública', async () => {
        auth.user = fakeUser;
        auth.logout.mockResolvedValue(undefined);
        renderAt('/dashboard');

        // El botón de cerrar sesión está dentro del menú lateral.
        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Abrir menú' }));
        await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }));

        expect(auth.logout).toHaveBeenCalled();
        expect(currentPath()).toBe('/');
    });
});

describe('Menú lateral de /dashboard', () => {
    beforeEach(() => {
        auth.user = fakeUser;
    });

    it('el botón hamburguesa abre el panel con las secciones', async () => {
        renderAt('/dashboard');
        const menuButton = screen.getByRole('button', { name: 'Abrir menú' });
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');

        await userEvent.setup().click(menuButton);

        expect(menuButton).toHaveAttribute('aria-expanded', 'true');
        const panel = sidePanel();
        expect(panel.getByRole('link', { name: 'Lección de hoy' })).toHaveAttribute('href', '/dashboard');
        // "Desglosar frase" es acceso rápido; "Perfil" ya no está en el panel.
        expect(panel.getByRole('link', { name: 'Desglosar frase' })).toHaveAttribute('href', '/desglose');
        expect(panel.getByRole('link', { name: 'Configuración' })).toHaveAttribute('href', '/configuracion');
        expect(panel.queryByText('Perfil')).toBeNull();
    });

    it('Escape y el botón de cerrar ocultan el panel', async () => {
        renderAt('/dashboard');
        const user = userEvent.setup();
        const menuButton = screen.getByRole('button', { name: 'Abrir menú' });

        await user.click(menuButton);
        await user.keyboard('{Escape}');
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');

        await user.click(menuButton);
        await user.click(screen.getByRole('button', { name: 'Cerrar menú' }));
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });

    it('"Lección de hoy" lleva a /dashboard y cierra el panel', async () => {
        renderAt('/dashboard');
        const user = userEvent.setup();
        const menuButton = screen.getByRole('button', { name: 'Abrir menú' });

        await user.click(menuButton);
        await user.click(sidePanel().getByRole('link', { name: 'Lección de hoy' }));

        expect(currentPath()).toBe('/dashboard');
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
    });
});

describe('Dashboard: frase del día', () => {
    beforeEach(() => {
        auth.user = fakeUser;
    });

    it('"Desglosar la frase" abre la página secundaria con esa frase', async () => {
        const today = getDailyLesson(verbs);
        renderAt('/dashboard');

        await userEvent.setup().click(screen.getByRole('link', { name: 'Desglosar la frase' }));

        expect(currentPath()).toBe('/desglose');
        expect(currentSearch()).toBe(`?frase=${today.id}`);
        expect(breakdownTitle()).toBe(normalized(today.sentence));
    });

    it('"Desglosar frase" del panel abre la frase del día', async () => {
        renderAt('/dashboard');
        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Abrir menú' }));
        await user.click(sidePanel().getByRole('link', { name: 'Desglosar frase' }));

        expect(currentPath()).toBe('/desglose');
        expect(breakdownTitle()).toBe(normalized(getDailyLesson(verbs).sentence));
    });

    it('/desglose con un id inexistente muestra la frase del día', () => {
        renderAt('/desglose?frase=99999');
        expect(breakdownTitle()).toBe(normalized(getDailyLesson(verbs).sentence));
    });

    it('"Frase aleatoria" cambia la frase y el desglose la sigue', async () => {
        const today = getDailyLesson(verbs);
        renderAt('/dashboard');
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: 'Frase aleatoria' }));

        const link = screen.getByRole('link', { name: 'Desglosar la frase' });
        const newId = Number(new URL(link.href, 'http://x').searchParams.get('frase'));
        expect(newId).not.toBe(today.id);
        // Se busca dentro de la tarjeta: la frase también puede estar en "Sigue escuchando".
        const phraseCard = () => within(screen.getByRole('region', { name: 'Frase del día' }));
        expect(phraseCard().getByText(byId(newId).sentenceTranslation)).toBeInTheDocument();

        // Por el botón...
        await user.click(link);
        expect(breakdownTitle()).toBe(normalized(byId(newId).sentence));

        // ...y por el acceso rápido del panel (sin id en la URL).
        cleanup();
        renderAt('/desglose');
        expect(breakdownTitle()).toBe(normalized(byId(newId).sentence));

        // Al volver al dashboard sigue la frase elegida.
        cleanup();
        renderAt('/dashboard');
        expect(phraseCard().getByText(byId(newId).sentenceTranslation)).toBeInTheDocument();
    });

    it('"Sigue escuchando" muestra 4 frases distintas de la del día', () => {
        const today = getDailyLesson(verbs);
        renderAt('/dashboard');
        const section = screen
            .getByRole('heading', { name: 'Sigue escuchando' })
            .closest('section');
        const items = within(section).getAllByRole('listitem');
        expect(items).toHaveLength(4);
        for (const item of items) {
            expect(item).not.toHaveTextContent(today.sentence);
        }
    });

    it('"Guardar en favoritas" se marca y se recuerda en este navegador', async () => {
        const today = getDailyLesson(verbs);
        renderAt('/dashboard');

        await userEvent.setup().click(
            screen.getByRole('button', { name: 'Guardar en favoritas' }),
        );

        expect(screen.getByRole('button', { name: 'En favoritas' })).toHaveAttribute(
            'aria-pressed',
            'true',
        );
        expect(JSON.parse(localStorage.getItem('passive-learning:favorites'))).toEqual([
            today.id,
        ]);
    });

    it('el play reproduce la frase y la velocidad cambia a 0.75×', async () => {
        const created = [];
        vi.stubGlobal(
            'Audio',
            class {
                constructor(src) {
                    this.src = src;
                    this.playbackRate = 1;
                    created.push(this);
                }
                play() {
                    return Promise.resolve();
                }
                pause() {}
            },
        );
        const today = getDailyLesson(verbs);
        renderAt('/dashboard');
        const user = userEvent.setup();

        await user.click(screen.getByRole('button', { name: '0.75×' }));
        await user.click(screen.getByRole('button', { name: 'Escuchar la frase del día' }));

        expect(created[0].src).toBe(`/audio/sentence_${today.id}.mp3`);
        expect(created[0].playbackRate).toBe(0.75);
        expect(
            screen.getByRole('button', { name: 'Pausar la frase del día' }),
        ).toBeInTheDocument();
        vi.unstubAllGlobals();
    });

    it('pulsar 0.75× otra vez vuelve a velocidad normal (en móvil solo se ve 0.75×)', async () => {
        renderAt('/dashboard');
        const user = userEvent.setup();
        const slow = screen.getByRole('button', { name: '0.75×' });

        await user.click(slow);
        expect(slow).toHaveAttribute('aria-pressed', 'true');

        await user.click(slow);
        expect(slow).toHaveAttribute('aria-pressed', 'false');
        expect(screen.getByRole('button', { name: '1×' })).toHaveAttribute('aria-pressed', 'true');
    });
});

describe('Página de desglose', () => {
    beforeEach(() => {
        auth.user = fakeUser;
    });

    it('rellena todo desde los datos, sin huecos vacíos', () => {
        const lesson = byId(5); // He has finished his homework.
        renderAt('/desglose?frase=5');

        expect(screen.getAllByText(lesson.sentenceTranslation).length).toBeGreaterThan(0);
        expect(screen.getByText(lesson.tense, { selector: 'p' })).toBeInTheDocument();
        expect(screen.getByText(lesson.tenseTranslation)).toBeInTheDocument();
        expect(screen.getByText(lesson.rule)).toBeInTheDocument();
        expect(screen.getByText('Verbo regular.')).toBeInTheDocument();
        // Sin la fonética de la frase completa (John no quiere verla).
        expect(screen.queryByText('/hiː hæz ˈfɪnɪʃt hɪz ˈhəʊmwɜːk/')).toBeNull();
        // Ninguna fonética a la vista.
        expect(screen.queryByText(/^\/.*\/$/)).toBeNull();
        // Formas del verbo (verbForms.json) y estructura del tiempo (grammar.json).
        expect(screen.getByText('finished')).toBeInTheDocument();
        expect(screen.getByText('finishing')).toBeInTheDocument();
        expect(screen.getByRole('list', { name: 'Estructura' })).toHaveTextContent('have / has');
        // Traducciones y consejos de la frase.
        // Literal: palabras separadas por "·" (en los datos va sin separadores).
        expect(screen.getByText(lesson.literalTranslation)).toBeInTheDocument();
        expect(screen.getByTestId('literal-words').textContent).toBe(
            lesson.literalTranslation.split(' ').join(' ·'),
        );
        expect(screen.getByText(lesson.alternativeTranslation)).toBeInTheDocument();
        for (const tip of lesson.tips) {
            expect(screen.getByText(tip)).toBeInTheDocument();
        }
        expect(screen.queryAllByText('Pendiente')).toHaveLength(0);
        // Sin botón de grabarse.
        expect(screen.queryByText(/Repetir y grabarme/)).toBeNull();
    });

    it('la conjugación se calcula para todas las personas', () => {
        renderAt('/desglose?frase=5');
        const row = (name) => screen.getByRole('rowheader', { name }).closest('tr');
        expect(row('He / She / It')).toHaveTextContent('has finished');
        expect(row('I')).toHaveTextContent('have finished');
        expect(row('They')).toHaveTextContent('have finished');
    });

    it('un dato que falta en la frase se muestra como hueco', () => {
        // Frase de prueba sin los campos del desglose.
        const { literalTranslation, ...rest } = byId(5);
        expect(literalTranslation).toBeTruthy();
        verbs.push({ ...rest, id: 777 });
        try {
            renderAt('/desglose?frase=777');
            expect(screen.getAllByText('Pendiente')).toHaveLength(1);
        } finally {
            verbs.pop();
        }
    });

    it.each([
        ['I', 'I'],
        ['She', 'He / She / It'],
        ['My brother', 'He / She / It'],
        ['John', 'He / She / It'],
        ['The students', 'They'],
        ['We', 'We'],
    ])('el sujeto "%s" va en la fila "%s"', (subject, person) => {
        expect(personForSubject(subject)).toBe(person);
    });

    it('al tocar una parte de la frase se ve su detalle', async () => {
        renderAt('/desglose?frase=5');
        const detail = () =>
            within(screen.getByRole('region', { name: 'Detalle de la parte elegida' }));
        // Por defecto, el verbo con su significado, fonética y regla.
        expect(detail().getByText('Verbo · Present Perfect')).toBeInTheDocument();
        expect(detail().getByText(/ha terminado/)).toBeInTheDocument();
        // Sin fonética, y con la aclaración de qué verbo es en una caja aparte.
        expect(detail().queryByText('/hæz ˈfɪnɪʃt/')).toBeNull();
        expect(
            detail().getByText(
                '«has finished» es el verbo «to finish» conjugado en Present Perfect con He / She / It. Es el mismo verbo, solo cambia su forma.',
            ),
        ).toBeInTheDocument();

        const user = userEvent.setup();
        await user.click(screen.getByRole('button', { name: 'Sujeto: He' }));
        expect(detail().getByText('Sujeto')).toBeInTheDocument();
        expect(detail().getByText(/Él/)).toBeInTheDocument();
        expect(detail().getByText(/Tercera persona del singular/)).toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'Complemento: his homework' }));
        expect(detail().getByText(/sus deberes/)).toBeInTheDocument();
        expect(detail().getByText(byId(5).complementNote)).toBeInTheDocument();
    });

    it('"Escuchar esta parte" lee la parte con la voz del navegador', async () => {
        const spoken = [];
        vi.stubGlobal('speechSynthesis', {
            speak: (utterance) => spoken.push(utterance.text),
            cancel: () => {},
        });
        vi.stubGlobal(
            'SpeechSynthesisUtterance',
            class {
                constructor(text) {
                    this.text = text;
                }
            },
        );
        renderAt('/desglose?frase=5');

        await userEvent.setup().click(screen.getByRole('button', { name: 'Escuchar esta parte' }));

        expect(spoken).toEqual(['has finished']);
        vi.unstubAllGlobals();
    });

    it('"Siguiente frase" avanza y el dashboard muestra la misma frase', async () => {
        renderAt('/desglose?frase=5');

        await userEvent.setup().click(screen.getByRole('button', { name: 'Siguiente frase' }));

        expect(currentSearch()).toBe('?frase=6');
        expect(breakdownTitle()).toBe(normalized(byId(6).sentence));

        cleanup();
        renderAt('/dashboard');
        expect(
            within(screen.getByRole('region', { name: 'Frase del día' })).getByText(
                byId(6).sentenceTranslation,
            ),
        ).toBeInTheDocument();
    });

    it('"Frase anterior" en la primera frase da la vuelta a la última', async () => {
        renderAt(`/desglose?frase=${verbs[0].id}`);
        await userEvent.setup().click(screen.getByRole('button', { name: 'Frase anterior' }));
        expect(currentSearch()).toBe(`?frase=${verbs.at(-1).id}`);
    });
});

describe('Navegación del Header', () => {
    function renderHeader({ loggedIn = true } = {}) {
        auth.user = loggedIn ? fakeUser : null;
        return render(
            <MemoryRouter initialEntries={['/dashboard']}>
                <Header />
            </MemoryRouter>,
        );
    }

    it('"Hoy" lleva a la lección de hoy (/dashboard)', () => {
        renderHeader();
        expect(screen.getByRole('link', { name: 'Hoy' })).toHaveAttribute(
            'href',
            '/dashboard',
        );
    });

    it('con sesión, el logo lleva a /dashboard', () => {
        renderHeader();
        expect(
            screen.getByRole('link', { name: 'Passive Learning, ir al inicio' }),
        ).toHaveAttribute('href', '/dashboard');
    });

    it('sin sesión, el logo lleva a la home pública', () => {
        renderHeader({ loggedIn: false });
        expect(
            screen.getByRole('link', { name: 'Passive Learning, ir al inicio' }),
        ).toHaveAttribute('href', '/');
    });

    it('al pulsar el logo en /dashboard se sigue en /dashboard', async () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        const header = within(screen.getByRole('banner'));
        await userEvent.setup().click(
            header.getByRole('link', { name: 'Passive Learning, ir al inicio' }),
        );
        expect(currentPath()).toBe('/dashboard');
    });

    it('con sesión, el avatar muestra la inicial y lleva a la configuración', async () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        const avatar = within(screen.getByRole('banner')).getByRole('link', {
            name: 'Configuración del perfil de tester',
        });
        expect(avatar).toHaveTextContent(/^T$/);

        await userEvent.setup().click(avatar);

        // /configuracion abre la lista de ajustes.
        expect(currentPath()).toBe('/configuracion');
        expect(screen.getByRole('heading', { level: 1, name: 'Configuración' })).toBeInTheDocument();
        expect(screen.getByRole('list', { name: 'Ajustes' })).toBeInTheDocument();
    });

    it('sin nombre registrado, el avatar usa la inicial del email', () => {
        auth.user = { id: 'u2', email: 'zoe@example.com', user_metadata: {} };
        render(
            <MemoryRouter>
                <Header />
            </MemoryRouter>,
        );
        expect(
            screen.getByRole('link', { name: 'Configuración del perfil de zoe' }),
        ).toHaveTextContent(/^Z$/);
    });

    it('sin sesión no hay avatar', () => {
        renderHeader({ loggedIn: false });
        expect(screen.queryByRole('link', { name: /Configuración del perfil/ })).toBeNull();
    });

    it('"Biblioteca" lleva a /biblioteca y "Progreso" no aparece', () => {
        renderHeader();
        expect(screen.getByRole('link', { name: 'Biblioteca' })).toHaveAttribute(
            'href',
            '/biblioteca',
        );
        expect(screen.queryByText('Progreso')).toBeNull();
    });
});

describe('Footer y páginas legales', () => {
    it('la hamburguesa queda fuera del contenedor del logo, pegada al margen', () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        const button = screen.getByRole('button', { name: 'Abrir menú' });
        const header = within(screen.getByRole('banner'));
        const logo = header.getByRole('link', { name: 'Passive Learning, ir al inicio' });
        expect(button).toHaveClass('absolute', 'left-2');
        // El botón no está dentro del contenedor centrado del logo.
        expect(logo.parentElement).not.toContainElement(button);
    });

    it('/dashboard tiene footer con logo, secciones y derechos reservados', () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        const footer = screen.getByRole('contentinfo');
        expect(footer).toHaveTextContent('Todos los derechos reservados');
        for (const section of ['Aprender', 'Cuenta', 'Legal']) {
            expect(screen.getByRole('navigation', { name: section })).toBeInTheDocument();
        }
    });

    it.each([
        ['Términos y condiciones', '/legal/terminos'],
        ['Política de privacidad', '/legal/privacidad'],
        ['Política de cookies', '/legal/cookies'],
        ['Aviso legal', '/legal/aviso-legal'],
    ])('el footer enlaza "%s" y la página se abre sin sesión', async (title, path) => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        const legalNav = screen.getByRole('navigation', { name: 'Legal' });
        const link = within(legalNav).getByRole('link', { name: title });
        expect(link).toHaveAttribute('href', path);

        // Las páginas legales son libres: se ven también sin sesión.
        cleanup();
        auth.user = null;
        renderAt(path);
        expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument();
    });

    it('una página legal inexistente muestra 404', () => {
        renderAt('/legal/no-existe');
        expect(screen.getByText('Página no encontrada')).toBeInTheDocument();
    });
});

describe('Registro', () => {
    async function fillRegisterAndSubmit({ level = 'B2' } = {}) {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText('Nombre'), 'Tester');
        await user.type(screen.getByLabelText('Email'), 'Test@Example.com');
        if (level) {
            await user.selectOptions(screen.getByLabelText('Nivel de inglés'), level);
        }
        await user.type(screen.getByLabelText('Contraseña'), 'secreta123');
        await user.type(screen.getByLabelText('Confirmar contraseña'), 'secreta123');
        await user.click(screen.getByRole('button', { name: 'Crear cuenta' }));
    }

    it('con sesión inmediata lleva a /dashboard', async () => {
        auth.register.mockResolvedValue({ user: fakeUser, session: {} });
        renderAt('/register');

        await fillRegisterAndSubmit();

        expect(auth.register).toHaveBeenCalledWith({
            name: 'Tester',
            email: 'test@example.com',
            password: 'secreta123',
            level: 'B2',
        });
        expect(currentPath()).toBe('/dashboard');
    });

    it('el desplegable ofrece todos los niveles, de A1 a C2', () => {
        renderAt('/register');
        const options = within(screen.getByLabelText('Nivel de inglés'))
            .getAllByRole('option')
            .map((option) => option.value)
            .filter(Boolean);
        expect(options).toEqual(['A1', 'A2', 'B1', 'B2', 'C1', 'C2']);
    });

    it('sin elegir nivel no se envía y lo avisa', async () => {
        renderAt('/register');

        await fillRegisterAndSubmit({ level: null });

        expect(auth.register).not.toHaveBeenCalled();
        expect(screen.getByRole('alert')).toHaveTextContent('Elige tu nivel de inglés.');
    });

    it('si Supabase pide confirmar el email, se queda y lo avisa', async () => {
        auth.register.mockResolvedValue({ user: fakeUser, session: null });
        renderAt('/register');

        await fillRegisterAndSubmit();

        expect(screen.getByRole('status')).toHaveTextContent('Revisa tu correo');
        expect(currentPath()).toBe('/register');
    });
});
