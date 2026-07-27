import { useState } from 'react';
import { saveUsername } from '../services/api.js';

// The five panels shown once, right after a Google sign-in. The first one is
// the username screen; the rest are pick-one questions. The profile page
// reads this same list back to show each question with its saved answer.
export const STEPS = [
  {
    key: 'username',
    kicker: 'Step one',
    question: 'What should we call you?',
    hint: 'The name the studio greets you by.',
  },
  {
    key: 'role',
    kicker: 'Step two',
    question: 'What do you do?',
    hint: 'So the work we put in front of you is work you care about.',
    options: ['Designer', 'Developer', 'Founder', 'Just exploring'],
  },
  {
    key: 'intent',
    kicker: 'Step three',
    question: 'What brings you here?',
    hint: 'No wrong answer — curiosity counts.',
    options: ['Exploring the work', 'Hiring a studio', 'Chasing inspiration', 'Learning the craft'],
  },
  {
    key: 'world',
    kicker: 'Step four',
    question: 'Which world pulls you in?',
    hint: 'The four rooms of the studio.',
    options: ['Celestia', 'Higanbana', 'Lumen Vale', 'Event Horizon'],
  },
  {
    key: 'vibe',
    kicker: 'Step five',
    question: 'Pick your vibe.',
    hint: 'Last one. Then the doors open.',
    options: ['Violet dark', 'Ivory calm', 'Starfield', 'Deep void'],
  },
];

export default function Onboarding({ user, onDone }) {
  const meta = user.user_metadata ?? {};
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({ username: (meta.full_name || meta.name || '').split(' ')[0] });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const current = STEPS[step];
  const answer = answers[current.key] || '';
  const last = step === STEPS.length - 1;

  function pick(value) {
    setAnswers({ ...answers, [current.key]: value });
    setError('');
  }

  async function next() {
    const value = answer.trim();
    if (!value) return;

    // Only the username goes to the backend — the rest stays on this machine.
    if (current.key === 'username') {
      setSaving(true);
      setError('');
      try {
        await saveUsername(value);
      } catch {
        setError('Could not reach the server. Is the backend running on port 5000?');
        setSaving(false);
        return;
      }
      setSaving(false);
    }

    if (last) onDone({ ...answers, [current.key]: value });
    else setStep(step + 1);
  }

  return (
    <div className="ob">
      <div className="ob-lattice" aria-hidden="true" />

      <header className="ob-top">
        <span className="ob-brand">W.1</span>
        <span className="ob-who">{user.email}</span>
      </header>

      <div className="ob-rail">
        <span className="ob-fill" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} />
      </div>

      <main className="ob-stage">
        {/* keyed on the step so each panel replays its entrance */}
        <div className="ob-panel" key={current.key}>
          <div className="ob-ask">
            <p className="ob-kicker">
              <span className="ob-count">{`0${step + 1} / 0${STEPS.length}`}</span>
              <span className="ob-rule" />
              {current.kicker}
            </p>
            <h1 className="ob-question">{current.question}</h1>
            <p className="ob-hint">{current.hint}</p>
          </div>

          <div className="ob-answer">
            {current.options ? (
              <div className="ob-options">
                {current.options.map((option, i) => (
                  <button
                    key={option}
                    className={answer === option ? 'ob-option is-picked' : 'ob-option'}
                    onClick={() => pick(option)}
                  >
                    <span className="ob-index">{`0${i + 1}`}</span>
                    {option}
                  </button>
                ))}
              </div>
            ) : (
              <input
                className="ob-input"
                type="text"
                placeholder="Type your username"
                value={answer}
                autoFocus
                disabled={saving}
                onChange={(e) => pick(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && next()}
              />
            )}

            {error && <p className="ob-error">{error}</p>}

            <div className="ob-actions">
              <button className="ob-back" onClick={() => setStep(step - 1)} disabled={step === 0 || saving}>
                Back
              </button>
              <button className="ob-next" onClick={next} disabled={!answer.trim() || saving}>
                {saving ? 'Saving…' : last ? 'Enter the site' : 'Continue'}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
