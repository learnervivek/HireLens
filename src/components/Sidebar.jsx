import React from 'react';
import {
  AudioLines,
  CircleHelp,
  FileBarChart,
  History,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Radio,
  Settings,
  Sparkles,
} from 'lucide-react';
import { initials } from '../lib/utils.js';

export function Sidebar({
  view,
  setView,
  user,
  onSignOut,
  onHelp,
  onNewInterview,
  hasActiveSession,
  sessionActive,
  collapsed,
  onToggleCollapse,
}) {
  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, onClick: () => setView('dashboard') },
    ...(hasActiveSession ? [{
      id: 'workspace',
      label: 'Interview room',
      icon: Radio,
      live: sessionActive,
      onClick: () => setView('workspace'),
    }] : []),
    { id: 'new', label: 'New Interview', icon: Plus, onClick: onNewInterview, active: false },
    { id: 'history', label: 'Past Interviews', icon: History, onClick: () => setView('history') },
    { id: 'report', label: 'Candidate Reports', icon: FileBarChart, onClick: () => setView('report') },
    { id: 'ask', label: 'Ask AI', icon: Sparkles, onClick: () => setView('ask') },
    { id: 'settings', label: 'Settings', icon: Settings, onClick: () => setView('settings') },
  ];

  return (
    <aside className={`sidebar ${collapsed ? 'is-collapsed' : ''}`} aria-label="Application navigation">
      <div className="sidebar-top">
        <a className="brand" href="/" aria-label="HireLens home" data-tooltip={collapsed ? 'HireLens' : undefined}>
          <span className="brand-icon" aria-hidden="true">
            <AudioLines size={18} strokeWidth={2.2} />
          </span>
          <span className="brand-text">HireLens</span>
        </a>
        <button
          type="button"
          className="icon-button sidebar-collapse-btn"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={16} strokeWidth={1.8} /> : <PanelLeftClose size={16} strokeWidth={1.8} />}
        </button>
      </div>

      <nav aria-label="Workspace">
        {navItems.map(item => {
          const Icon = item.icon;
          const isCurrent = item.active !== false && view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isCurrent ? 'current' : ''} ${item.live ? 'is-live' : ''}`.trim()}
              onClick={item.onClick}
              aria-current={isCurrent ? 'page' : undefined}
              aria-label={item.label}
              title={collapsed ? item.label : undefined}
              data-tooltip={collapsed ? item.label : undefined}
            >
              <Icon size={17} strokeWidth={1.85} aria-hidden="true" />
              <span className="nav-label">{item.label}</span>
              {item.live && <span className="nav-live-dot" aria-label="Live recording" />}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="nav-item"
          onClick={onHelp}
          aria-label="Capture guide"
          title={collapsed ? 'Capture guide' : undefined}
          data-tooltip={collapsed ? 'Capture guide' : undefined}
        >
          <CircleHelp size={17} strokeWidth={1.85} aria-hidden="true" />
          <span className="nav-label">Capture guide</span>
        </button>

        <div className="workspace-profile">
          <button
            type="button"
            className="profile-trigger"
            onClick={() => setView('settings')}
            aria-label="Account settings"
            title={collapsed ? `${user.name} · Account settings` : 'Account settings'}
            data-tooltip={collapsed ? `${user.name} · Account settings` : undefined}
          >
            <span className="profile-avatar" aria-hidden="true">{initials(user.name)}</span>
            <span className="account-name">
              <strong>{user.name}</strong>
              <small>{user.email}</small>
            </span>
          </button>
          <button
            type="button"
            className="icon-button logout-button"
            onClick={onSignOut}
            aria-label="Logout"
            title="Logout"
            data-tooltip={collapsed ? 'Logout' : undefined}
          >
            <LogOut size={15} strokeWidth={1.85} />
          </button>
        </div>
      </div>
    </aside>
  );
}
