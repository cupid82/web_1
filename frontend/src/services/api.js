// Central place for talking to the backend API.
// Every network request the frontend makes should go through here,
// so the base URL and headers are configured in ONE place.

// Where the backend lives.
//
//  1. If VITE_API_URL is set in .env, always use that (explicit override).
//  2. Otherwise, use the relative path "/api" on the SAME origin the page
//     loaded from. The Vite dev server proxies "/api" to the backend on
//     port 5000 (see vite.config.js), so this works on your PC, on your
//     phone via LAN IP, and through a public tunnel URL — no hardcoded
//     host or port anywhere.
function resolveApiUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  return '/api';
}

const API_URL = resolveApiUrl();

export { API_URL };

// Sends the username to the backend so the server can store it.
export async function saveUsername(username) {
  const res = await fetch(`${API_URL}/users`, {
    method: 'POST',                                   // we're creating/sending data
    headers: { 'Content-Type': 'application/json' },  // tell the server we're sending JSON
    body: JSON.stringify({ username }),               // the data itself, as JSON text
  });

  // fetch does NOT throw on error status codes, so we check manually.
  if (!res.ok) {
    throw new Error('Server rejected the request');
  }

  return res.json(); // the server's reply, e.g. { message, username }
}
