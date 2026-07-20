import 'dotenv/config';
import { networkInterfaces } from 'os';
import app from './app.js';

// This file's ONLY job is to start the server.
// It reads the port from the environment and begins listening for requests.
const PORT = process.env.PORT || 5000;

// Find this machine's LAN IP (e.g. 172.17.37.190) so we can print a URL that
// other devices on the same Wi-Fi (your phone) can actually reach.
function lanAddress() {
  for (const iface of Object.values(networkInterfaces())) {
    for (const net of iface || []) {
      if (net.family === 'IPv4' && !net.internal) return net.address;
    }
  }
  return null;
}

// Listen on 0.0.0.0 so the server accepts connections from other devices on
// the network, not just from this PC.
app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on http://localhost:${PORT}`);
  const lan = lanAddress();
  if (lan) console.log(`On your network:   http://${lan}:${PORT}`);
});
