import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
  ],
  // Configuración de Vitest (npm test).
  test: {
    // jsdom simula el navegador (document, window) para renderizar React.
    environment: 'jsdom',
    // Añade matchers como toBeInTheDocument() y limpia el DOM entre tests.
    setupFiles: ['./tests/setup.js'],
    // Solo los tests .jsx: validateLessons.test.js usa node:test y se
    // sigue ejecutando con "npm run test:lessons".
    include: ['tests/**/*.test.jsx'],
  },
})
