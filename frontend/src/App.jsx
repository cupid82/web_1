import { useState } from 'react';
import { saveUsername } from './services/api.js';
import Landing from './pages/Landing.jsx';

// Two screens: ask for a username, then show the landing experience.
// Returning visitors (a username is already saved) go straight to the landing.
function App() {
  const [savedName, setSavedName] = useState(() => localStorage.getItem('username') || '');
  const [typedName, setTypedName] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSave() {
    const name = typedName.trim();
    if (!name) return;

    setSaving(true);
    setError('');
    try {
      await saveUsername(name);
      // Kept locally as well, so a reload still lands on the landing page.
      localStorage.setItem('username', name);
      setSavedName(name);
      setTypedName('');
    } catch {
      setError('Could not reach the server. Is the backend running on port 5000?');
    } finally {
      setSaving(false);
    }
  }

  function handleReset() {
    localStorage.removeItem('username');
    setSavedName('');
  }

  if (savedName) {
    return (
      <>
        <Landing />
        <button className="corner-btn" onClick={handleReset}>Reset</button>
      </>
    );
  }

  return (
    <div className="center-screen">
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
