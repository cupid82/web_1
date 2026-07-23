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
    // Forward "/api" requests to the backend so the frontend can use a
    // relative URL (see src/services/api.js). The browser only ever talks
    // to this server, which makes the site work through a public tunnel.
    proxy: {
      '/api': 'http://localhost:5000',
    },
    // Allow the site to be served through a Cloudflare quick tunnel.
    allowedHosts: ['.trycloudflare.com'],
  },
});
