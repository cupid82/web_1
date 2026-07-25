// Shared Supabase client for the static experience pages.
//
// These pages are served straight out of /public, so Vite never processes them
// and there is no import.meta.env available here. Paste the two values from
// your Supabase dashboard (Project Settings -> API) below.
//
// SUPABASE_ANON_KEY is a PUBLIC key — it ships inside every browser client and
// is safe to commit. Never put the service_role key in this file.

export const SUPABASE_URL = '';
export const SUPABASE_ANON_KEY = '';

// Until both values are filled in, the pages show setup instructions instead
// of a button that cannot work.
export function isConfigured() {
  return Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
}

// Where Google sends the user back to after they approve. This exact URL has
// to be listed under Authentication -> URL Configuration -> Redirect URLs.
export const LAB_URL = new URL('./work/celestia-lab.html', import.meta.url).href;
export const AUTH_URL = new URL('./work/celestia-auth.html', import.meta.url).href;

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
