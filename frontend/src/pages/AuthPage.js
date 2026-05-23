import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import KiwiBird from '../components/KiwiBird';

export default function AuthPage() {
  const { login } = useAuth();
  const [mode, setMode] = useState('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email || !password) return setError('Please fill in all fields');
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`/api/auth/${mode}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (data.error) { setError(data.error); }
      else { login(data.token, data.user); }
    } catch {
      setError('Something went wrong. Please try again.');
    }
    setLoading(false);
  };

  return (
    <div className="auth-page">
      <div className="auth-logo">
        <KiwiBird mood="happy" size={100} />
        <h1>Kiwi</h1>
        <p>Your little bird friend, always here for you</p>
      </div>

      <div className="auth-card">
        <h2>{mode === 'login' ? 'Welcome back!' : 'Create your account'}</h2>

        <div className="field">
          <label>Email</label>
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>

        <div className="field">
          <label>Password</label>
          <input
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && submit()}
          />
        </div>

        {error && <p className="error-msg">{error}</p>}

        <button className="btn btn-primary" onClick={submit} disabled={loading}>
          {loading ? 'Just a moment...' : mode === 'login' ? 'Log in' : 'Sign up'}
        </button>

        <button className="btn btn-ghost" onClick={() => { setMode(m => m === 'login' ? 'signup' : 'login'); setError(''); }}>
          {mode === 'login' ? "Don't have an account? Sign up" : 'Already have an account? Log in'}
        </button>
      </div>
    </div>
  );
}
