import { useState, useEffect } from 'react';
import { saveUsername } from './services/api.js';
import Welcome from './pages/Welcome.jsx';
import Gallery from './pages/Gallery.jsx';
import Landing from './pages/Landing.jsx';

// The starting page of the app.
// Flow: LANDING (marketing scroll page) -> [Get started] -> ask for a username
//       -> save it to the BACKEND -> greet the user.
function App() {
  const [savedName, setSavedName] = useState(''); // the username we've stored (empty = none yet)
  const [asking, setAsking] = useState(false);    // are we currently showing the input box?
  const [typedName, setTypedName] = useState('');  // what the user is typing right now
  const [saving, setSaving] = useState(false);    // true while we wait for the backend
  const [error, setError] = useState('');          // an error message to show, if any
  const [showGallery, setShowGallery] = useState(false); // is the design gallery open?
  // 'landing' = show the marketing front door; 'app' = show the username/welcome app.
  // Returning visitors (a username is already saved) skip the landing.
  const [stage, setStage] = useState(() =>
    localStorage.getItem('username') ? 'app' : 'landing'
  );

  // When the page first loads, check if a username was saved earlier (in this browser).
  useEffect(() => {
    const stored = localStorage.getItem('username');
    if (stored) setSavedName(stored);
  }, []);

  // Runs when the user clicks "Save".
  async function handleSave() {
    const name = typedName.trim();
    if (!name) return; // ignore empty input

    setSaving(true);
    setError('');
    try {
      await saveUsername(name);               // <-- send it to the backend API
      localStorage.setItem('username', name); // also remember locally so a reload still greets us
      setSavedName(name);                      // show the greeting
      setAsking(false);
      setTypedName('');
    } catch (err) {
      // This usually means the backend server isn't running.
      setError('Could not reach the server. Is the backend running on port 5000?');
    } finally {
      setSaving(false); // stop the loading state whether it worked or not
    }
  }

  // Called by the landing page's "Get started" CTA — leave the marketing page
  // and go straight to the username prompt.
  function enterApp() {
    setStage('app');
    setAsking(true);
  }

  // Lets the user start over (handy for testing). Clears the local copy and
  // returns to the landing page (a full "log out").
  function handleReset() {
    localStorage.removeItem('username');
    setSavedName('');
    setAsking(false);
    setStage('landing');
  }

  // A tiny fixed link, shown on every screen, that opens the design gallery.
  const designsLink = (
    <button className="corner-btn left" onClick={() => setShowGallery(true)}>
      ✦ Designs
    </button>
  );

  // The design gallery is a full-screen view reachable from any screen.
  if (showGallery) {
    return <Gallery onBack={() => setShowGallery(false)} />;
  }

  // Front door: the marketing landing page, shown before entering the app.
  if (stage === 'landing') {
    return <Landing onEnter={enterApp} />;
  }

  // Once we have a username, show the full welcome experience (with scrolling backgrounds).
  if (savedName) {
    return (
      <>
        <Welcome username={savedName} onReset={handleReset} />
        {designsLink}
      </>
    );
  }

  // Otherwise, show the username entry screen.
  return (
    <div className="center-screen">
      {designsLink}
      <div className="card">
        {asking ? (
          // 2) Button was clicked -> ask for the username
          <>
            <h1>What's your username?</h1>
            <input
              className="input"
              type="text"
              placeholder="Type your username"
              value={typedName}
              autoFocus
              disabled={saving}
              onChange={(e) => setTypedName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSave()}
            />
            <button className="btn" onClick={handleSave} disabled={saving}>
              {saving ? 'Saving…' : 'Save'}
            </button>
            {error && <p className="error">{error}</p>}
          </>
        ) : (
          // 1) First view -> a single button in the middle
          <>
            <h1>Welcome 👋</h1>
            <button className="btn" onClick={() => setAsking(true)}>Get started</button>
          </>
        )}
      </div>
    </div>
  );
}

export default App;
