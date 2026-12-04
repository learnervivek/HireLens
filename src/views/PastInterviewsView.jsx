import React, { useMemo, useState } from 'react';
import { ArrowUpRight, FileBarChart, History, Plus, Search, Trash2 } from 'lucide-react';
import { clock, sample } from '../interview.js';
import { formatShortDate, initials } from '../lib/utils.js';
import { Badge, Button, Card, ConfirmDialog, EmptyState } from '../components/ui/index.js';

export function PastInterviewsView({
  history,
  activeSession,
  onOpenInterview,
  onOpenReport,
  onDeleteInterview,
  onNewInterview,
  onOpenDemo,
}) {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [pendingDelete, setPendingDelete] = useState(null);

  const positions = useMemo(
    () => [...new Set(history.map(item => item.role).filter(Boolean))].sort(),
    [history],
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const matching = history.filter(item => {
      if (q) {
        const hay = `${item.name} ${item.role} ${item.question}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (roleFilter !== 'all' && item.role !== roleFilter) return false;
      if (statusFilter === 'report' && !item.report) return false;
      if (statusFilter === 'transcript' && item.report) return false;
      if (dateFilter !== 'all') {
        const ts = item.updatedAt || item.createdAt;
        if (!ts) return false;
        const ageDays = (now - new Date(ts).getTime()) / dayMs;
        if (dateFilter === '7d' && ageDays > 7) return false;
        if (dateFilter === '30d' && ageDays > 30) return false;
      }
      return true;
    });

    return [...matching].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.updatedAt || a.createdAt || 0) - new Date(b.updatedAt || b.createdAt || 0);
      }
      if (sortBy === 'duration') return (b.elapsed || 0) - (a.elapsed || 0);
      if (sortBy === 'name') return (a.name || '').localeCompare(b.name || '');
      return new Date(b.updatedAt || b.createdAt || 0) - new Date(a.updatedAt || a.createdAt || 0);
    });
  }, [history, query, roleFilter, dateFilter, statusFilter, sortBy]);

  const hasFilters = Boolean(query || roleFilter !== 'all' || dateFilter !== 'all' || statusFilter !== 'all');

  function clearFilters() {
    setQuery('');
    setRoleFilter('all');
    setDateFilter('all');
    setStatusFilter('all');
  }

  return (
    <div className="page history-page">
      <header className="page-title">
        <div>
          <h1>Past interviews</h1>
          <p>Search saved interviews, reopen scorecards, or inspect candidate reports.</p>
        </div>
        <div className="page-title-actions">
          {history.length > 0 && (
            <Button variant="secondary" onClick={() => onOpenDemo({ ...sample })}>
              Open demo session
            </Button>
          )}
          <Button variant="primary" onClick={onNewInterview} disabled={activeSession}>
            <Plus size={16} /> New Interview
          </Button>
        </div>
      </header>

      <Card className="history-card">
        <div className="history-toolbar" role="search" aria-label="Filter interviews">
          <label className="search-field history-search">
            <Search size={15} aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="Search candidates, positions, or prompts…"
              aria-label="Search candidates"
            />
          </label>

          <select aria-label="Filter by position" value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="all">All positions</option>
            {positions.map(role => <option key={role} value={role}>{role}</option>)}
          </select>

          <select aria-label="Filter by date" value={dateFilter} onChange={e => setDateFilter(e.target.value)}>
            <option value="all">All dates</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <select aria-label="Filter by status" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="report">Report ready</option>
            <option value="transcript">Transcript only</option>
          </select>

          <select aria-label="Sort interviews" value={sortBy} onChange={e => setSortBy(e.target.value)}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="duration">Longest duration</option>
            <option value="name">Candidate A–Z</option>
          </select>
        </div>

        {history.length === 0 ? (
          <EmptyState
            icon={History}
            title="No saved interviews yet"
            description="Completed interviews are saved to your account automatically. Start a new interview or explore the sample session."
            action={
              <>
                <Button variant="primary" onClick={onNewInterview} disabled={activeSession}>
                  <Plus size={15} /> New Interview
                </Button>
                <Button variant="secondary" onClick={() => onOpenDemo({ ...sample })}>
                  Open demo session
                </Button>
              </>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No interviews match your filters"
            description="Try adjusting your search query or clearing active filters."
            action={hasFilters ? <Button variant="secondary" onClick={clearFilters}>Clear filters</Button> : null}
          />
        ) : (
          <div className="table-wrap">
            <table className="hl-table">
              <thead>
                <tr>
                  <th>Candidate</th>
                  <th>Position</th>
                  <th>Prompt</th>
                  <th>Date</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th className="align-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(item => (
                  <tr key={item.id}>
                    <td>
                      <button
                        type="button"
                        className="table-link-cell"
                        onClick={() => onOpenInterview(item)}
                      >
                        <span className="id-avatar sm">{initials(item.name)}</span>
                        <strong>{item.name}</strong>
                      </button>
                    </td>
                    <td className="text-secondary">{item.role}</td>
                    <td className="table-prompt-cell text-secondary" title={item.question}>
                      {item.question}
                    </td>
                    <td className="text-secondary tabular">{formatShortDate(item.updatedAt || item.createdAt)}</td>
                    <td className="text-secondary tabular">{clock(item.elapsed)}</td>
                    <td>
                      {item.report ? (
                        <Badge tone="success" dot>Report ready</Badge>
                      ) : (
                        <Badge tone="neutral">Transcript saved</Badge>
                      )}
                    </td>
                    <td className="align-right">
                      <div className="table-actions">
                        <Button variant="ghost" size="sm" onClick={() => onOpenInterview(item)}>
                          Open <ArrowUpRight size={13} />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => onOpenReport(item.id)}>
                          <FileBarChart size={13} /> Report
                        </Button>
                        <button
                          type="button"
                          className="icon-button table-delete-btn"
                          aria-label={`Delete interview ${item.name}`}
                          onClick={() => setPendingDelete(item)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete saved interview?"
        description={`Permanently delete ${pendingDelete?.name || 'this candidate'}’s transcript, highlights, and report? This cannot be undone.`}
        confirmLabel="Delete interview"
        onCancel={() => setPendingDelete(null)}
        onConfirm={() => {
          if (pendingDelete) void onDeleteInterview(pendingDelete.id);
          setPendingDelete(null);
        }}
      />
    </div>
  );
}
