# Auth setup reference

Everything needed to rebuild or debug the Google sign-in that gates the
Celestia lab. Recorded here so it never has to be dug out of a dashboard again.

## Ports — do not change these

| App      | URL                     | Notes |
|----------|-------------------------|-------|
| Frontend | `http://localhost:5173` | Pinned in `frontend/vite.config.js` with `strictPort: true`, so Vite fails loudly instead of drifting to 5174. |
| Backend  | `http://localhost:5000` | The backend CORS check expects the frontend on 5173. |

The frontend port is baked into the Supabase redirect allowlist below. Changing
it breaks sign-in silently, so free the port rather than switching ports.

## Supabase project

| Field | Value |
|-------|-------|
| Project URL | `https://rxvehiosolktuunswiit.supabase.co` |
| Project ref | `rxvehiosolktuunswiit` |
| anon / public key | see `frontend/public/experiences/supabase-client.js` |

The anon key is a **public** key — it ships inside every browser client and is
safe to commit. It expires 2036-07-23. The `service_role` key and the database
password are **not** recorded here and must never go in frontend code.

## Google OAuth client

| Field | Value |
|-------|-------|
| Client ID | `79098571147-b5q7p2rmtdgkqu55oirjdcqjq4e8qi1v.apps.googleusercontent.com` |
| Client secret | **not recorded** — lives only in Google Cloud + the Supabase provider settings |
| Consent screen | External, still in **Testing** mode |

While the consent screen is in Testing, every account that signs in has to be
listed under **Test users** in Google Cloud, or Google answers with
"Access blocked".

## The two redirect settings

These hold *different* URLs, which is the part that is easy to get wrong. The
chain is `your page → Supabase → Google → Supabase → your lab page`, so Google
only ever talks to Supabase and never to localhost.

| Where | Setting | Value |
|-------|---------|-------|
| Google Cloud → Credentials | Authorized **redirect URIs** | `https://rxvehiosolktuunswiit.supabase.co/auth/v1/callback` |
| Supabase → Auth → URL Configuration | Site URL | `http://localhost:5173` |
| Supabase → Auth → URL Configuration | Redirect URLs | `http://localhost:5173/experiences/work/celestia-lab.html` |

Google Cloud's "Authorized JavaScript origins" is not used by this flow and can
be left alone.

**Serving the site from a new origin** (a Cloudflare tunnel, a deploy) only
needs a new entry in Supabase's Redirect URLs. Google Cloud never changes.

## Files

| File | Role |
|------|------|
| `frontend/public/experiences/supabase-client.js` | Credentials + shared client, loaded from CDN |
| `frontend/public/experiences/work/celestia-auth.html` | Sign-in page, Continue with Google |
| `frontend/public/experiences/work/celestia-lab.html` | Gated page — checks the session, bounces to sign-in without one |
| `frontend/public/experiences/work/celestia.html` | "Enter the lab" button that starts the flow |

## Checking it without a browser

Confirms the key works and Google is enabled, no sign-in required:

```bash
curl -s -H "apikey: <anon key>" \
  https://rxvehiosolktuunswiit.supabase.co/auth/v1/settings
```

Look for `"google": true` and `"disable_signup": false`.
