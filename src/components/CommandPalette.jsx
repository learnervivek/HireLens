import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileBarChart,
  History,
  LayoutDashboard,
  Moon,
  Plus,
  Search,
  Settings,
  Sparkles,
  Sun,
} from 'lucide-react';
import { useTheme } from '../lib/theme.js';

export function CommandPalette({
  open,
  onClose,
  history,
  hasActiveSession,
  activeSessionRunning,
  onNavigate,
  onNewInterview,
  onOpenInterview,
  onOpenGuide,
}) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef(null);
  const { resolvedTheme, toggleTheme } = useTheme();

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIndex(0);
    inputRef.current?.focus();
    const id = requestAnimationFrame(() => inputRef.current?.focus());
    function handleWindowEscape(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    }
    window.addEventListener('keydown', handleWindowEscape);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('keydown', handleWindowEscape);
    };
  }, [open, onClose]);

  const commands = useMemo(() => {
    const base = [
      { id: 'nav-dashboard', group: 'Navigation', label: 'Go to Dashboard', icon: LayoutDashboard, run: () => onNavigate('dashboard') },
      ...(hasActiveSession ? [{
        id: 'nav-room', group: 'Navigation', label: 'Open Interview room', icon: ArrowRight, run: () => onNavigate('workspace'),
      }] : []),
      { id: 'nav-history', group: 'Navigation', label: 'Go to Past Interviews', icon: History, run: () => onNavigate('history') },
      { id: 'nav-report', group: 'Navigation', label: 'Go to Candidate Reports', icon: FileBarChart, run: () => onNavigate('report') },
      { id: 'nav-ask', group: 'Navigation', label: 'Go to Ask AI', icon: Sparkles, run: () => onNavigate('ask') },
      { id: 'nav-settings', group: 'Navigation', label: 'Go to Settings', icon: Settings, run: () => onNavigate('settings') },
      ...(!activeSessionRunning ? [{
        id: 'act-new', group: 'Actions', label: 'Start New Interview', icon: Plus, run: onNewInterview,
      }] : []),
      {
        id: 'act-theme',
        group: 'Actions',
        label: resolvedTheme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode',
        icon: resolvedTheme === 'dark' ? Sun : Moon,
        run: toggleTheme,
      },
      { id: 'act-guide', group: 'Actions', label: 'Open Capture Guide & Shortcuts', icon: Search, run: onOpenGuide },
      ...history.slice(0, 8).map(item => ({
        id: `int-${item.id}`,
        group: 'Saved Interviews',
        label: `${item.name} · ${item.role}`,
        icon: History,
        run: () => onOpenInterview(item),
      })),
    ];

    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter(cmd => `${cmd.group} ${cmd.label}`.toLowerCase().includes(q));
  }, [query, history, hasActiveSession, activeSessionRunning, resolvedTheme, onNavigate, onNewInterview, onOpenInterview, onOpenGuide, toggleTheme]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  function runCommand(cmd) {
    if (!cmd) return;
    onClose();
    cmd.run();
  }

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(prev => (commands.length ? (prev + 1) % commands.length : 0));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(prev => (commands.length ? (prev - 1 + commands.length) % commands.length : 0));
    } else if (event.key === 'Enter' && commands[activeIndex]) {
      event.preventDefault();
      runCommand(commands[activeIndex]);
    }
  }

  return (
    <div className="cmd-backdrop" role="presentation" onClick={event => { if (event.target === event.currentTarget) onClose(); }}>
      <div className="cmd-dialog" role="dialog" aria-modal="true" aria-label="Command palette" onKeyDown={handleKeyDown}>
        <div className="cmd-input-row">
          <Search size={16} aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Jump to a page, interview, or action…"
            aria-label="Search commands and interviews"
          />
          <kbd className="cmd-kbd">Esc</kbd>
        </div>

        <div className="cmd-list" role="listbox" aria-label="Command results">
          {commands.length === 0 ? (
            <p className="cmd-empty">No matching commands or interviews.</p>
          ) : (
            commands.map((cmd, idx) => {
              const Icon = cmd.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={cmd.id}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  className={`cmd-item ${isSelected ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                  onClick={() => runCommand(cmd)}
                >
                  <Icon size={15} aria-hidden="true" />
                  <span className="cmd-item-label">{cmd.label}</span>
                  <span className="cmd-item-group">{cmd.group}</span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
