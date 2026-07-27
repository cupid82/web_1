// Central place for talking to the backend API.

// Where the backend lives.
//
//  1. If VITE_API_URL is set in .env, always use that (explicit override).
//  2. Otherwise, use the relative path "/api" on the SAME origin the page
//     loaded from. The Vite dev server proxies "/api" to the backend on
//     port 5000 (see vite.config.js), so this works on your PC, on your
//     phone via LAN IP, and through a public tunnel URL — no hardcoded
//     host or port anywhere.
const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function saveUsername(username) {
  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ username }),
  });

  // fetch does NOT throw on error status codes, so we check manually.
  if (!res.ok) {
    throw new Error('Server rejected the request');
  }

  return res.json();
}
