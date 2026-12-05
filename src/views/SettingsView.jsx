import React from 'react';
import { CheckCircle2, CircleAlert, Database, Laptop, Mic, Monitor, Moon, ShieldCheck, Sun } from 'lucide-react';
import { rubric } from '../interview.js';
import { useTheme } from '../lib/theme.js';
import { Badge, Button, Card, CardHeader } from '../components/ui/index.js';

export function SettingsView({ user, configured, onOpenGuide, onSignOut, onAnnounce }) {
  const { preference, setTheme } = useTheme();
  const themes = [
    { id: 'light', label: 'Light', icon: Sun },
    { id: 'dark', label: 'Dark', icon: Moon },
    { id: 'system', label: 'System', icon: Laptop },
  ];

  function handleThemeChange(id, label) {
    setTheme(id);
    onAnnounce?.(`Theme updated to ${label}`);
  }

  return (
    <div className="page settings-page">
      <header className="page-title">
        <div>
          <h1>Settings</h1>
          <p>Account details, appearance, server integration status, and browser audio setup.</p>
        </div>
      </header>

      <div className="settings-grid">
        <Card className="settings-wide">
          <CardHeader
            title="Appearance"
            description="Choose a light, dark, or system-matched workspace theme."
          />
          <div className="settings-body">
            <div className="theme-segmented" role="radiogroup" aria-label="Theme preference">
              {themes.map(option => {
                const Icon = option.icon;
                const selected = preference === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`theme-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => handleThemeChange(option.id, option.label)}
                  >
                    <Icon size={15} aria-hidden="true" />
                    <span>{option.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </Card>
        <Card>
          <CardHeader
            title="Account"
            description="Your interviews, rubrics, and Q&A threads are private to this account."
            icon={ShieldCheck}
            iconTone="primary"
          />
          <div className="settings-body">
            <dl className="settings-list">
              <div>
                <dt>Name</dt>
                <dd>{user.name}</dd>
              </div>
              <div>
                <dt>Email</dt>
                <dd>{user.email}</dd>
              </div>
              <div>
                <dt>Storage</dt>
                <dd>
                  <Badge tone="success" dot>MongoDB connected</Badge>
                </dd>
              </div>
            </dl>
            <div className="settings-actions">
              <Button variant="secondary" onClick={onSignOut}>Sign out</Button>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="AI & Transcription"
            description="Gemini API powers live speech-to-text, rubric coverage, reports, and Ask AI."
            icon={Database}
            iconTone={configured ? 'success' : 'warning'}
          />
          <div className="settings-body">
            <dl className="settings-list">
              <div>
                <dt>Gemini API key</dt>
                <dd>
                  {configured === null ? (
                    <Badge tone="neutral">Checking…</Badge>
                  ) : configured ? (
                    <Badge tone="success" dot>
                      <CheckCircle2 size={12} /> Configured on server
                    </Badge>
                  ) : (
                    <Badge tone="warning" dot>
                      <CircleAlert size={12} /> Not configured
                    </Badge>
                  )}
                </dd>
              </div>
              <div>
                <dt>Audio capture</dt>
                <dd>Desktop Chrome or Edge (Microphone + Shared Tab Audio)</dd>
              </div>
            </dl>
            <div className="settings-actions">
              <Button variant="secondary" onClick={onOpenGuide}>Open capture guide</Button>
            </div>
          </div>
        </Card>

        <Card className="settings-wide">
          <CardHeader
            title="Default interview rubric"
            description="Starter criteria preloaded when creating a new interview. You can customize or generate a tailored rubric per role."
          />
          <div className="settings-body">
            <div className="table-wrap">
              <table className="hl-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Criterion</th>
                  </tr>
                </thead>
                <tbody>
                  {rubric.map(item => (
                    <tr key={item.id}>
                      <td><Badge tone="neutral">{item.group}</Badge></td>
                      <td>{item.label}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>

        <Card className="settings-wide">
          <CardHeader
            title="Browser permissions"
            description="HireLens requests audio permissions only when you click Connect inside the Interview Room."
          />
          <div className="settings-body permission-notes">
            <div className="permission-row">
              <Mic size={17} />
              <div>
                <strong>Microphone (Interviewer)</strong>
                <p>Captures your voice locally via Web Audio API with echo cancellation enabled.</p>
              </div>
            </div>
            <div className="permission-row">
              <Monitor size={17} />
              <div>
                <strong>Browser tab (Candidate)</strong>
                <p>Uses Chrome or Edge tab sharing. Choose the meeting tab and check “Share tab audio” so no meeting bot is required.</p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
