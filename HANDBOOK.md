# Project Handbook

The single reference for this project: what it is, how to run and ship it, the
auth setup, the rules for writing code in it, and everything that was learned
the hard way while building it.

Replaces the old `README.md`, `rules.md` and `AUTH-SETUP.md`.

---

# 1. What this is

A React + Vite frontend with a small Node/Express backend, deployed as a
Cloudflare Worker. On top of the app scaffold sit a set of self-contained
**design experiences** — heavy GSAP/WebGL pages served as static HTML — which
are the real substance of the site.

| Layer    | Technology                   |
|----------|------------------------------|
| Frontend | React, Vite                  |
| Backend  | Node.js, Express (local dev only) |
| Auth     | Supabase + Google OAuth      |
| Hosting  | Cloudflare Workers           |
| Language | JavaScript                   |

**Live site: https://web1.amithd252.workers.dev**

That URL is permanent. `amithd252` is the account's workers.dev subdomain and
Cloudflare's API refuses to change it once set (`10036: Account already has an
associated subdomain`). Changing it would mean buying a custom domain — ruled
out. Don't re-raise it.

---

# 2. Repo layout

```
saas folder/
├── frontend/              # React + Vite SPA
│   ├── src/
│   │   ├── pages/         # Landing.jsx, Onboarding.jsx, Profile.jsx
│   │   ├── services/api.js
│   │   └── App.jsx, main.jsx, index.css
│   ├── public/experiences/  # the design pages (see §6)
│   └── vite.config.js
├── backend/               # Express API — local dev only
│   └── src/               # app.js, server.js, routes/, controllers/
├── worker/index.js        # Cloudflare Worker: serves the build + /api routes
├── wrangler.jsonc         # Cloudflare deploy config
├── package.json           # root: only a "build" script for Cloudflare
├── start.ps1              # opens both dev servers in their own windows
├── HANDBOOK.md            # you are here
└── PLAYBOOK.md            # what carries forward to the next project
```

Frontend and backend are two independent apps with their own `package.json`,
talking over HTTP.

A folder exists only once something lives in it — no empty scaffold dirs held
open with `.gitkeep`. Create `components/`, `hooks/`, `models/` and friends when
the first real file goes in.

---

# 3. Running it locally

```bash
# once
cd backend  && npm install && cp .env.example .env
cd frontend && npm install && cp .env.example .env

