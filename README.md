# SaaS Application

A modern full-stack SaaS starter built with **React + Vite** (frontend) and **Node.js + Express** (backend).

This repository is currently a clean scaffold — the folder structure and starter files are in place, but no features have been built yet.

## Project Structure

```
saas folder/
├── frontend/          # React + Vite single-page application (the UI)
├── backend/           # Node.js + Express REST API (the server)
├── .gitignore         # Files git should ignore across the whole repo
└── README.md          # You are here
```

The frontend and backend are kept in **separate folders**, each with its own
`package.json`. They are two independent apps that talk to each other over HTTP.

## Getting Started

### 1. Install backend dependencies
```bash
cd backend
npm install
```

### 2. Install frontend dependencies
```bash
cd ../frontend
npm install
```

### 3. Set up environment variables
Copy each `.env.example` to a real `.env` file and fill in your own values:
```bash
# in backend/
cp .env.example .env

# in frontend/
cp .env.example .env
```

### 4. Run the apps (in two separate terminals)
```bash
# Terminal 1 — backend
cd backend
npm run dev

# Terminal 2 — frontend
cd frontend
npm run dev
```

- Frontend runs at: http://localhost:5173
- Backend runs at:  http://localhost:5000

## Tech Stack

| Layer     | Technology            |
|-----------|-----------------------|
| Frontend  | React, Vite           |
| Backend   | Node.js, Express      |
| Language  | JavaScript            |

## Design experiences

Five immersive design pages (built in the omelette / DC design tool) ship with
the frontend and are reachable from the **✦ Designs** link in the app:

```
frontend/public/experiences/
├── support.js                        # the DC runtime the pages boot on
├── image-slot.js                     # <image-slot> custom element used by the pages
├── website-frontend.dc.html          # onboarding flow (design reference for this app)
├── scroll-experience.dc.html         # W.1 studio landing — v1
├── scroll-experience-v2.dc.html      # W.1 — v2 (glass prism, violet)
├── scroll-experience-v3.dc.html      # W.1 — v3 (starfield warp, latest)
└── stellar-scroll-standalone.html    # v3 exported as one self-contained file
```

These are **self-contained pages**: each carries its own runtime, so they are
served as static files (`/experiences/…`) rather than being re-implemented as
React components.

### App flow

```
Landing (scroll-experience-v3, hosted full-screen)
   └─ "Get started" ──▶ username prompt ──▶ save to backend ──▶ Welcome scroll
```

- **`src/pages/Landing.jsx`** hosts the v3 experience in an iframe as the site's
  front door. Its "Get started" CTA posts a message up to the app, which enters
  the username flow. Returning visitors (a username is already saved) skip the
  landing.
- **`src/pages/Gallery.jsx`** — a hub (reachable via the **✦ Designs** link)
  that opens any of the five experiences in a new tab.
- **Reset** clears the saved username and returns to the landing.

## Status

🟢 **Onboarding flow live.** Marketing landing → username → welcome, with the
five design experiences wired into the frontend.
