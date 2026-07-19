// A controller holds the actual logic that runs when a route is hit.

// Simple in-memory storage: just a list kept in the server's memory.
// NOTE: this resets every time the server restarts. The "database" step
// later on is what makes saved usernames permanent.
const users = [];

// POST /api/users  -> save a username sent from the frontend
export function saveUser(req, res) {
  const { username } = req.body; // read the username out of the request body

  // Basic validation: make sure a real, non-empty username was sent.
  if (!username || !username.trim()) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const cleanName = username.trim();
  users.push({ username: cleanName, createdAt: new Date().toISOString() });

  console.log('Saved username:', cleanName); // shows up in the backend terminal
  return res.status(201).json({ message: 'Username saved', username: cleanName });
}

// GET /api/users  -> return every username saved so far
export function getUsers(req, res) {
  res.json({ count: users.length, users });
}
