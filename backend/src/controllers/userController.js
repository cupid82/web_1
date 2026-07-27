// In-memory storage: resets every time the server restarts. A database is
// what would make saved usernames permanent.
const users = [];

// POST /api/users
export function saveUser(req, res) {
  const { username } = req.body;

  if (!username || !username.trim()) {
    return res.status(400).json({ error: 'Username is required' });
  }

  const cleanName = username.trim();
  users.push({ username: cleanName, createdAt: new Date().toISOString() });

  console.log('Saved username:', cleanName);
  return res.status(201).json({ message: 'Username saved', username: cleanName });
}

// GET /api/users
export function getUsers(req, res) {
  res.json({ count: users.length, users });
}
