import React from 'react';
import { ArrowUpRight, Download, FileBarChart, Loader2, Printer, Sparkles } from 'lucide-react';
import { CandidateReport } from '../components/CandidateReport.jsx';
import { ExportReportPdfButton } from '../components/ExportReportPdfButton.jsx';
import { formatShortDate, initials } from '../lib/utils.js';
import { clock } from '../interview.js';
import { Button, Card, EmptyState } from '../components/ui/index.js';

export function ReportPage({
  history,
  session,
  reportInterviewId,
  setReportInterviewId,
  reportState,
  onGenerate,
  onExport,
  onOpenInterview,
  onJumpToEntry,
  configured,
  onAnnounce,
}) {
  const selected = reportInterviewId === 'current'
    ? (session?.question ? session : history[0] ?? null)
    : history.find(item => item.id === reportInterviewId) ?? (reportInterviewId === session.id ? session : null);
  const report = selected?.report ?? null;
  const canGenerate = Boolean(selected?.entries?.some(entry => entry.source === 'tab'));
  const dateLabel = selected ? formatShortDate(selected.reportGeneratedAt || selected.updatedAt || selected.createdAt) : '—';

  return (
    <div className="page report-page">
      <header className="page-title no-print">
        <div>
          <h1>Candidate report</h1>
          <p>Structured evaluation grounded in the interview rubric and transcript.</p>
        </div>
        <div className="report-export-toolbar">
          <Button
            variant="secondary"
            disabled={!report || !selected}
            onClick={() => window.print()}
          >
            <Printer size={15} /> Print
          </Button>
          <Button
            variant="secondary"
            className="export"
            disabled={!report || !selected}
            onClick={() => onExport(selected, report)}
          >
            <Download size={15} /> Export Markdown
          </Button>
          <ExportReportPdfButton
            session={selected}
            report={report}
            disabled={!selected}
            onComplete={() => onAnnounce?.('PDF report downloaded')}
            onError={message => onAnnounce?.(message)}
          />
        </div>
      </header>

      <Card className="qa-context no-print" aria-label="Report context">
        <label>
          <span>Interview</span>
          <select
            aria-label="Interview for report"
            value={reportInterviewId}
            onChange={event => setReportInterviewId(event.target.value)}
          >
            {session?.question && <option value="current">Current scorecard · {session.name}</option>}
            {!session?.question && <option value="current">Select a saved interview</option>}
            {history.filter(item => item.id !== session.id).map(item => (
              <option key={item.id} value={item.id}>{item.name} · {item.role}</option>
            ))}
          </select>
        </label>

        {selected ? (
          <div className="qa-context-details">
            <span className="id-avatar">{initials(selected.name)}</span>
            <span>
              <strong>{selected.name}</strong>
              <small>{selected.role}</small>
            </span>
            <span className="qa-context-stat tabular">
              {selected.entries.length} segments · {clock(selected.elapsed)}
              {dateLabel !== '—' ? ` · ${dateLabel}` : ''}
            </span>
          </div>
        ) : (
          <p className="qa-context-empty">Choose a saved interview to review or generate a report.</p>
        )}

        <div className="report-action-row">
          <Button
            variant="primary"
            disabled={!selected || reportState.pending || !canGenerate || configured === false}
            onClick={() => onGenerate(selected)}
          >
            {reportState.pending ? (
              <><Loader2 size={15} className="spin" /> Generating…</>
            ) : (
              <><Sparkles size={15} /> {report ? 'Regenerate report' : 'Generate report'}</>
            )}
          </Button>
          {selected && onOpenInterview && (
            <Button variant="secondary" onClick={() => onOpenInterview(selected)}>
              Open interview <ArrowUpRight size={14} />
            </Button>
          )}
        </div>
      </Card>

      {configured === false && (
        <p className="error-note no-print" role="alert">Set GEMINI_API_KEY on the server to generate AI reports.</p>
      )}
      {reportState.error && <p className="error-note no-print" role="alert">{reportState.error}</p>}
      {!canGenerate && selected && (
        <p className="followup-message no-print">Add candidate answers to the transcript before generating a report.</p>
      )}

      {report && selected && (
        <CandidateReport session={selected} report={report} onJumpToEntry={onJumpToEntry} />
      )}

      {!report && !reportState.pending && (
        <Card className="report-placeholder no-print">
          <EmptyState
            icon={FileBarChart}
            title={selected ? 'Generate a candidate report' : 'No interview selected'}
            description={selected
              ? 'HireLens compares what the prompt asked for, what the candidate covered, and how they scored on each rubric criterion.'
              : 'Complete or open a saved interview with candidate transcript lines to generate a structured hiring report.'}
            action={selected && canGenerate ? (
              <Button
                variant="primary"
                disabled={reportState.pending || configured === false}
                onClick={() => onGenerate(selected)}
              >
                <Sparkles size={15} /> Generate report
              </Button>
            ) : null}
          />
        </Card>
      )}
    </div>
  );
}
