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
vi.mock('../src/components/lesson/TodayLesson', () => ({
    default: () => <h1>Lección de hoy (contenido)</h1>,
}));
vi.mock('../src/components/LessonCard', () => ({
    default: () => <h1>Página Lesson protegida</h1>,
}));
vi.mock('../src/pages/HomePublic', () => ({
    default: () => <h1>Home pública</h1>,
}));

import App from '../src/App';
import Header from '../src/layouts/Header';

// Muestra la URL actual para poder comprobar las redirecciones.
function LocationDisplay() {
    const location = useLocation();
    return <div data-testid="location">{location.pathname}</div>;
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

const fakeUser = {
    id: 'user-1',
    email: 'test@example.com',
    user_metadata: { name: 'Tester' },
};

beforeEach(() => {
    auth.user = null;
    auth.loading = false;
    auth.login = vi.fn();
    auth.register = vi.fn();
    auth.logout = vi.fn();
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
    it.each(['/dashboard', '/home', '/lesson'])(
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

    it('/dashboard muestra la lección de hoy con sesión', () => {
        auth.user = fakeUser;
        renderAt('/dashboard');
        expect(screen.getByText('Lección de hoy (contenido)')).toBeInTheDocument();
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
        const panel = within(screen.getByRole('complementary', { name: 'Menú principal' }));
        expect(panel.getByRole('link', { name: 'Lección de hoy' })).toBeInTheDocument();
        // Perfil y Configuración aún no existen: aparecen desactivados.
        expect(panel.getByText('Perfil').closest('[aria-disabled]')).toHaveAttribute(
            'aria-disabled',
            'true',
        );
        expect(
            panel.getByText('Configuración').closest('[aria-disabled]'),
        ).toHaveAttribute('aria-disabled', 'true');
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
        const panel = within(screen.getByRole('complementary', { name: 'Menú principal' }));
        await user.click(panel.getByRole('link', { name: 'Lección de hoy' }));

        expect(currentPath()).toBe('/dashboard');
        expect(menuButton).toHaveAttribute('aria-expanded', 'false');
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

    it('"Biblioteca" no tiene ruta y "Progreso" no aparece', () => {
        renderHeader();
        expect(screen.queryByRole('link', { name: 'Biblioteca' })).toBeNull();
        expect(screen.getByText('Biblioteca')).toHaveAttribute('aria-disabled', 'true');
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
    async function fillRegisterAndSubmit() {
        const user = userEvent.setup();
        await user.type(screen.getByLabelText('Nombre'), 'Tester');
        await user.type(screen.getByLabelText('Email'), 'Test@Example.com');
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
        });
        expect(currentPath()).toBe('/dashboard');
    });

    it('si Supabase pide confirmar el email, se queda y lo avisa', async () => {
        auth.register.mockResolvedValue({ user: fakeUser, session: null });
        renderAt('/register');

        await fillRegisterAndSubmit();

        expect(screen.getByRole('status')).toHaveTextContent('Revisa tu correo');
        expect(currentPath()).toBe('/register');
    });
});
