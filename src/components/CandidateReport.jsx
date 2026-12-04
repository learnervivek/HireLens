import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  Bookmark,
  CheckCircle2,
  Flag,
  Info,
  Lightbulb,
  Target,
  TrendingUp,
} from 'lucide-react';
import { clock } from '../interview.js';
import { recommendationLabels, RUBRIC_SCORE_MAX } from '../lib/report.js';
import { formatShortDate } from '../lib/utils.js';
import { Badge, Card, CardHeader } from './ui/index.js';
import { ScoreBar } from './ScoreBar.jsx';
import { ScoreRing } from './ScoreRing.jsx';

const recommendationTone = {
  strong_hire: 'success',
  hire: 'success',
  lean_hire: 'warning',
  no_hire: 'danger',
  insufficient_data: 'neutral',
};

export function CandidateReport({ session, report, onJumpToEntry, compact = false }) {
  if (!report) return null;

  const recLabel = recommendationLabels[report.recommendation] ?? report.recommendation;
  const recTone = recommendationTone[report.recommendation] ?? 'neutral';
  const strongHighlights = (report.highlights ?? []).filter(item => item.type === 'strong');
  const flagHighlights = (report.highlights ?? []).filter(item => item.type === 'flag');
  const reportDate = formatShortDate(report.generatedAt || session.reportGeneratedAt || session.updatedAt || session.createdAt);

  return (
    <div className={`report-layout ${compact ? 'compact' : ''}`}>
      {/* 1 & 2. Executive Summary + Overall Assessment */}
      <Card className="report-hero">
        <div className="report-hero-grid">
          <div className="report-hero-copy">
            <div className="report-eyebrow-row">
              <span className="report-eyebrow">Candidate evaluation report</span>
              <Badge tone={recTone} dot>AI recommendation: {recLabel}</Badge>
            </div>
            <h2>{session.name}</h2>
            <p className="report-meta">
              {session.role}
              <span className="meta-sep">·</span>
              <span className="tabular">{clock(session.elapsed)}</span>
              {reportDate !== '—' && (
                <>
                  <span className="meta-sep">·</span>
                  <span>{reportDate}</span>
                </>
              )}
            </p>
            {session.question && <p className="report-prompt"><strong>Prompt:</strong> {session.question}</p>}
            <div className="report-summary-block">
              <h3>Executive summary</h3>
              <p className="report-summary">{report.summary}</p>
            </div>
          </div>
          <div className="report-score-aside">
            <ScoreRing score={report.overallScore} label="Overall" />
            <span className="report-decision-note">
              <Info size={13} aria-hidden="true" />
              AI decision support — final hiring decision stays with the team.
            </span>
          </div>
        </div>
      </Card>

      {/* 3. Skill-wise Evaluation */}
      <Card className="report-panel">
        <CardHeader
          title="Skill-wise evaluation"
          description="AI assessment per rubric criterion alongside direct transcript evidence."
          icon={TrendingUp}
          iconTone="primary"
        />
        <div className="report-skill-grid">
          {report.rubricAssessment.map(row => {
            const entry = row.entryId ? session.entries?.find(item => item.id === row.entryId) : null;
            return (
              <div key={row.criterionId} className="report-skill-row">
                <ScoreBar
                  label={`${row.group} · ${row.label}`}
                  score={row.score}
                  status={row.status}
                  maxScore={RUBRIC_SCORE_MAX}
                />
                {(row.evidence || row.notes || entry) && (
                  <div className="report-skill-meta">
                    {row.evidence && (
                      <blockquote className="report-quote">
                        <span className="evidence-tag">Transcript quote</span>
                        “{row.evidence}”
                      </blockquote>
                    )}
                    {row.notes && <p className="report-ai-note">{row.notes}</p>}
                    {entry && onJumpToEntry && (
                      <button
                        type="button"
                        className="pin-jump-link"
                        onClick={() => onJumpToEntry(entry.id)}
                      >
                        Jump to transcript @ <span className="tabular">{clock(entry.time)}</span>
                        <ArrowUpRight size={12} />
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {/* 4 & 5. Strong Signals and Red Flags */}
      <div className="report-columns">
        <Card className="report-panel">
          <CardHeader
            title="Strong signals"
            description="Positive indicators and strengths observed."
            icon={CheckCircle2}
            iconTone="success"
          />
          <div className="report-section-body">
            <BulletList items={report.strengths} empty="No strengths recorded." />
            {!!strongHighlights.length && (
              <div className="report-highlight-stack">
                {strongHighlights.map((item, index) => (
                  <article key={`strong-${index}`} className="report-highlight strong">
                    <span className="pin-label strong"><Bookmark size={13} /> Strong Signal</span>
                    <p>“{item.quote}”</p>
                    {item.insight && <small>{item.insight}</small>}
                  </article>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card className="report-panel">
          <CardHeader
            title="Red flags & concerns"
            description="Risks, gaps, or areas requiring calibration."
            icon={AlertTriangle}
            iconTone="danger"
          />
          <div className="report-section-body">
            <BulletList items={report.concerns} empty="No major concerns noted." />
            {!!flagHighlights.length && (
              <div className="report-highlight-stack">
                {flagHighlights.map((item, index) => (
                  <article key={`flag-${index}`} className="report-highlight flag">
                    <span className="pin-label flag"><Flag size={13} /> Red Flag</span>
                    <p>“{item.quote}”</p>
                    {item.insight && <small>{item.insight}</small>}
                  </article>
                ))}
              </div>
            )}
          </div>
        </Card>
      </div>

      {/* 6. Transcript Evidence & Question Coverage */}
      <Card className="report-panel">
        <CardHeader
          title="Question coverage & transcript evidence"
          description="Prompt topics addressed by the candidate and verbatim evidence timestamps."
          icon={Target}
          iconTone="neutral"
        />
        <div className="report-coverage-grid">
          <CoverageBlock title="Asked and answered" items={report.coverage.askedAndAnswered} tone="good" />
          <CoverageBlock title="Asked but still missing" items={report.coverage.askedButMissing} tone="warn" />
          <CoverageBlock title="Addressed without prompting" items={report.coverage.addressedWithoutPrompt} tone="accent" />
          <CoverageBlock title="Gaps to probe" items={report.coverage.gaps} tone="muted" />
        </div>

        {!!session.pins?.length && (
          <div className="report-pins-section">
            <h4>Interviewer bookmarks &amp; highlights</h4>
            <div className="report-pins-list">
              {session.pins.map(pin => (
                <div key={pin.id} className="report-pin-row">
                  <span className={`pin-label ${pin.type}`}>{pin.type === 'strong' ? 'Strong Signal' : pin.type === 'flag' ? 'Red Flag' : 'Bookmark'}</span>
                  <span className="report-pin-quote">“{pin.quote}”</span>
                  {pin.entryId && onJumpToEntry ? (
                    <button type="button" className="pin-jump-link tabular" onClick={() => onJumpToEntry(pin.entryId)}>
                      {clock(pin.time)} <ArrowUpRight size={12} />
                    </button>
                  ) : (
                    <time className="tabular">{clock(pin.time)}</time>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* 7 & 8. Suggested Follow-ups + AI Recommendation */}
      <div className="report-columns">
        <Card className="report-panel">
          <CardHeader
            title="Suggested follow-up questions"
            description="Targeted probes for the next round or debrief."
            icon={Lightbulb}
            iconTone="warning"
          />
          <div className="report-section-body">
            <BulletList items={report.nextSteps} empty="No additional follow-ups suggested." />
          </div>
        </Card>

        <Card className="report-panel report-recommendation-card">
          <CardHeader
            title="AI recommendation"
            description="Decision support generated from rubric scores and transcript evidence."
          />
          <div className="report-section-body">
            <div className="rec-summary-row">
              <Badge tone={recTone} dot>{recLabel}</Badge>
              <span className="tabular rec-score">Overall score: <strong>{report.overallScore}/100</strong></span>
            </div>
            <p className="rec-disclaimer">
              This summary synthesizes what was captured in the transcript. Review linked candidate quotes and interviewer highlights before finalizing hiring decisions.
            </p>
          </div>
        </Card>
      </div>
    </div>
  );
}

function CoverageBlock({ title, items, tone }) {
  return (
    <div className={`coverage-block ${tone}`}>
      <h4>{title}</h4>
      <BulletList items={items} empty="Nothing noted." />
    </div>
  );
}

function BulletList({ items, empty = '—' }) {
  if (!items?.length) return <p className="report-empty-line">{empty}</p>;
  return <ul className="report-bullets">{items.map((item, idx) => <li key={`${idx}-${item}`}>{item}</li>)}</ul>;
}
