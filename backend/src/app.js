import express from 'express';
import cors from 'cors';
import routes from './routes/index.js';

// This file BUILDS the Express app (middleware + routes) but does NOT start it.
// Keeping "build the app" and "start the app" separate makes testing easier later.
const app = express();

// --- Middleware: runs on every request before it reaches a route ---
app.use(cors({ origin: process.env.CLIENT_URL })); // allow the frontend to call this API
app.use(express.json()); // parse incoming JSON request bodies

// --- Routes: all API endpoints are mounted under /api ---
app.use('/api', routes);

export default app;
