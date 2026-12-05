import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Clock,
  FileBarChart,
  Mic,
  Plus,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { clock } from '../interview.js';
import { formatShortDate, getGreeting, initials } from '../lib/utils.js';
import { Badge, Button, Card, CardHeader, EmptyState, Skeleton } from '../components/ui/index.js';

export function DashboardView({
  user,
  history,
  historyLoading = false,
  session,
  onNewInterview,
  onOpenInterview,
  onOpenReport,
  onOpenDemo,
  onOpenHistory,
  onOpenAsk,
}) {
  const [recentQuery, setRecentQuery] = useState('');
  const [recentStatus, setRecentStatus] = useState('all');

  const stats = useMemo(() => {
    const total = history.length;
    const now = Date.now();
    const weekMs = 7 * 24 * 60 * 60 * 1000;
    const thisWeek = history.filter(item => {
      const ts = item.updatedAt || item.createdAt;
      if (!ts) return false;
      return now - new Date(ts).getTime() <= weekMs;
    }).length;
    const reports = history.filter(item => Boolean(item.report)).length;
    const totalSeconds = history.reduce((sum, item) => sum + (Number(item.elapsed) || 0), 0);
    const avgDuration = total > 0 ? clock(Math.round(totalSeconds / total)) : '—';
    return { total, thisWeek, reports, avgDuration };
  }, [history]);

  const recentInterviews = useMemo(() => {
    const q = recentQuery.trim().toLowerCase();
    return history
      .filter(item => {
        if (recentStatus === 'report' && !item.report) return false;
        if (recentStatus === 'transcript' && item.report) return false;
        if (q && !`${item.name} ${item.role}`.toLowerCase().includes(q)) return false;
        return true;
      })
      .slice(0, 6);
  }, [history, recentQuery, recentStatus]);

  const recentActivity = useMemo(() => {
    const events = [];
    for (const item of history.slice(0, 8)) {
      if (item.report) {
        events.push({
          id: `rep-${item.id}`,
          type: 'report',
          title: `Report generated for ${item.name}`,
          meta: `${item.role} · Score ${item.report.overallScore}/100`,
          time: item.reportGeneratedAt || item.updatedAt || item.createdAt,
          interview: item,
        });
      }
      events.push({
        id: `int-${item.id}`,
        type: 'interview',
        title: `Interview saved: ${item.name}`,
        meta: `${item.role} · ${item.entries?.length ?? 0} transcript segments`,
        time: item.updatedAt || item.createdAt,
        interview: item,
      });
    }
    return events
      .sort((a, b) => new Date(b.time || 0).getTime() - new Date(a.time || 0).getTime())
      .slice(0, 6);
  }, [history]);

  const hasCurrentDraft = session && session.status !== 'idle' && !session.demo;
  const greeting = getGreeting();

  const metricCards = [
    { label: 'Total interviews', value: stats.total, hint: 'View all', preset: {} },
    { label: 'Interviews this week', value: stats.thisWeek, hint: 'Last 7 days', preset: { dateFilter: '7d' } },
    { label: 'Reports generated', value: stats.reports, hint: 'Filter reports', preset: { statusFilter: 'report' } },
    { label: 'Avg. interview duration', value: stats.avgDuration, hint: 'Sort by duration', preset: { sortBy: 'duration', sortDir: 'desc' } },
  ];

  return (
    <div className="page dashboard-page">
      <header className="page-title">
        <div>
          <h1>{greeting}, {user.name}</h1>
          <p>Manage your interviews and review candidate insights.</p>
        </div>
        <div className="page-title-actions">
          {hasCurrentDraft && (
            <Button variant="secondary" onClick={() => onOpenInterview(session)}>
              Resume {session.name || 'interview'}
            </Button>
          )}
          <Button variant="primary" onClick={onNewInterview}>
            <Plus size={16} strokeWidth={2} />
            New Interview
          </Button>
        </div>
      </header>

      <section className="dash-overview" aria-label="Overview">
        {metricCards.map(metric => (
          <button
            key={metric.label}
            type="button"
            className="dash-stat dash-stat-btn"
            onClick={() => onOpenHistory(metric.preset)}
            title={`${metric.label} — ${metric.hint}`}
          >
            <span className="dash-stat-head">
              <span className="dash-stat-label">{metric.label}</span>
              <ArrowUpRight size={13} className="dash-stat-arrow" aria-hidden="true" />
            </span>
            {historyLoading ? (
              <Skeleton width={56} height={28} />
            ) : (
              <strong className="dash-stat-value tabular">{metric.value}</strong>
            )}
          </button>
        ))}
      </section>

      {historyLoading ? (
        <Card className="dash-loading-card">
          <div className="dash-skeleton-list" aria-label="Loading interviews">
            {[1, 2, 3].map(n => (
              <div key={n} className="dash-skeleton-row">
                <Skeleton width="28%" height={16} />
                <Skeleton width="22%" height={14} />
                <Skeleton width="14%" height={14} />
                <Skeleton width="12%" height={18} radius={999} />
              </div>
            ))}
          </div>
        </Card>
      ) : history.length === 0 ? (
        <Card className="dash-empty-card">
          <EmptyState
            icon={Mic}
            title="No interviews yet."
            description="Start your first interview to capture conversations and generate structured insights."
            action={
              <>
                <Button variant="primary" onClick={onNewInterview}>
                  <Plus size={16} strokeWidth={2} />
                  New Interview
                </Button>
                <Button variant="secondary" onClick={onOpenDemo}>
                  Open demo session
                </Button>
              </>
            }
          />
        </Card>
      ) : (
        <div className="dash-grid">
          <Card className="dash-recent-card">
            <CardHeader
              title="Recent interviews"
              description="Open a saved transcript or review its candidate evaluation."
              action={
                <Button variant="ghost" size="sm" onClick={() => onOpenHistory({})}>
                  View all <ArrowRight size={14} />
                </Button>
              }
            />
            <div className="dash-recent-tools">
              <label className="search-field dash-recent-search">
                <Search size={14} aria-hidden="true" />
                <input
                  type="search"
                  value={recentQuery}
                  onChange={e => setRecentQuery(e.target.value)}
                  placeholder="Filter recent candidates…"
                  aria-label="Filter recent interviews"
                />
                {recentQuery && (
                  <button type="button" className="icon-button" onClick={() => setRecentQuery('')} aria-label="Clear filter">
                    <X size={13} />
                  </button>
                )}
              </label>
              <select
                aria-label="Filter recent status"
                className="dash-status-select"
                value={recentStatus}
                onChange={e => setRecentStatus(e.target.value)}
              >
                <option value="all">All statuses</option>
                <option value="report">Report ready</option>
                <option value="transcript">Transcript saved</option>
              </select>
            </div>
            {recentInterviews.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No matching recent interviews"
                description="Try clearing the search or status filter."
                action={<Button size="sm" onClick={() => { setRecentQuery(''); setRecentStatus('all'); }}>Reset filter</Button>}
              />
            ) : (
              <div className="table-wrap">
                <table className="hl-table">
                  <thead>
                    <tr>
                      <th>Candidate</th>
                      <th>Position</th>
                      <th>Date</th>
                      <th>Duration</th>
                      <th>Status</th>
                      <th className="align-right">Report</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentInterviews.map(item => (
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
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => onOpenReport(item.id)}
                          >
                            {item.report ? 'View report' : 'Generate'}
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Card>

          <div className="dash-side">
            <Card className="dash-activity-card">
              <CardHeader
                title="Recent activity"
                description="Latest recorded sessions and evaluations."
              />
              <ul className="activity-list">
                {recentActivity.map(event => (
                  <li key={event.id} className="activity-item">
                    <span className={`activity-icon ${event.type}`} aria-hidden="true">
                      {event.type === 'report' ? <FileBarChart size={14} /> : <Clock size={14} />}
                    </span>
                    <div className="activity-copy">
                      <button
                        type="button"
                        className="activity-link"
                        onClick={() => (event.type === 'report' ? onOpenReport(event.interview.id) : onOpenInterview(event.interview))}
                      >
                        {event.title}
                      </button>
                      <small>{event.meta}{event.time ? ` · ${formatShortDate(event.time)}` : ''}</small>
                    </div>
                  </li>
                ))}
              </ul>
            </Card>

            <Card className="dash-next-card">
              <CardHeader title="Quick actions" />
              <div className="quick-actions">
                <button type="button" className="quick-action-row" onClick={onNewInterview}>
                  <Plus size={16} />
                  <span>
                    <strong>Start a live interview</strong>
                    <small>Set candidate details and rubric</small>
                  </span>
                </button>
                <button type="button" className="quick-action-row" onClick={() => onOpenAsk(history[0]?.id || '')}>
                  <Sparkles size={16} />
                  <span>
                    <strong>Ask AI about a candidate</strong>
                    <small>Query transcripts with cited quotes</small>
                  </span>
                </button>
                <button type="button" className="quick-action-row" onClick={onOpenDemo}>
                  <Users size={16} />
                  <span>
                    <strong>Explore sample interview</strong>
                    <small>Review Jordan Lee’s scorecard</small>
                  </span>
                </button>
              </div>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}
