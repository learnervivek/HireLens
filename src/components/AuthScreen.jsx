import React, { useState } from 'react';
import { AudioLines, Loader2, ShieldCheck } from 'lucide-react';
import { ThemeToggle } from './ThemeToggle.jsx';

export function AuthLoading() {
  return (
    <div className="auth-screen">
      <div className="auth-card auth-loading-card">
        <div className="auth-brand">
          <span className="brand-icon" aria-hidden="true"><AudioLines size={18} strokeWidth={2.2} /></span>
          <span>HireLens</span>
        </div>
        <p className="auth-subtitle">Connecting to your workspace…</p>
      </div>
    </div>
  );
}

export function AuthScreen({ authMode, authError, authBusy = false, onSwitchMode, onSubmit }) {
  const isRegister = authMode === 'register';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [touchedEmail, setTouchedEmail] = useState(false);

  const emailInvalid = touchedEmail && email.trim().length > 0 && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  const passwordTooShort = isRegister && password.length > 0 && password.length < 10;

  return (
    <div className="auth-screen">
      <div className="auth-theme-bar">
        <ThemeToggle showLabel />
      </div>
      <section className="auth-card" aria-label={isRegister ? 'Create account' : 'Sign in'}>
        <div className="auth-brand">
          <span className="brand-icon" aria-hidden="true"><AudioLines size={18} strokeWidth={2.2} /></span>
          <span>HireLens</span>
        </div>

        <p className="auth-eyebrow">Private interview workspace</p>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Set up your account to save interview transcripts, rubrics, and candidate reports.'
            : 'Sign in to access your interviews, rubrics, and candidate reports.'}
        </p>

        <form className="hl-form" onSubmit={onSubmit}>
          {isRegister && (
            <label>
              Your name
              <input name="name" autoComplete="name" placeholder="Alex Morgan" maxLength="80" required autoFocus />
            </label>
          )}
          <label>
            Email address
            <input
              name="email"
              type="email"
              autoComplete="email"
              placeholder="alex@company.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              onBlur={() => setTouchedEmail(true)}
              maxLength="254"
              required
              autoFocus={!isRegister}
            />
            {emailInvalid && <small className="field-hint error">Enter a valid email address.</small>}
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 10 characters' : 'Enter your password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              minLength="10"
              maxLength="256"
              required
            />
            {isRegister && (
              <small className={`field-hint ${passwordTooShort ? 'warn' : password.length >= 10 ? 'good' : ''}`}>
                {password.length === 0
                  ? 'Minimum 10 characters'
                  : password.length < 10
                    ? `${10 - password.length} more character${10 - password.length === 1 ? '' : 's'} needed`
                    : 'Password length looks good'}
              </small>
            )}
          </label>

          {authError && <p className="error-note" role="alert">{authError}</p>}

          <button type="submit" className="button primary auth-submit" disabled={authBusy}>
            {authBusy
              ? <><Loader2 size={15} className="spin" /> {isRegister ? 'Creating account…' : 'Signing in…'}</>
              : (isRegister ? 'Create account' : 'Sign in')}
          </button>
        </form>

        <div className="auth-footer-links">
          <button type="button" className="auth-switch" onClick={onSwitchMode}>
            {isRegister ? 'Already have an account? Sign in' : 'New to HireLens? Create an account'}
          </button>
          <a className="auth-home text-button" href="/">← Back to home</a>
        </div>
      </section>

      <p className="auth-storage">
        <ShieldCheck size={14} aria-hidden="true" />
        <span>Interviews and reports are scoped to your account</span>
      </p>
    </div>
  );
}
