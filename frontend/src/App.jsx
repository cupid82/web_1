import { useState } from 'react';
import { saveUsername } from './services/api.js';
import Gallery from './pages/Gallery.jsx';
import Landing from './pages/Landing.jsx';

// The app is just two pages:
//   1) Ask for a username  ->  save it to the BACKEND
//   2) Show the stars page (the WEB ONE landing experience)
// Returning visitors (a username is already saved) go straight to the stars page.
function App() {
  const [savedName, setSavedName] = useState(() => localStorage.getItem('username') || '');
  const [typedName, setTypedName] = useState('');  // what the user is typing right now
  const [saving, setSaving] = useState(false);    // true while we wait for the backend
  const [error, setError] = useState('');          // an error message to show, if any
  const [showGallery, setShowGallery] = useState(false); // is the design gallery open?

  // Runs when the user clicks "Save".
  async function handleSave() {
    const name = typedName.trim();
    if (!name) return; // ignore empty input

    setSaving(true);
    setError('');
    try {
      await saveUsername(name);               // <-- send it to the backend API
      localStorage.setItem('username', name); // also remember locally so a reload still lands us on the stars page
      setSavedName(name);                      // move on to the stars page
      setTypedName('');
    } catch (err) {
      // This usually means the backend server isn't running.
      setError('Could not reach the server. Is the backend running on port 5000?');
    } finally {
      setSaving(false); // stop the loading state whether it worked or not
    }
  }

  // Lets the user start over (handy for testing): clears the saved name and
  // returns to the username page.
  function handleReset() {
    localStorage.removeItem('username');
    setSavedName('');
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

  // Page 2: once we have a username, show the stars page.
  if (savedName) {
    return (
      <>
        <Landing />
        <button className="corner-btn" onClick={handleReset}>Reset</button>
        {designsLink}
      </>
    );
  }

  // Page 1: the username entry screen.
  return (
    <div className="center-screen">
      {designsLink}
      <div className="card">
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
      </div>
    </div>
  );
}

export default App;
