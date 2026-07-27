import { STEPS } from './Onboarding.jsx';

const day = (iso) =>
  iso ? new Date(iso).toLocaleDateString(undefined, { day: 'numeric', month: 'long', year: 'numeric' }) : '—';

// Straight off the Supabase session — nothing here is guessed.
function accountFacts(user) {
  const provider = user.app_metadata?.provider;
  return [
    { label: 'Member since', value: day(user.created_at) },
    { label: 'Last sign in', value: day(user.last_sign_in_at) },
    { label: 'Signed in with', value: provider ? provider[0].toUpperCase() + provider.slice(1) : '—' },
  ];
}

// Opened from the avatar in the corner: the account, every answer given
// during onboarding, and the way out at the bottom.
export default function Profile({ user, answers, onBack, onSignOut }) {
  const meta = user.user_metadata ?? {};
  const name = answers.username || meta.full_name || meta.name || user.email;

  return (
    <div className="pf">
      <header className="pf-top">
        <button className="pf-back" onClick={onBack}>
          ← Back to the studio
        </button>
        <span className="pf-brand">W.1</span>
      </header>

      <main className="pf-main">
        <section className="pf-id">
          {meta.avatar_url ? (
            // Google's avatar host answers 403 when a referrer is sent.
            <img className="pf-avatar" src={meta.avatar_url} alt="" referrerPolicy="no-referrer" />
          ) : (
            <span className="pf-avatar pf-initial">{name[0].toUpperCase()}</span>
          )}
          <div className="pf-who">
            <h1 className="pf-name">{name}</h1>
            <p className="pf-email">{user.email}</p>
          </div>
        </section>

        {/* the name already sits in the header above */}
        <h2 className="pf-heading">Your answers</h2>
        <div className="pf-grid">
          {STEPS.filter((step) => step.key !== 'username').map((step) => (
            <div className="pf-tile" key={step.key}>
              <p className="pf-label">{step.question}</p>
              <span className="pf-rule" />
              <p className="pf-value">{answers[step.key] || '—'}</p>
            </div>
          ))}
        </div>

        <h2 className="pf-heading">Account</h2>
        <div className="pf-grid">
          {accountFacts(user).map((fact) => (
            <div className="pf-tile" key={fact.label}>
              <p className="pf-label pf-meta">{fact.label}</p>
              <span className="pf-rule" />
              <p className="pf-value">{fact.value}</p>
            </div>
          ))}
        </div>

        <button className="pf-out" onClick={onSignOut}>
          Sign out
        </button>
      </main>
    </div>
  );
}
