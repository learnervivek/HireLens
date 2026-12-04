import React from 'react';
import { AudioLines, ShieldCheck } from 'lucide-react';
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

export function AuthScreen({ authMode, authError, onSwitchMode, onSubmit }) {
  const isRegister = authMode === 'register';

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
              maxLength="254"
              required
              autoFocus={!isRegister}
            />
          </label>
          <label>
            Password
            <input
              name="password"
              type="password"
              autoComplete={isRegister ? 'new-password' : 'current-password'}
              placeholder={isRegister ? 'At least 10 characters' : 'Enter your password'}
              minLength="10"
              maxLength="256"
              required
            />
          </label>

          {authError && <p className="error-note" role="alert">{authError}</p>}

          <button type="submit" className="button primary auth-submit">
            {isRegister ? 'Create account' : 'Sign in'}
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
