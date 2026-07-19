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

## Status

🟡 **Scaffold only.** No features built yet. Structure is ready for development.
