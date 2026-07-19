import 'dotenv/config';
import app from './app.js';

// This file's ONLY job is to start the server.
// It reads the port from the environment and begins listening for requests.
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
