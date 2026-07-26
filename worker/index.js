// The deployed site's server.
//
// Cloudflare Workers can't run Express, so the one API route the frontend
// actually calls is reimplemented here. backend/ stays as-is: it's the local
// dev server that Vite proxies to on port 5000.

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    // POST /api/users -> the username screen in src/App.jsx posts here.
    if (url.pathname === '/api/users' && request.method === 'POST') {
      const body = await request.json().catch(() => ({}));
      const username = (body.username || '').trim();

      if (!username) {
        return Response.json({ error: 'Username is required' }, { status: 400 });
      }

      return Response.json({ message: 'Username saved', username }, { status: 201 });
    }

    // Everything else is a request for a built file (index.html, /assets/*, ...).
    return env.ASSETS.fetch(request);
  },
};
