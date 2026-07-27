// Shared Supabase client for the static experience pages.
//
// These pages are served straight out of /public, so Vite never processes them
// and there is no import.meta.env available here — the values from the Supabase
// dashboard (Project Settings -> API) live inline below.
//
// SUPABASE_ANON_KEY is a PUBLIC key — it ships inside every browser client and
// is safe to commit. Never put the service_role key in this file.

export const SUPABASE_URL = 'https://rxvehiosolktuunswiit.supabase.co';
export const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InJ4dmVoaW9zb2xrdHV1bnN3aWl0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ5OTY2MzUsImV4cCI6MjEwMDU3MjYzNX0.uaduN-rzW4ehEB8OqepyBdBzZTyHuemFm08l5ZJfkKs';

// Until both values are filled in, the pages show setup instructions instead
// of a button that cannot work.
export function isConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// Where Google sends the user back to after they approve. This exact URL has
// to be listed under Authentication -> URL Configuration -> Redirect URLs.
export const LAB_URL = new URL('./work/celestia-lab.html', import.meta.url).href;
export const AUTH_URL = new URL('./work/celestia-auth.html', import.meta.url).href;

// Where a finished Google sign-in lands: the app's main page. Read off the
// current origin so the same code works on localhost and on the deployed site
// (each origin still has to be listed in Supabase's Redirect URLs).
export const HOME_URL = location.origin;

let client;

// Loaded from the CDN on first use — same approach as the fonts these pages
// already pull in, so there is nothing to install or bundle.
export async function getSupabase() {
  if (!client) {
    const { createClient } = await import('https://esm.sh/@supabase/supabase-js@2');
    client = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
  }
  return client;
}
