import { useState, useEffect } from 'react';
import { saveUsername } from './services/api.js';
import Welcome from './pages/Welcome.jsx';

// The starting page of the app.
// Flow: [Get started] button -> asks for a username -> saves it to the BACKEND -> greets the user.
function App() {
  const [savedName, setSavedName] = useState(''); // the username we've stored (empty = none yet)
  const [asking, setAsking] = useState(false);    // are we currently showing the input box?
  const [typedName, setTypedName] = useState('');  // what the user is typing right now
  const [saving, setSaving] = useState(false);    // true while we wait for the backend
  const [error, setError] = useState('');          // an error message to show, if any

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

  // Lets the user start over (handy for testing). Clears only the local copy.
  function handleReset() {
    localStorage.removeItem('username');
    setSavedName('');
    setAsking(false);
  }

  // Once we have a username, show the full welcome experience (with scrolling backgrounds).
  if (savedName) {
    return <Welcome username={savedName} onReset={handleReset} />;
  }

  // Otherwise, show the username entry screen.
  return (
    <div className="center-screen">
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
