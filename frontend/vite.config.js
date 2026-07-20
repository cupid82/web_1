import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite configuration.
// This tells Vite to use the React plugin and which port the dev server runs on.
export default defineConfig({
  plugins: [react()],
  server: {
    // host: true makes the dev server listen on ALL network interfaces
    // (0.0.0.0), not just localhost — so other devices on the same Wi-Fi
    // (e.g. your phone) can reach it at http://<your-PC-IP>:5173.
    host: true,
    port: 5173,
    // Fail loudly if 5173 is taken instead of silently jumping to 5174
    // (a different port would break the backend's CORS origin check).
    strictPort: true,
  },
});
