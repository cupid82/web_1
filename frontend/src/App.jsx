import { useEffect, useState } from 'react';
import Landing from './pages/Landing.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Profile from './pages/Profile.jsx';

// The Supabase client lives in /public next to the static experience pages, so
// it is imported at runtime instead of bundled — same client, same stored
// session as the sign-in page inside the iframe.
//
// The URL is built at runtime on purpose. Written as the plain string
// '/experiences/supabase-client.js', Vite reads it while transforming this file
// and refuses to serve it: "this file is in /public ... should not be imported
// from source code". Only a specifier it cannot analyse is left alone.
const CLIENT_URL = `${location.origin}/experiences/supabase-client.js`;

const onboardingKey = (user) => `onboarding:${user.id}`;

// The onboarding answers, as saved on this machine. Older sessions may hold
// something that no longer parses, so a bad read just means "no answers yet".
function readAnswers(user) {
  try {
    return JSON.parse(localStorage.getItem(onboardingKey(user))) ?? {};
  } catch {
    return {};
  }
}

// Google sends the user back here after sign-in: pick the session up, run the
// onboarding panels once, then show the landing with the account in the corner.
function App() {
  const [supabase, setSupabase] = useState(null);
  const [user, setUser] = useState(null);
  const [onboarded, setOnboarded] = useState(true);
  const [page, setPage] = useState('landing');

  useEffect(() => {
    (async () => {
      const { getSupabase } = await import(/* @vite-ignore */ CLIENT_URL);
      const client = await getSupabase();

      // getSession() also finishes the OAuth handshake: coming back from Google
      // the credentials are still in the URL, and the client reads them here.
      const { data: { session } } = await client.auth.getSession();

      setSupabase(client);
      // Signed out, the landing still shows — just without the account chip.
      if (session) {
        // Drop the leftover OAuth params so a refresh keeps a clean URL.
        history.replaceState(null, '', location.pathname);
        setUser(session.user);
        setOnboarded(Boolean(localStorage.getItem(onboardingKey(session.user))));
      }
    })().catch((err) => console.error('Supabase auth check failed:', err));
  }, []);

  function finishOnboarding(answers) {
    localStorage.setItem(onboardingKey(user), JSON.stringify(answers));
    setOnboarded(true);
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setPage('landing');
  }

  if (user && !onboarded) return <Onboarding user={user} onDone={finishOnboarding} />;

  if (user && page === 'profile') {
    return (
      <Profile
        user={user}
        answers={readAnswers(user)}
        onBack={() => setPage('landing')}
        onSignOut={signOut}
      />
    );
  }

  const meta = user?.user_metadata ?? {};
  const name = meta.full_name || meta.name || user?.email;

  return (
    <>
      <Landing />
      {user && (
        <button className="profile-btn" onClick={() => setPage('profile')} aria-label="Your profile">
          {meta.avatar_url ? (
            // Google's avatar host answers 403 when a referrer is sent.
            <img className="profile-avatar" src={meta.avatar_url} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span className="profile-avatar profile-initial">{name[0].toUpperCase()}</span>
          )}
        </button>
      )}
    </>
  );
}

export default App;
