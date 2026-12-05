import { useState } from 'react';
import { db } from '../lib/supabase';
import { useAuth } from '../lib/auth';
import { Btn } from '../ui';

const G = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="#4285F4" d="M22.6 12.2c0-.8-.1-1.5-.2-2.2H12v4.2h5.9a5 5 0 0 1-2.2 3.3v2.7h3.6c2.1-1.9 3.3-4.8 3.3-8Z" />
    <path fill="#34A853" d="M12 23c3 0 5.5-1 7.3-2.7l-3.6-2.8c-1 .7-2.2 1.1-3.7 1.1-2.9 0-5.3-1.9-6.2-4.5H2.1v2.9A11 11 0 0 0 12 23Z" />
    <path fill="#FBBC05" d="M5.8 14.1a6.6 6.6 0 0 1 0-4.2V7H2.1a11 11 0 0 0 0 10z" />
    <path fill="#EA4335" d="M12 5.4c1.6 0 3.1.6 4.2 1.7l3.2-3.2A11 11 0 0 0 2.1 7l3.7 2.9C6.7 7.3 9.1 5.4 12 5.4Z" />
  </svg>
);

export default function Login() {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const go = async () => {
    setBusy(true);
    setErr('');
    const { error } = await db.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: location.origin + '/', queryParams: { prompt: 'select_account' } },
    });
    if (error) { setErr(error.message); setBusy(false); }
  };
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="logo big">{'</>'}</div>
        <h1>CodeMindset</h1>
        <p className="muted">Sign in to your workspace</p>
        <button className="btn btn-google" onClick={go} disabled={busy}>
          {G} {busy ? 'Opening Google…' : 'Continue with Google'}
        </button>
        {err && <p className="error">{err}</p>}
        <p className="fine muted">Access is by invitation only.</p>
      </div>
    </div>
  );
}

export function NoAccess() {
  const { session, signOut } = useAuth();
  return (
    <div className="auth">
      <div className="auth-card">
        <div className="logo big">{'</>'}</div>
        <h1>No access yet</h1>
        <p className="muted">
          {session?.user.email} hasn’t been invited. Ask the CodeMindset team to add this email, then sign in again.
        </p>
        <Btn kind="primary" onClick={signOut}>Use another account</Btn>
      </div>
    </div>
  );
}
