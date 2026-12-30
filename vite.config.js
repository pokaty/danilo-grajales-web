import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

/**
 * Configuración de Vite.
 *
 * ¿Por qué usamos @tailwindcss/vite?
 * En Tailwind CSS v4 ya no hace falta crear postcss.config.js ni tailwind.config.js:
 * este plugin conecta Tailwind directamente al motor de compilación de Vite, lo que
 * hace los cambios casi instantáneos y permite declarar nuestros colores y fuentes
 * directamente en src/index.css mediante la directiva @theme.
 */
export default defineConfig({
  plugins: [react(), tailwindcss()],
});
