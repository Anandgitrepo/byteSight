import { useState } from 'react';
import { Code2, Sparkles, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import styles from './AuthModal.module.css';

export default function AuthModal() {
  const { authModalOpen, setAuthModalOpen, login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!authModalOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      setName('');
      setEmail('');
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setEmail('demo@bytesight.dev');
    setPassword('bytesight123');
    setError('');
  };

  return (
    <div className={styles.backdrop} onClick={() => setAuthModalOpen(false)}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          className={styles.closeBtn}
          onClick={() => setAuthModalOpen(false)}
          aria-label="Close modal"
        >
          <X size={18} />
        </button>

        <div className={styles.header}>
          <div className={styles.iconWrap}>
            <Code2 size={22} />
          </div>
          <h2>{mode === 'login' ? 'Welcome back to ByteSight' : 'Create your ByteSight account'}</h2>
          <p>Sync your LeetCode problem statuses, personal notes, and watched lectures.</p>
        </div>

        <div className={styles.tabs}>
          <button
            type="button"
            className={`${styles.tab} ${mode === 'login' ? styles.activeTab : ''}`}
            onClick={() => {
              setMode('login');
              setError('');
            }}
          >
            Sign In
          </button>
          <button
            type="button"
            className={`${styles.tab} ${mode === 'register' ? styles.activeTab : ''}`}
            onClick={() => {
              setMode('register');
              setError('');
            }}
          >
            Register
          </button>
        </div>

        <form onSubmit={handleSubmit} className={styles.form}>
          {mode === 'register' && (
            <label className={styles.field}>
              <span>Full Name</span>
              <input
                type="text"
                className="input-field"
                placeholder="Alex Rivera"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                minLength={2}
              />
            </label>
          )}

          <label className={styles.field}>
            <span>Email Address</span>
            <input
              type="email"
              className="input-field"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>

          <label className={styles.field}>
            <span>Password</span>
            <input
              type="password"
              className="input-field"
              placeholder="At least 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </label>

          {error && <div className={styles.error}>{error}</div>}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? 'Please wait...'
              : mode === 'login'
              ? 'Sign In to ByteSight'
              : 'Create Account'}
          </button>

          {mode === 'login' && (
            <button
              type="button"
              className={`btn btn-secondary ${styles.demoBtn}`}
              onClick={fillDemoCredentials}
            >
              <Sparkles size={15} />
              <span>Use Demo Account (demo@bytesight.dev)</span>
            </button>
          )}
        </form>
      </div>
    </div>
  );
}
