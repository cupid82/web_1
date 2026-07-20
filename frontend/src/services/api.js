// Central place for talking to the backend API.
// Every network request the frontend makes should go through here,
// so the base URL and headers are configured in ONE place.

// Where the backend lives.
//
//  1. If VITE_API_URL is set in .env, always use that (explicit override).
//  2. Otherwise, derive it from whatever host is showing this page.
//     On your PC that's "localhost"; on your phone it's your PC's LAN IP
//     (e.g. 172.17.37.190). Using the SAME host the page loaded from means
//     the API calls follow you to whichever device is viewing the site —
//     no hardcoded IP to update when your network changes.
function resolveApiUrl() {
  if (import.meta.env.VITE_API_URL) return import.meta.env.VITE_API_URL;
  const host = window.location.hostname || 'localhost'; // e.g. localhost or 172.17.37.190
  return `http://${host}:5000/api`;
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
