/**
 * Configuración de la cuenta (/configuracion/:seccion), nivel de las frases
 * y recordatorios dentro de la página.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';

const auth = vi.hoisted(() => ({ user: null, loading: false }));
vi.mock('../src/context/AuthContext', () => ({
    useAuth: () => auth,
    AuthProvider: ({ children }) => children,
}));

import App from '../src/App';
import verbs from '../src/data/verbs.json';
import { getLessonsForLevel } from '../src/utils/lessonLevels';
import { getPendingReminders, markReminderSeen, getNotificationPrefs } from '../src/utils/reminders';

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

const countFor = (level) => verbs.filter((lesson) => lesson.level === level).length;

beforeEach(() => {
    auth.user = {
        id: 'u1',
        email: 'ana@example.com',
        user_metadata: { name: 'Ana', level: 'A1', notifications: { dailyPhrase: false, tips: false } },
    };
    auth.logout = vi.fn();
    auth.updateProfile = vi.fn(async (changes) => {
        auth.user = { ...auth.user, user_metadata: { ...auth.user.user_metadata, ...changes } };
        return auth.user;
    });
    auth.updateEmail = vi.fn(async () => auth.user);
    auth.changePassword = vi.fn(async () => auth.user);
    localStorage.clear();
});

describe('Frases según el nivel', () => {
    it('muestra las frases de su nivel y de los anteriores', () => {
        expect(getLessonsForLevel(verbs, 'A1')).toHaveLength(countFor('A1'));
        expect(getLessonsForLevel(verbs, 'A2')).toHaveLength(countFor('A1') + countFor('A2'));
        expect(getLessonsForLevel(verbs, 'C2')).toHaveLength(verbs.length);
        expect(getLessonsForLevel(verbs, 'A1').every((lesson) => lesson.level === 'A1')).toBe(true);
    });

    it('sin nivel guardado muestra todas', () => {
        expect(getLessonsForLevel(verbs, '')).toHaveLength(verbs.length);
        expect(getLessonsForLevel(verbs, 'Z9')).toHaveLength(verbs.length);
        expect(getLessonsForLevel(verbs, 'ALL')).toHaveLength(verbs.length);
    });

    it('la Biblioteca solo lista las frases de su nivel', () => {
        renderAt('/biblioteca');
        const items = within(screen.getByRole('list', { name: 'Frases' })).getAllByRole('listitem');
        expect(items).toHaveLength(countFor('A1'));
        expect(screen.getByText(/hasta tu nivel \(A1\)/)).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Cambiar nivel' })).toHaveAttribute(
            'href',
            '/configuracion/nivel',
        );
    });

    it('la frase del día del dashboard es de su nivel', () => {
        renderAt('/dashboard');
        const card = within(screen.getByRole('region', { name: 'Frase del día' }));
        const a1 = getLessonsForLevel(verbs, 'A1');
        expect(a1.some((lesson) => card.queryByText(lesson.sentenceTranslation))).toBe(true);
    });
});

describe('Configuración', () => {
    it('sin sesión redirige a /login', () => {
        auth.user = null;
        renderAt('/configuracion/nivel');
        expect(location()).toBe('/login');
    });

    it('una sección inexistente vuelve a la lista de ajustes', () => {
        renderAt('/configuracion/no-existe');
        expect(location()).toBe('/configuracion');
    });

    it('/configuracion lista los cinco ajustes con su valor actual', async () => {
        auth.user.user_metadata = { ...auth.user.user_metadata, name: 'Ana', level: 'A2' };
        renderAt('/configuracion');
        const list = within(screen.getByRole('list', { name: 'Ajustes' }));
        expect(list.getAllByRole('link')).toHaveLength(5);
        expect(list.getByRole('link', { name: /Perfil\s*Ana/ })).toBeInTheDocument();
        expect(list.getByRole('link', { name: /Nivel de inglés\s*A2 · / })).toBeInTheDocument();
        expect(list.getByRole('link', { name: new RegExp(`Correo electrónico\\s*${auth.user.email}`) })).toBeInTheDocument();
        expect(list.getByRole('link', { name: /Notificaciones/ })).toBeInTheDocument();

        await userEvent.setup().click(list.getByRole('link', { name: /Contraseña/ }));
        expect(location()).toBe('/configuracion/contrasena');
        expect(screen.getByRole('link', { name: 'Ajustes' })).toHaveAttribute('href', '/configuracion');
    });

    it('dentro de un ajuste, el menú lleva a las cinco secciones', async () => {
        renderAt('/configuracion/perfil');
        const nav = within(screen.getByRole('navigation', { name: 'Secciones de configuración' }));
        for (const label of ['Perfil', 'Nivel de inglés', 'Correo electrónico', 'Contraseña', 'Notificaciones']) {
            expect(nav.getByRole('link', { name: label })).toBeInTheDocument();
        }
        await userEvent.setup().click(nav.getByRole('link', { name: 'Contraseña' }));
        expect(location()).toBe('/configuracion/contrasena');
    });

    it('Perfil guarda el nombre', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/perfil');
        const input = screen.getByLabelText('Nombre');
        await user.clear(input);
        await user.type(input, 'Ana María');
        await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
        expect(auth.updateProfile).toHaveBeenCalledWith({ name: 'Ana María' });
        expect(await screen.findByText('Nombre guardado.')).toBeInTheDocument();
    });

    it('Nivel: marca el nivel del registro y guarda el nuevo', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/nivel');
        expect(screen.getByRole('radio', { name: /A1 · Principiante/ })).toBeChecked();
        expect(screen.getByRole('button', { name: 'Guardar nivel' })).toBeDisabled();

        await user.click(screen.getByRole('radio', { name: /A2 · Elemental/ }));
        await user.click(screen.getByRole('button', { name: 'Guardar nivel' }));

        expect(auth.updateProfile).toHaveBeenCalledWith({ level: 'A2' });
        expect(
            await screen.findByText(
                `Nivel guardado. Ahora verás ${countFor('A1') + countFor('A2')} frases hasta el nivel A2.`,
            ),
        ).toBeInTheDocument();
    });

    it('Nivel: "Todos los niveles" muestra todas las frases', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/nivel');
        await user.click(screen.getByRole('radio', { name: /Todos los niveles/ }));
        await user.click(screen.getByRole('button', { name: 'Guardar nivel' }));
        expect(auth.updateProfile).toHaveBeenCalledWith({ level: 'ALL' });
        expect(
            await screen.findByText(`Nivel guardado. Ahora verás ${verbs.length} frases de todos los niveles.`),
        ).toBeInTheDocument();
    });

    it('con "Todos los niveles" la Biblioteca lista todas las frases', () => {
        auth.user.user_metadata.level = 'ALL';
        renderAt('/biblioteca');
        const items = within(screen.getByRole('list', { name: 'Frases' })).getAllByRole('listitem');
        expect(items).toHaveLength(verbs.length);
        expect(screen.getByText(/de todos los niveles/)).toBeInTheDocument();
    });

    it('Correo: valida y pide el cambio a Supabase', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/correo');
        const panel = within(screen.getByRole('region', { name: 'Correo electrónico' }));
        expect(panel.getByText('ana@example.com')).toBeInTheDocument();

        const input = screen.getByLabelText('Nuevo correo');
        await user.type(input, 'no-es-correo');
        await user.click(screen.getByRole('button', { name: 'Cambiar correo' }));
        expect(screen.getByRole('alert')).toHaveTextContent('Escribe un correo electrónico válido.');
        expect(auth.updateEmail).not.toHaveBeenCalled();

        await user.clear(input);
        await user.type(input, 'Nueva@Example.com');
        await user.click(screen.getByRole('button', { name: 'Cambiar correo' }));
        expect(auth.updateEmail).toHaveBeenCalledWith('nueva@example.com');
        expect(await screen.findByText(/Te hemos enviado un enlace a nueva@example.com/)).toBeInTheDocument();
    });

    it('Contraseña: comprueba los campos antes de cambiarla', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/contrasena');
        const submit = screen.getByRole('button', { name: 'Cambiar contraseña' });

        await user.type(screen.getByLabelText('Contraseña actual'), 'actual123');
        await user.type(screen.getByLabelText('Nueva contraseña'), 'corta');
        await user.click(submit);
        expect(screen.getByRole('alert')).toHaveTextContent('al menos 8 caracteres');

        await user.clear(screen.getByLabelText('Nueva contraseña'));
        await user.type(screen.getByLabelText('Nueva contraseña'), 'nueva12345');
        await user.type(screen.getByLabelText('Repite la nueva contraseña'), 'otra12345');
        await user.click(submit);
        expect(screen.getByRole('alert')).toHaveTextContent('no coinciden');
        expect(auth.changePassword).not.toHaveBeenCalled();

        await user.clear(screen.getByLabelText('Repite la nueva contraseña'));
        await user.type(screen.getByLabelText('Repite la nueva contraseña'), 'nueva12345');
        await user.click(submit);
        expect(auth.changePassword).toHaveBeenCalledWith({
            currentPassword: 'actual123',
            newPassword: 'nueva12345',
        });
        expect(await screen.findByText('Contraseña cambiada.')).toBeInTheDocument();
    });

    it('Contraseña: muestra el error de Supabase', async () => {
        auth.changePassword = vi.fn(async () => {
            throw new Error('La contraseña actual no es correcta.');
        });
        const user = userEvent.setup();
        renderAt('/configuracion/contrasena');
        await user.type(screen.getByLabelText('Contraseña actual'), 'mala');
        await user.type(screen.getByLabelText('Nueva contraseña'), 'nueva12345');
        await user.type(screen.getByLabelText('Repite la nueva contraseña'), 'nueva12345');
        await user.click(screen.getByRole('button', { name: 'Cambiar contraseña' }));
        expect(await screen.findByRole('alert')).toHaveTextContent(
            'La contraseña actual no es correcta.',
        );
    });

    it('Notificaciones: guarda los interruptores', async () => {
        const user = userEvent.setup();
        renderAt('/configuracion/notificaciones');
        const daily = screen.getByRole('switch', { name: 'Frase nueva del día' });
        expect(daily).toHaveAttribute('aria-checked', 'false');
        await user.click(daily);
        expect(daily).toHaveAttribute('aria-checked', 'true');
        await user.click(screen.getByRole('button', { name: 'Guardar cambios' }));
        expect(auth.updateProfile).toHaveBeenCalledWith({
            notifications: { dailyPhrase: true, tips: false },
        });
    });
});

describe('Recordatorios en la página', () => {
    it('por defecto están activados los dos tipos', () => {
        expect(getNotificationPrefs({ user_metadata: {} })).toEqual({ dailyPhrase: true, tips: true });
    });

    it('cada aviso sale una vez al día', () => {
        const day = new Date(2026, 11, 23, 10);
        const prefs = { dailyPhrase: true, tips: true };
        const first = getPendingReminders(prefs, day);
        expect(first.map((item) => item.id)[0]).toBe('dailyPhrase');
        expect(first).toHaveLength(2);

        markReminderSeen('dailyPhrase', day);
        expect(getPendingReminders(prefs, day)).toHaveLength(1);

        // Al día siguiente vuelven.
        expect(getPendingReminders(prefs, new Date(2026, 11, 24, 10))).toHaveLength(2);
    });

    it('aparece en la página y se cierra', async () => {
        auth.user.user_metadata.notifications = { dailyPhrase: true, tips: false };
        renderAt('/biblioteca');
        const popup = screen.getByRole('status', { name: 'Recordatorio' });
        expect(popup).toHaveTextContent('Tienes una frase nueva');

        await userEvent.setup().click(within(popup).getByRole('button', { name: 'Cerrar recordatorio' }));
        expect(screen.queryByRole('status', { name: 'Recordatorio' })).toBeNull();
    });

    it('desactivados, no aparece ninguno', () => {
        renderAt('/biblioteca');
        expect(screen.queryByRole('status', { name: 'Recordatorio' })).toBeNull();
    });
});
