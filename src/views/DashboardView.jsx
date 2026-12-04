import React, { useMemo } from 'react';
import {
  ArrowRight,
  Clock,
  FileBarChart,
  Mic,
  Plus,
  Sparkles,
  Users,
} from 'lucide-react';
import { clock } from '../interview.js';
import { formatShortDate, getGreeting, initials } from '../lib/utils.js';
import { Badge, Button, Card, CardHeader, EmptyState } from '../components/ui/index.js';

export function DashboardView({
  user,
  history,
  session,
  onNewInterview,
  onOpenInterview,
  onOpenReport,
  onOpenDemo,
  onOpenHistory,
  onOpenAsk,
}) {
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

  const recentInterviews = history.slice(0, 6);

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
        <div className="dash-stat">
          <span className="dash-stat-label">Total interviews</span>
          <strong className="dash-stat-value tabular">{stats.total}</strong>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-label">Interviews this week</span>
          <strong className="dash-stat-value tabular">{stats.thisWeek}</strong>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-label">Reports generated</span>
          <strong className="dash-stat-value tabular">{stats.reports}</strong>
        </div>
        <div className="dash-stat">
          <span className="dash-stat-label">Avg. interview duration</span>
          <strong className="dash-stat-value tabular">{stats.avgDuration}</strong>
        </div>
      </section>

      {history.length === 0 ? (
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
                <Button variant="ghost" size="sm" onClick={onOpenHistory}>
                  View all <ArrowRight size={14} />
                </Button>
              }
            />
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
