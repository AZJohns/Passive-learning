// Matchers de DOM para expect: toBeInTheDocument, toHaveTextContent...
import '@testing-library/jest-dom/vitest';
import { afterEach } from 'vitest';
import { cleanup } from '@testing-library/react';

// Desmonta lo renderizado tras cada test para que no se mezclen.
afterEach(() => {
    cleanup();
});

// jsdom no implementa window.scrollTo (lo usa AppLayout al cambiar de página).
window.scrollTo = () => {};
