import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration.
// This tells Vite to use the React plugin and which port the dev server runs on.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
