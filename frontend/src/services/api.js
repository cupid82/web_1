// Central place for talking to the backend API.
// Every network request the frontend makes should go through here,
// so the base URL and headers are configured in ONE place.

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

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