# every time — two terminals
cd backend  && npm run dev     # http://localhost:5000
cd frontend && npm run dev     # http://localhost:5173
```

## Port 5173 is not negotiable

The frontend **must** run on `http://localhost:5173`. Never let Vite drift to
5174, never pick another port — free 5173 instead (find the listener, stop it,
or reuse the server that's already running).

It is not a preference, it's config. The port is baked into:

- the Supabase redirect-URL allowlist,
- the Google OAuth flow that depends on it,
- the backend's CORS origin check.

A different port breaks sign-in **silently**. `vite.config.js` sets
`strictPort: true` so a taken port fails loudly instead of drifting.

## Why the API is called through a proxy

`vite.config.js` proxies `/api` → `localhost:5000`, so `src/services/api.js`
uses a relative URL and the browser only ever talks to the Vite server. That's
what makes the site work through a public Cloudflare quick tunnel
(`allowedHosts: ['.trycloudflare.com']`, `host: true`). Hard-coding
`http://localhost:5000` would break the moment the site is reached from
anywhere but the dev machine.

---

# 4. Deploying

Deploys are **manual**. Pushing to `main` does **not** publish anything.

```bash
npm run build        # builds frontend/dist from the repo root
npx wrangler deploy  # uploads the build + the Worker
```

To make `git push` deploy automatically, set these under **Workers & Pages →
web1 → Settings → Build**: root directory `/`, build command `npm run build`,
deploy command `npx wrangler deploy`. As of 2026-07-26 these were still
unconfigured.

> **Leaving the build command empty ships the raw unbuilt source and serves a
> blank page.** This actually happened. `frontend/dist` is gitignored, so
> Cloudflare has to run the build itself; that's the only reason the root
> `package.json` exists.

## Credentials

Check before asking the user for anything:

```bash
npx wrangler whoami          # is there a cached login?
echo $CLOUDFLARE_API_TOKEN   # in a fresh shell — setx persists it
```

If either works, just deploy. `wrangler login` **cannot be run by the agent** —
launched as a detached background process it crashes the OAuth callback server
(libuv assertion on Windows). The user has to run it in their own terminal, or
set `CLOUDFLARE_API_TOKEN` with `setx` so a new shell inherits it without the
value ever landing in a transcript.

Never write a raw token into a file that gets loaded into context.

## How production differs from local

Cloudflare Workers can't run Express, so `backend/` is local-dev-only. The one
endpoint the frontend calls, `POST /api/users`, is reimplemented in
`worker/index.js`.

Usernames are **not persisted** in production — Workers are stateless, so the
Worker validates and acknowledges the request but stores nothing; the frontend
keeps the name in `localStorage`. Real persistence would need Cloudflare D1 or
KV.

---

# 5. Auth — Supabase + Google

Everything needed to rebuild or debug the Google sign-in that gates the
Celestia lab. Recorded so it never has to be dug out of a dashboard again.

## Supabase project

| Field | Value |
|-------|-------|
| Project URL | `https://rxvehiosolktuunswiit.supabase.co` |
| Project ref | `rxvehiosolktuunswiit` |
| anon / public key | in `frontend/public/experiences/supabase-client.js` |

The anon key is a **public** key — it ships in every browser client and is safe
to commit. It expires 2036-07-23. The `service_role` key, the DB password and
the Google client secret are deliberately **not recorded anywhere** and live
only in the Supabase / Google Cloud dashboards.

## Google OAuth client

| Field | Value |
|-------|-------|
| Client ID | `79098571147-b5q7p2rmtdgkqu55oirjdcqjq4e8qi1v.apps.googleusercontent.com` |
| Client secret | not recorded — Google Cloud + Supabase provider settings only |
| Consent screen | External, still in **Testing** mode |

While the consent screen is in Testing, **every account that signs in must be
listed under Test users** in Google Cloud, or Google answers "Access blocked".

## The two redirect settings

These hold *different* URLs — the part that's easy to get wrong. The chain is
`your page → Supabase → Google → Supabase → the main page`, so Google only ever
talks to Supabase and never to localhost.

| Where | Setting | Value (verified 2026-07-27) |
|-------|---------|-------|
| Google Cloud → Credentials | Authorized **redirect URIs** | `https://rxvehiosolktuunswiit.supabase.co/auth/v1/callback` |
| Supabase → Auth → URL Configuration | Site URL | `https://web1.amithd252.workers.dev` |
| Supabase → Auth → URL Configuration | Redirect URLs | `https://web1.amithd252.workers.dev`, `https://web1.amithd252.workers.dev/**`, `http://localhost:5173`, `http://localhost:5173/**` |

Google Cloud's "Authorized JavaScript origins" is unused by this flow — leave
it alone.

Sign-in comes back to **the origin the user was already on** (`HOME_URL` in
`supabase-client.js` is just `location.origin`), so every origin the site is
served from needs its own entry in Supabase's Redirect URLs. Google Cloud never
changes.

> A redirect that is *not* allowlisted does not error. Supabase silently swaps
> it for the **Site URL**. That is the whole explanation for the recurring
> `ERR_CONNECTION_REFUSED` on a dead localhost port after choosing a Google
> account: it means the origin you signed in from is not allowlisted.

**Fixed 2026-07-27.** Until then the allowlist was *empty* and the Site URL was
still the GoTrue default `http://localhost:3000`, where nothing has ever
listened — so signing in on the deployed site always died on that dead port,
while localhost kept working. The reason localhost worked with an empty list:
**Supabase implicitly permits localhost redirects**, so nothing had to be
configured for local dev, and the missing entry only ever showed up in
production.

Both values were set through the Management API, which needs a personal access
token (`sbp_…`, full-account — generate at Account → Access Tokens, revoke when
done). No such token is stored in this repo, by design:

```bash
curl -X PATCH -H "Authorization: Bearer $SUPABASE_ACCESS_TOKEN" \
  -H "Content-Type: application/json" \
  https://api.supabase.com/v1/projects/rxvehiosolktuunswiit/config/auth \
  -d '{"site_url":"…","uri_allow_list":"…"}'
```

`GET` the same endpoint to read the current values first and **merge** — a blind
write drops the localhost entries. Don't dump the whole response into a
transcript: it contains the Google client secret. Print only `site_url` and
`uri_allow_list`.

Two gotchas worth keeping:

- `uri_allow_list` is one **comma-separated string**, not an array.
- `/**` does not match a bare origin. `HOME_URL` is `location.origin`, which has
  no trailing slash, so the origin needs its own entry alongside the glob.

Setting the Site URL matters on its own: it is the fallback, so getting it off
`localhost:3000` turns every future misconfiguration from a dead port into a
landing on the live site.

## Files

| File | Role |
|------|------|
| `frontend/public/experiences/supabase-client.js` | credentials + shared client, loaded from CDN |
| `.../work/celestia.html` | "Enter the lab" button that starts the flow |
| `.../work/celestia-auth.html` | sign-in page — email/password opens the lab, Google returns to the main page |
| `.../work/celestia-lab.html` | gated page — checks session, bounces to sign-in without one |

## Health check without a browser

Confirms the key works and Google is enabled, no sign-in needed:

```bash
curl -s -H "apikey: <anon key>" \
  https://rxvehiosolktuunswiit.supabase.co/auth/v1/settings
```

Look for `"google": true` and `"disable_signup": false`.

## Reading the redirect allowlist without the dashboard

The allowlist itself is not exposed by any API, but `/auth/v1/verify` validates
`redirect_to` exactly like the OAuth callback does — an allowlisted URL gets the
error handed back to it, a rejected one is swapped for the Site URL. So the
`Location` header answers "is this origin allowed?" in one request:

```bash
curl -si "https://rxvehiosolktuunswiit.supabase.co/auth/v1/verify\
?token=probe&type=signup&redirect_to=<url>" | grep -i ^location
```

Comes back as `<url>` → allowlisted. Comes back as `http://localhost:3000` →
rejected. Use it to confirm a dashboard change actually took, instead of
signing in and guessing.

This cannot be done from the browser: the redirect chain is cross-origin, so
CORS blocks the response and the page cannot tell the two outcomes apart. Any
"warn the user before sending them to Google" guard is therefore impossible —
it was tried and it fails on both allowed and rejected origins.

---

# 6. The design experiences

Self-contained HTML pages under `frontend/public/experiences/`. Each carries
its own runtime, so they're served as **static files** rather than rewritten as
React components — that's deliberate, don't "port" them.

```
experiences/
├── support.js                     # the DC runtime the .dc.html pages boot on
├── image-slot.js                  # <image-slot> custom element
├── supabase-client.js             # shared auth client
├── scroll-experience-v3.dc.html   # starfield warp — the live landing
├── start.html                     # "Start" from the landing
├── media/                         # work-1…4.jpg — the landing's card art
└── work/
    ├── celestia.html              # → auth → lab (gated, see §5)
    ├── celestia-auth.html
    ├── celestia-lab.html
    ├── event-horizon.html         # → modes, subscription, checkout
    ├── event-horizon-modes.html
    ├── event-horizon-subscription.html
    ├── event-horizon-checkout.html
    ├── higanbana.html             # spotlight reveal, glass-cube specimen mode
    ├── lumen-vale.html            # WebGL water / luminous ink modes
    └── media/                     # the images higanbana.html reveals
```

The three shared scripts stay at the top of `experiences/`: every page reaches
them with a fixed relative path, and `App.jsx` loads `supabase-client.js` from
`/experiences/supabase-client.js` at runtime. Images live in a `media/` folder
beside the pages that use them.

## App flow

```
Landing (scroll-experience-v3, full-screen iframe)
   └─ Celestia ─▶ "Enter the lab" ─▶ Google ─▶ back to the main page
                                                 └─ 5 onboarding panels (once)
                                                 └─ account chip, top right
```

- `src/pages/Landing.jsx` hosts v3 in an iframe as the front door. Signed out,
  that is all there is — the front door is never gated.
- `src/App.jsx` picks the session up when Google returns. It loads the Supabase
  client from `/experiences/supabase-client.js` **at runtime** (`@vite-ignore`
  on the dynamic import) rather than bundling a second copy, so the app and the
  static pages share one client and one stored session.
- `src/pages/Onboarding.jsx` — five panels, username first, shown once per
  account and remembered under `onboarding:<user id>` in `localStorage`. Only
  the username is sent to the backend; the four answers stay on the machine.
- The account chip (avatar + name, **Sign out** underneath) is the only thing
  the app draws over the landing.

---

# 7. Coding rules

**The best solution is the smallest correct solution. Every line must justify
its existence. If a line can be removed without affecting correctness, remove
it.**

### Solve only the requested problem
Fix Bug A → fix only Bug A. No unrelated refactors, no renames, no reformatting,
no optimizing code that wasn't mentioned, no rewriting working logic.

### Never introduce new bugs
Preserving existing behavior is the first priority. Understand the current logic,
change only what's required, leave everything else untouched.

### Minimal, surgical edits
Change the three lines that need changing. Don't rewrite the file.

### No filler
No decorative code, no "just in case" code, no boilerplate, no placeholder code,
no future-proofing that wasn't asked for, no unnecessary comments.

### No unnecessary abstractions
No helper functions, wrappers, utility classes, interfaces, configs, constants or
modules unless actually required. Keep it direct.

### No dead code
Nothing left behind: unused variables, imports or functions; unreachable code;
commented-out code; debug leftovers; unrequested TODOs.

### Never guess
If something is unclear — an API, a function name, a schema, a library's
behavior — **stop and ask**. Don't invent it.

### Preserve existing style
Match the project's naming, formatting, architecture and patterns. Don't rewrite
code because another style is preferable.

### Verify before finishing
Does it compile? Syntax correct, brackets closed, imports and names right,
references valid? Does the logic actually work? Could it regress something? Is
there a simpler solution?

### Responses
Don't explain obvious code, don't write long introductions, don't repeat the
prompt, don't pad with examples. Be concise, focus on the implementation.

---

# 8. Working agreement

How this project is worked on, learned from direct correction.

## Hand back a running site

After a code change, run the site and give back the URL —
`http://localhost:5173/...` — so the change can be seen live. Don't describe a
change without showing it.

## Verify interactions for real

There's no test infra, but the visual pages use heavy GSAP/3D where a bug can be
invisible in code review (hover works, click dead). Before claiming an
interaction works: `npm i puppeteer-core` in the scratchpad, launch the
installed Chrome (`C:/Program Files/Google/Chrome/Application/chrome.exe`)
against the running dev server, script a real click, and check `page.url()` or
state actually changed. An `elementFromPoint` grid sweep across the viewport
quickly exposes broken hit areas on transformed elements.

## Ask before anything touches the remote

**Ask first, every time, however trivial**: push, force-push, creating or
deleting branches/tags, `gh` commands, changing remotes or repo settings,
opening PRs or issues. State the intent, then wait.

Local work needs no permission — editing, `git add`, `git commit`, reading
`log`/`diff`/`status`. The boundary is the remote. Git here uses Windows
Credential Manager (`credential.helper = manager`), so a push authenticates
silently as the user from their machine — it is **not** read-only access. Six
unannounced pushes landed before this was noticed.

## Don't push until it's confirmed good

Finish the change, verify it, say what's ready and where to look — then **stop**.
The user tests in the browser themselves and that check happens before anything
lands. On confirmation, push **straight to `main`** — never a feature branch,
never a PR. (GitHub's contribution graph only counts the default branch, so a
branch-first workflow hides the work.)

## Git identity and remote

| | |
|---|---|
| Repo | **web_1** — https://github.com/cupid82/web_1 (private), the `origin` remote |
| Push to | `origin main` only — never add or push to another remote |
| Commit as | `cupid82` / `204873890+cupid82@users.noreply.github.com` |

The Claude account email `relmus2323@gmail.com` is **not** linked to the GitHub
account, so commits authored with it don't count on the contribution graph.
Never override the configured identity.

## Don't make the user re-supply credentials

Before asking for a token or a key, check whether it already exists —
`wrangler whoami`, the env var, `supabase-client.js`, this file. Re-asking each
session is friction they've objected to explicitly.

## Design taste

Colour is fine. **A flat blurred gradient glow as the whole background is not** —
it reads as generic AI-made design and was rejected on sight.

The resolution: keep the colour field **dark and slow-moving**, and always put
crisp high-frequency structure **on top of it** — a dot lattice, particles,
hairlines. Pure black with nothing on it was also rejected, as "boring". So the
answer to "this is boring" is usually **more structure, not more saturation**.

This was settled on one page (Lumen Vale). Ask before going big on background
colour elsewhere.

---

# 9. Things that broke, and why

Scars worth keeping. Details live in the commit history.

**Unclickable 3D work cards.** On `scroll-experience-v3`, cards responded to
hover but not to clicks. Cause: a *shared* `perspective` + `preserve-3d` on the
container broke Chrome's hit-testing — the visual position and the hit area
diverged. Fix: give each card its own perspective rather than one on the parent.
Found with a puppeteer `elementFromPoint` grid sweep, not by reading the code.

**Blank page after a Cloudflare deploy.** Empty build command in the dashboard →
Cloudflare shipped unbuilt source. `frontend/dist` is gitignored, so the build
*must* run on their side.

**Sign-in landing on a dead `localhost` port.** `ERR_CONNECTION_REFUSED` right
after picking a Google account means the origin you signed in from is not in
Supabase's redirect allowlist, so it fell back to the Site URL. Not a Google
problem, not a code problem — and rebuilding or redeploying cannot help, because
the Worker is not in the OAuth chain at all. Fixed 2026-07-27 by allowlisting the
deployed origin; if it reappears on a *new* origin, §5 has the Management API
call and the one-line probe that proves which origins are accepted.

Symptom worth recognising: **working on localhost but not on the live site** is
this bug, not a deploy failure. Supabase implicitly allows localhost, so local
dev passes even when the allowlist is empty.

**"Access blocked" from Google.** Consent screen is in Testing — the account
isn't in the Test users list.

**`wrangler login` hanging or crashing.** It can't be run detached on Windows;
the OAuth callback server dies with a libuv assertion. Only the user can run it,
in a real terminal.

**Can't rename the workers.dev subdomain.** `10036: Account already has an
associated subdomain`. It's a one-time setting. The URL is what it is.
