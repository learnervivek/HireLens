import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  FileBarChart,
  History,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { clock, sample } from '../interview.js';
import { formatShortDate, initials } from '../lib/utils.js';
import { Badge, Button, Card, ConfirmDialog, EmptyState, Skeleton } from '../components/ui/index.js';

const PAGE_SIZE = 10;

export function PastInterviewsView({
  history,
  historyLoading = false,
  activeSession,
  initialPreset = null,
  onClearPreset,
  onOpenInterview,
  onOpenReport,
  onDeleteInterview,
  onNewInterview,
  onOpenDemo,
}) {
  const [queryInput, setQueryInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [dateFilter, setDateFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(1);
  const [pendingDelete, setPendingDelete] = useState(null);

  // Sync optional filter preset passed from Dashboard metric cards
  useEffect(() => {
    if (!initialPreset) return;
    setDateFilter(initialPreset.dateFilter ?? 'all');
    setStatusFilter(initialPreset.statusFilter ?? 'all');
    setRoleFilter(initialPreset.roleFilter ?? 'all');
    if (initialPreset.sortBy) setSortBy(initialPreset.sortBy);
    if (initialPreset.sortDir) setSortDir(initialPreset.sortDir);
    setPage(1);
    onClearPreset?.();
  }, [initialPreset, onClearPreset]);

  // Debounce candidate search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(queryInput);
      setPage(1);
    }, 180);
    return () => clearTimeout(timer);
  }, [queryInput]);

  const positions = useMemo(
    () => [...new Set(history.map(item => item.role).filter(Boolean))].sort(),
    [history],
  );

  const filtered = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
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

    const dir = sortDir === 'asc' ? 1 : -1;
    return [...matching].sort((a, b) => {
      if (sortBy === 'name') return dir * (a.name || '').localeCompare(b.name || '');
      if (sortBy === 'role') return dir * (a.role || '').localeCompare(b.role || '');
      if (sortBy === 'duration') return dir * ((a.elapsed || 0) - (b.elapsed || 0));
      if (sortBy === 'status') return dir * ((a.report ? 1 : 0) - (b.report ? 1 : 0));
      const aTs = new Date(a.updatedAt || a.createdAt || 0).getTime();
      const bTs = new Date(b.updatedAt || b.createdAt || 0).getTime();
      return dir * (aTs - bTs);
    });
  }, [history, debouncedQuery, roleFilter, dateFilter, statusFilter, sortBy, sortDir]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const paginated = useMemo(
    () => filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE),
    [filtered, currentPage],
  );

  const hasFilters = Boolean(queryInput || roleFilter !== 'all' || dateFilter !== 'all' || statusFilter !== 'all');

  function clearFilters() {
    setQueryInput('');
    setDebouncedQuery('');
    setRoleFilter('all');
    setDateFilter('all');
    setStatusFilter('all');
    setPage(1);
  }

  function toggleSort(column) {
    if (sortBy === column) {
      setSortDir(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortBy(column);
      setSortDir(column === 'name' || column === 'role' ? 'asc' : 'desc');
    }
    setPage(1);
  }

  function SortIcon({ col }) {
    if (sortBy !== col) return <ArrowUpDown size={12} className="sort-icon-idle" aria-hidden="true" />;
    return sortDir === 'asc'
      ? <ArrowUp size={12} aria-hidden="true" />
      : <ArrowDown size={12} aria-hidden="true" />;
  }

  const sortDropdownValue = `${sortBy}:${sortDir}`;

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
              value={queryInput}
              onChange={e => setQueryInput(e.target.value)}
              placeholder="Search candidates, positions, or prompts…"
              aria-label="Search candidates"
            />
            {queryInput && (
              <button
                type="button"
                className="icon-button"
                onClick={() => { setQueryInput(''); setDebouncedQuery(''); }}
                aria-label="Clear search"
              >
                <X size={13} />
              </button>
            )}
          </label>

          <select
            aria-label="Filter by position"
            value={roleFilter}
            onChange={e => { setRoleFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All positions</option>
            {positions.map(role => <option key={role} value={role}>{role}</option>)}
          </select>

          <select
            aria-label="Filter by date"
            value={dateFilter}
            onChange={e => { setDateFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All dates</option>
            <option value="7d">Last 7 days</option>
            <option value="30d">Last 30 days</option>
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            <option value="all">All statuses</option>
            <option value="report">Report ready</option>
            <option value="transcript">Transcript only</option>
          </select>

          <select
            aria-label="Sort interviews"
            value={sortDropdownValue}
            onChange={e => {
              const [col, dir] = e.target.value.split(':');
              setSortBy(col);
              setSortDir(dir);
              setPage(1);
            }}
          >
            <option value="date:desc">Newest first</option>
            <option value="date:asc">Oldest first</option>
            <option value="duration:desc">Longest duration</option>
            <option value="name:asc">Candidate A–Z</option>
          </select>

          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              Reset filters
            </Button>
          )}
        </div>

        {historyLoading ? (
          <div className="dash-skeleton-list" aria-label="Loading saved interviews">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="dash-skeleton-row">
                <Skeleton width="22%" height={16} />
                <Skeleton width="18%" height={14} />
                <Skeleton width="26%" height={14} />
                <Skeleton width="12%" height={18} radius={999} />
              </div>
            ))}
          </div>
        ) : history.length === 0 ? (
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
          <>
            <div className="table-wrap">
              <table className="hl-table">
                <thead>
                  <tr>
                    <th>
                      <button type="button" className="table-sort-btn" onClick={() => toggleSort('name')}>
                        Candidate <SortIcon col="name" />
                      </button>
                    </th>
                    <th>
                      <button type="button" className="table-sort-btn" onClick={() => toggleSort('role')}>
                        Position <SortIcon col="role" />
                      </button>
                    </th>
                    <th>Prompt</th>
                    <th>
                      <button type="button" className="table-sort-btn" onClick={() => toggleSort('date')}>
                        Date <SortIcon col="date" />
                      </button>
                    </th>
                    <th>
                      <button type="button" className="table-sort-btn" onClick={() => toggleSort('duration')}>
                        Duration <SortIcon col="duration" />
                      </button>
                    </th>
                    <th>
                      <button type="button" className="table-sort-btn" onClick={() => toggleSort('status')}>
                        Status <SortIcon col="status" />
                      </button>
                    </th>
                    <th className="align-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginated.map(item => (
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

            {filtered.length > PAGE_SIZE && (
              <div className="table-pagination">
                <span className="tabular text-secondary">
                  Showing {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length}
                </span>
                <div className="pagination-buttons">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                  >
                    <ChevronLeft size={14} /> Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  >
                    Next <ChevronRight size={14} />
                  </Button>
                </div>
              </div>
            )}
          </>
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
