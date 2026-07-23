import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';

// This file BUILDS the Express app (middleware + routes) but does NOT start it.
// Keeping "build the app" and "start the app" separate makes testing easier later.
const app = express();

// --- Middleware: runs on every request before it reaches a route ---
// CORS decides which website origins are allowed to call this API.
//   * CLIENT_URL (comma-separated) lists explicit allowed origins.
//   * We also allow any device on the local network (localhost / 127.x /
//     private LAN IPs) hitting the Vite dev port 5173 — that's what lets
//     your phone use the app over Wi-Fi without hardcoding its IP here.
//   * Requests with no Origin header (curl, health checks) are allowed.
const allowedOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const lanOrigin =
  /^https?:\/\/(localhost|127\.0\.0\.1|(?:10|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d+\.\d+):5173$/;

// The Cloudflare quick tunnel gets a random *.trycloudflare.com subdomain,
// so match the suffix instead of hardcoding it.
const tunnelOrigin = /^https:\/\/[a-z0-9-]+\.trycloudflare\.com$/;

app.use(
  cors({
    origin(origin, callback) {
      if (
        !origin ||
        allowedOrigins.includes(origin) ||
        lanOrigin.test(origin) ||
        tunnelOrigin.test(origin)
      ) {
        return callback(null, true);
      }
      return callback(new Error(`Origin not allowed by CORS: ${origin}`));
    },
  })
); // allow the frontend to call this API
app.use(express.json()); // parse incoming JSON request bodies

// --- Routes: all API endpoints are mounted under /api ---
app.use('/api', routes);

export default app;
