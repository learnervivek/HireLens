import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  AudioLines,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Copy,
  Download,
  Flag,
  HelpCircle,
  Loader2,
  MapPin,
  Mic,
  Monitor,
  Radio,
  Search,
  Sparkles,
  Square,
  X,
} from 'lucide-react';
import {
  clock,
  highlightLabels,
  isCovered,
  resolveMomentEntryId,
  rubric,
  sortPinsByTime,
  speakers,
} from '../interview.js';
import { initials } from '../lib/utils.js';
import { Badge, Button, EmptyState } from '../components/ui/index.js';
import { ExportReportPdfButton } from '../components/ExportReportPdfButton.jsx';
import { ExportTranscriptPdfButton } from '../components/ExportTranscriptPdfButton.jsx';

export function InterviewRoomView({
  session,
  sources,
  drafts,
  selected,
  quote,
  audioError,
  analysis,
  reportState,
  configured,
  saveStatus,
  onOpenNew,
  onEndInterview,
  onConnectSource,
  onMarkMoment,
  onSelectEntry,
  onPin,
  onRemovePin,
  onJumpTo,
  onJumpToMoment,
  onToggleRubric,
  onRetryAnalysis,
  onCopyQuestion,
  onGenerateReport,
  onExportMarkdown,
  onOpenReportView,
  onOpenGuide,
  onAnnounce,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [autoScroll, setAutoScroll] = useState(true);
  const [highlightFilter, setHighlightFilter] = useState('all');
  const [mobilePanel, setMobilePanel] = useState('transcript');
  const [expandedCriteria, setExpandedCriteria] = useState({});
  const [manualScores, setManualScores] = useState({});
  const [pinSkillId, setPinSkillId] = useState('');
  const transcriptBodyRef = useRef(null);

  const active = session.status === 'active';
  const stopping = session.status === 'stopping';
  const ended = session.status === 'done';
  const sessionRubric = session.rubric?.length ? session.rubric : rubric;
  const covered = sessionRubric.filter(item => isCovered(session, item.id)).length;
  const coveragePct = Math.round((covered / sessionRubric.length) * 100);
  const lastCandidate = session.entries.findLast(entry => entry.source === 'tab')?.id;
  const canGenerateReport = session.entries.some(entry => entry.source === 'tab');
  const showReportActions = ended || session.demo;
  const selectedEntry = session.entries.find(entry => entry.id === selected);

  const rubricGroups = useMemo(
    () => [...new Set(sessionRubric.map(item => item.group))],
    [sessionRubric],
  );

  // Map entryId -> linked criterion labels for quick badge display in Highlights
  const criterionByEntryId = useMemo(() => {
    const map = new Map();
    for (const item of sessionRubric) {
      const entryId = session.evidence?.[item.id];
      if (entryId && !map.has(entryId)) map.set(entryId, item.label);
    }
    return map;
  }, [session.evidence, sessionRubric]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return session.entries;
    return session.entries.filter(
      entry =>
        entry.text.toLowerCase().includes(q) ||
        speakers[entry.source].toLowerCase().includes(q),
    );
  }, [session.entries, searchQuery]);

  const orderedPins = useMemo(() => sortPinsByTime(session.pins), [session.pins]);
  const visiblePins = useMemo(() => {
    if (highlightFilter === 'all') return orderedPins;
    return orderedPins.filter(mark => mark.type === highlightFilter);
  }, [orderedPins, highlightFilter]);

  const pinCounts = useMemo(() => ({
    all: orderedPins.length,
    strong: orderedPins.filter(m => m.type === 'strong').length,
    flag: orderedPins.filter(m => m.type === 'flag').length,
    moment: orderedPins.filter(m => m.type === 'moment').length,
  }), [orderedPins]);

  useEffect(() => {
    if (active && autoScroll && transcriptBodyRef.current && !selected && !searchQuery) {
      transcriptBodyRef.current.scrollTop = transcriptBodyRef.current.scrollHeight;
    }
  }, [session.entries.length, drafts, active, autoScroll, selected, searchQuery]);

  function toggleExpanded(id) {
    setExpandedCriteria(prev => ({ ...prev, [id]: !prev[id] }));
  }

  function handleJump(entryId) {
    setMobilePanel('transcript');
    onJumpTo(entryId);
  }

  function handleJumpMoment(mark) {
    setMobilePanel('transcript');
    onJumpToMoment(mark);
  }

  function handlePinWithSkill(type) {
    const skillLabel = sessionRubric.find(item => item.id === pinSkillId)?.label || '';
    onPin(type, skillLabel);
    setPinSkillId('');
  }

  const statusTone = active ? 'danger' : stopping ? 'warning' : ended ? 'success' : 'neutral';
  const statusLabel = session.demo
    ? 'Demo session'
    : active
      ? 'Recording live'
      : stopping
        ? 'Finishing…'
        : ended
          ? 'Completed'
          : 'Ready to start';

  const micState = sources.mic === 'connected'
    ? 'Connected'
    : sources.mic === 'connecting'
      ? 'Connecting…'
      : active
        ? 'Click to allow mic'
        : 'Standby';

  const tabState = sources.tab === 'connected'
    ? 'Connected'
    : sources.tab === 'connecting'
      ? 'Connecting…'
      : active
        ? 'Connect'
        : 'Standby';

  return (
    <div className="page interview-room-page">
      {/* Top Header */}
      <header className="room-header">
        <div className="room-header-main">
          <div className="room-title-row">
            <h1 className="room-heading">Interview room</h1>
            <Badge tone={statusTone} dot>{statusLabel}</Badge>
            {saveStatus && (
              <span className="room-autosave" aria-live="polite">
                <CheckCircle2 size={13} /> {saveStatus}
              </span>
            )}
          </div>
          <div className="room-candidate-meta">
            <strong>{session.name || 'No interview active'}</strong>
            {session.role && <span className="meta-sep">·</span>}
            {session.role && <span>{session.role}</span>}
            {session.question && (
              <>
                <span className="meta-sep">·</span>
                <span className="room-question" title={session.question}>{session.question}</span>
              </>
            )}
          </div>
        </div>

        <div className="room-header-actions">
          <div className="room-timer tabular" aria-label="Interview duration">
            <Clock3 size={15} />
            <span>{clock(session.elapsed)}</span>
          </div>

          <ExportTranscriptPdfButton
            session={session}
            disabled={!session.entries.length}
            onComplete={() => onAnnounce('Transcript PDF downloaded')}
            onError={message => onAnnounce(message)}
          />

          {showReportActions && (
            <Button
              variant="secondary"
              disabled={!canGenerateReport || reportState.pending || configured === false}
              onClick={() => void onGenerateReport(session)}
            >
              {reportState.pending ? (
                <><Loader2 size={15} className="spin" /> Generating…</>
              ) : (
                <><Sparkles size={15} /> {session.report ? 'Regenerate report' : 'Generate report'}</>
              )}
            </Button>
          )}

          {session.report && (
            <>
              <Button variant="secondary" onClick={onOpenReportView}>
                View full report
              </Button>
              <Button variant="secondary" className="export-markdown" onClick={() => onExportMarkdown(session, session.report)}>
                <Download size={15} /> Download Markdown
              </Button>
              <ExportReportPdfButton
                session={session}
                report={session.report}
                onComplete={() => onAnnounce('PDF report downloaded')}
                onError={message => onAnnounce(message)}
              />
            </>
          )}

          {active || stopping ? (
            <Button
              variant="danger"
              onClick={onEndInterview}
              disabled={stopping || Object.values(sources).includes('connecting')}
            >
              <Square size={13} />
              {stopping ? 'Finishing…' : 'End interview'}
            </Button>
          ) : (
            <Button variant="primary" onClick={onOpenNew}>
              <Radio size={15} />
              Start live interview
            </Button>
          )}
        </div>
      </header>

      {audioError && (
        <div className="error-note" role="alert">
          <span>{audioError}</span>
          <button type="button" className="text-button" onClick={onOpenGuide}>View audio setup guide</button>
        </div>
      )}

      {/* Tablet & Mobile Panel Switcher */}
      <div className="room-panel-switcher" role="tablist" aria-label="Workspace panels">
        <button
          type="button"
          role="tab"
          aria-selected={mobilePanel === 'transcript'}
          onClick={() => setMobilePanel('transcript')}
        >
          Transcript <span className="tab-count tabular">{session.entries.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePanel === 'rubric'}
          onClick={() => setMobilePanel('rubric')}
        >
          Skill rubric <span className="tab-count tabular">{covered}/{sessionRubric.length}</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePanel === 'highlights'}
          onClick={() => setMobilePanel('highlights')}
        >
          Highlights <span className="tab-count tabular">{orderedPins.length}</span>
        </button>
      </div>

      {/* Three-Panel Main Workspace */}
      <div className="room-workspace-grid">
        {/* LEFT: LIVE TRANSCRIPT */}
        <section
          className={`card room-panel transcript-panel ${mobilePanel === 'transcript' ? 'is-mobile-active' : ''}`}
          aria-label="Live transcript"
        >
          <div className="room-panel-header">
            <div className="room-panel-title">
              <h2>Live transcript</h2>
              <span className="count-tag tabular">{session.entries.length} segments</span>
            </div>
            <div className="transcript-tools">
              <label className="search-field">
                <Search size={14} aria-hidden="true" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="Search transcript…"
                  aria-label="Search transcript"
                />
                {searchQuery && (
                  <button
                    type="button"
                    className="icon-button"
                    onClick={() => setSearchQuery('')}
                    aria-label="Clear search"
                  >
                    <X size={13} />
                  </button>
                )}
              </label>
              <button
                type="button"
                className={`button btn-sm ${autoScroll ? 'subtle-active' : 'secondary'}`}
                onClick={() => setAutoScroll(prev => !prev)}
                aria-pressed={autoScroll}
                title="Toggle automatic scrolling as new lines arrive"
              >
                <ArrowDown size={13} />
                Auto-scroll
              </button>
            </div>
          </div>

          <div className="transcript-body" ref={transcriptBodyRef}>
            {session.entries.length === 0 && !Object.values(drafts).some(Boolean) && (
              <EmptyState
                icon={AudioLines}
                title="Waiting for speech"
                description="Connect your microphone and the candidate's meeting tab below. Spoken segments appear here with speaker labels."
              />
            )}

            {session.entries.length > 0 && filteredEntries.length === 0 && (
              <EmptyState
                icon={Search}
                title="No matching lines"
                description={`No transcript lines matched “${searchQuery}”.`}
                action={<Button size="sm" onClick={() => setSearchQuery('')}>Clear search</Button>}
              />
            )}

            {filteredEntries.map(entry => {
              const isSelected = selected === entry.id;
              const isMoment = session.pins.some(
                mark => mark.type === 'moment' && resolveMomentEntryId(session, mark) === entry.id,
              );
              const isPinned = session.pins.some(mark => mark.entryId === entry.id);
              const linkedSkill = criterionByEntryId.get(entry.id);
              return (
                <article
                  key={entry.id}
                  id={`entry-${entry.id}`}
                  className={`entry ${isSelected ? 'selected' : ''} ${isMoment ? 'moment-marked' : ''}`.trim()}
                  tabIndex={0}
                  onClick={() => {
                    const selection = window.getSelection();
                    const fragment = selection?.toString().trim() ?? '';
                    onSelectEntry(entry, entry.text.includes(fragment) ? fragment : '');
                  }}
                  onKeyDown={event => {
                    if (event.key === 'Enter' || event.key === ' ') {
                      event.preventDefault();
                      onSelectEntry(entry);
                    }
                  }}
                >
                  <span className={`speaker-icon ${entry.source}`} aria-hidden="true">
                    {entry.source === 'mic' ? 'I' : initials(session.name || 'Candidate')}
                  </span>
                  <div className="utterance">
                    <div className="entry-meta">
                      <span className={`speaker-tag ${entry.source}`}>{speakers[entry.source]}</span>
                      <time className="tabular">{clock(entry.time)}</time>
                      {linkedSkill && <span className="entry-skill-chip">{linkedSkill}</span>}
                      {isPinned && <Bookmark size={12} className="bookmark-mark" aria-label="Pinned" />}
                    </div>
                    <p>{entry.text}</p>
                  </div>
                </article>
              );
            })}

            {Object.entries(drafts)
              .filter(([, text]) => text)
              .map(([source, text]) => (
                <article className="entry draft" key={source}>
                  <span className={`speaker-icon ${source}`} aria-hidden="true">
                    {source === 'mic' ? 'I' : initials(session.name || 'Candidate')}
                  </span>
                  <div className="utterance">
                    <div className="entry-meta">
                      <span className={`speaker-tag ${source}`}>{speakers[source]}</span>
                      <time>Transcribing…</time>
                    </div>
                    <p>{text}</p>
                  </div>
                </article>
              ))}
          </div>

          <div className="transcript-footer">
            <div className="selection-summary">
              <span>
                {quote
                  ? 'Selected excerpt ready to pin'
                  : selectedEntry
                    ? `Selected at ${clock(selectedEntry.time)}`
                    : 'Click a line or select text to pin'}
              </span>
              {session.entries.length > 0 && (
                <select
                  className="pin-skill-select"
                  aria-label="Related skill (optional)"
                  value={pinSkillId}
                  onChange={e => setPinSkillId(e.target.value)}
                >
                  <option value="">Tag skill (optional)</option>
                  {sessionRubric.map(item => (
                    <option key={item.id} value={item.id}>{item.group}: {item.label}</option>
                  ))}
                </select>
              )}
            </div>
            <div className="pin-actions">
              <button
                type="button"
                className="button btn-sm strong-button"
                disabled={!session.entries.length}
                onClick={() => handlePinWithSkill('strong')}
              >
                <Bookmark size={14} /> Strong Signal
              </button>
              <button
                type="button"
                className="button btn-sm flag-button"
                disabled={!session.entries.length}
                onClick={() => handlePinWithSkill('flag')}
              >
                <Flag size={14} /> Red Flag
              </button>
            </div>
          </div>
        </section>

        {/* CENTER: SKILL RUBRIC + FOLLOW-UP */}
        <div className={`room-center-col ${mobilePanel === 'rubric' ? 'is-mobile-active' : ''}`}>
          <section className="card rubric-panel" aria-label="Rubric">
            <div className="room-panel-header">
              <div className="room-panel-title">
                <h2>Skill rubric</h2>
                <span className="count-tag tabular">{covered} of {sessionRubric.length} covered</span>
              </div>
              <div className="coverage-bar-wrap">
                <div className="coverage-bar-meta">
                  <span>Rubric coverage</span>
                  <strong className="tabular">{coveragePct}%</strong>
                </div>
                <progress value={covered} max={sessionRubric.length} aria-label="Rubric coverage" />
              </div>
            </div>

            <div className="rubric-scroll">
              {rubricGroups.map(groupName => {
                const items = sessionRubric.filter(item => item.group === groupName);
                const groupCovered = items.filter(item => isCovered(session, item.id)).length;
                return (
                  <details key={groupName} className="skill-group" open>
                    <summary>
                      <strong>{groupName}</strong>
                      <span className="skill-count tabular">{groupCovered}/{items.length}</span>
                      <ChevronDown className="chevron" size={14} />
                    </summary>
                    <div className="criteria-list">
                      {items.map(item => {
                        const checked = isCovered(session, item.id);
                        const evidenceId = session.evidence?.[item.id];
                        const evidenceEntry = evidenceId
                          ? session.entries.find(e => e.id === evidenceId)
                          : null;
                        const isExpanded = Boolean(expandedCriteria[item.id]);
                        const manualScore = manualScores[item.id] ?? '';
                        const statusText = evidenceEntry
                          ? 'Evidence'
                          : checked
                            ? 'Covered'
                            : 'Pending';
                        return (
                          <div key={item.id} className={`criterion-row ${checked ? 'is-covered' : ''}`}>
                            <div className="criterion-main">
                              <label className="criterion-check">
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => onToggleRubric(item.id)}
                                />
                                <span>{item.label}</span>
                              </label>
                              <div className="criterion-controls">
                                <select
                                  className="criterion-score-select tabular"
                                  aria-label={`Score for ${item.label}`}
                                  value={manualScore}
                                  onChange={e => setManualScores(prev => ({ ...prev, [item.id]: e.target.value }))}
                                >
                                  <option value="">—/5</option>
                                  <option value="1">1/5</option>
                                  <option value="2">2/5</option>
                                  <option value="3">3/5</option>
                                  <option value="4">4/5</option>
                                  <option value="5">5/5</option>
                                </select>
                                <span className={`criterion-status ${evidenceEntry ? 'evidence' : checked ? 'covered' : 'pending'}`}>
                                  {statusText}
                                </span>
                                {evidenceId && (
                                  <button
                                    type="button"
                                    className="evidence-link"
                                    aria-label={`Show evidence for ${item.label}`}
                                    title="Jump to evidence in transcript"
                                    onClick={() => handleJump(evidenceId)}
                                  >
                                    <ArrowUpRight size={14} />
                                  </button>
                                )}
                                <button
                                  type="button"
                                  className="icon-button"
                                  aria-label={`Details for ${item.label}`}
                                  aria-expanded={isExpanded}
                                  onClick={() => toggleExpanded(item.id)}
                                >
                                  <ChevronDown size={14} className={isExpanded ? 'rot-180' : ''} />
                                </button>
                              </div>
                            </div>
                            {isExpanded && (
                              <div className="criterion-details">
                                {evidenceEntry ? (
                                  <div className="criterion-evidence-box">
                                    <span className="tabular">Transcript @ {clock(evidenceEntry.time)}</span>
                                    <p>“{evidenceEntry.text}”</p>
                                    <button type="button" className="text-button" onClick={() => handleJump(evidenceEntry.id)}>
                                      Jump to segment
                                    </button>
                                  </div>
                                ) : (
                                  <p className="criterion-no-evidence">
                                    No transcript evidence linked yet. Check the box to mark manually or keep listening.
                                  </p>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </details>
                );
              })}
            </div>
          </section>

          <section className="card followup-panel" aria-label="Follow-up suggestion">
            <div className="followup-head">
              <div className="followup-title">
                <Sparkles size={15} />
                <h2>Suggested follow-up</h2>
              </div>
              {analysis.pending && <span className="followup-status" role="status">Reviewing…</span>}
            </div>
            {analysis.error ? (
              <div className="followup-body" role="alert">
                <p className="followup-error">{analysis.error}</p>
                <button type="button" className="text-button" onClick={onRetryAnalysis}>Retry</button>
              </div>
            ) : session.followup ? (
              <div className="suggestion-box">
                <div className="suggestion-q">
                  <strong>{session.followup.question}</strong>
                  <button
                    type="button"
                    className="icon-button"
                    onClick={onCopyQuestion}
                    aria-label="Copy follow-up question"
                    title="Copy follow-up question"
                  >
                    <Copy size={15} />
                  </button>
                </div>
                <p>{session.followup.reason}</p>
              </div>
            ) : (
              <p className="followup-empty">
                {lastCandidate
                  ? 'No follow-up suggested for the latest answer.'
                  : 'Follow-up suggestions appear automatically after the candidate speaks.'}
              </p>
            )}
          </section>
        </div>

        {/* RIGHT: HIGHLIGHTS */}
        <section
          className={`card room-panel highlights-panel ${mobilePanel === 'highlights' ? 'is-mobile-active' : ''}`}
          aria-label="Highlights"
        >
          <div className="room-panel-header">
            <div className="room-panel-title">
              <h2>Highlights</h2>
              <span className="count-tag tabular">{orderedPins.length}</span>
            </div>
            <div className="highlight-filter-tabs" role="tablist" aria-label="Highlight categories">
              {[
                { id: 'all', label: 'All' },
                { id: 'strong', label: 'Strong' },
                { id: 'flag', label: 'Flags' },
                { id: 'moment', label: 'Bookmarks' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={highlightFilter === tab.id}
                  onClick={() => setHighlightFilter(tab.id)}
                >
                  {tab.label}
                  <span className="tabular">{pinCounts[tab.id]}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="highlights-body">
            {visiblePins.length === 0 ? (
              <EmptyState
                icon={Bookmark}
                title={orderedPins.length ? 'No highlights in this category' : 'No highlights yet'}
                description="Select any transcript line to pin a Strong Signal or Red Flag, or use Mark moment during the call."
              />
            ) : (
              visiblePins.map(mark => {
                const relatedSkill = mark.skillLabel || (mark.entryId ? criterionByEntryId.get(mark.entryId) : '');
                return (
                  <article className={`pin-entry type-${mark.type}`} key={mark.id}>
                    <div className="pin-meta">
                      <span className={`pin-label ${mark.type}`}>
                        {mark.type === 'strong' ? <Bookmark size={13} /> : mark.type === 'flag' ? <Flag size={13} /> : <MapPin size={13} />}
                        {highlightLabels[mark.type] ?? mark.type}
                      </span>
                      <time className="tabular">{clock(mark.time)}</time>
                      <button
                        type="button"
                        className="icon-button remove"
                        aria-label="Remove highlight"
                        onClick={() => onRemovePin(mark.id)}
                      >
                        <X size={14} />
                      </button>
                    </div>
                    {relatedSkill && <span className="pin-skill-tag">{relatedSkill}</span>}
                    <button
                      type="button"
                      className="quote-link"
                      onClick={() => (mark.type === 'moment' ? handleJumpMoment(mark) : handleJump(mark.entryId))}
                    >
                      “{mark.quote}”
                    </button>
                    <button
                      type="button"
                      className="pin-jump-link"
                      onClick={() => (mark.type === 'moment' ? handleJumpMoment(mark) : handleJump(mark.entryId))}
                    >
                      Jump to transcript <ArrowUpRight size={12} />
                    </button>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </div>

      {/* Bottom Control Bar */}
      <footer className="room-control-bar" aria-label="Interview audio and recording controls">
        <div className="control-sources">
          <button
            type="button"
            className={`source-pill ${sources.mic === 'connected' ? 'is-connected' : ''}`}
            disabled={!active || Boolean(sources.mic)}
            onClick={() => void onConnectSource('mic')}
            title="Allow browser microphone access to capture interviewer audio"
          >
            <Mic size={15} />
            <span className="source-pill-copy">
              <strong>Microphone</strong>
              <small>Interviewer · {session.demo ? 'Demo' : micState}</small>
            </span>
          </button>

          <button
            type="button"
            className={`source-pill ${sources.tab === 'connected' ? 'is-connected' : ''}`}
            disabled={!active || Boolean(sources.tab)}
            onClick={() => void onConnectSource('tab')}
            title="In Chrome or Edge, pick the meeting tab and enable Share tab audio"
          >
            <Monitor size={15} />
            <span className="source-pill-copy">
              <strong>Browser tab</strong>
              <small>Candidate {session.demo ? 'Demo' : tabState}</small>
            </span>
          </button>

          <button
            type="button"
            className="button btn-sm ghost permission-help-btn"
            onClick={onOpenGuide}
          >
            <HelpCircle size={14} />
            Permissions help
          </button>
        </div>

        <div className="control-actions">
          <Button
            variant="secondary"
            className="moment-button"
            disabled={!active}
            onClick={onMarkMoment}
            title="Bookmark the current timestamp in Highlights"
          >
            <MapPin size={15} />
            Mark moment
          </Button>
          {active || stopping ? (
            <Button
              variant="danger"
              onClick={onEndInterview}
              disabled={stopping || Object.values(sources).includes('connecting')}
            >
              <Square size={13} />
              {stopping ? 'Finishing…' : 'End interview'}
            </Button>
          ) : (
            <Button variant="primary" onClick={onOpenNew}>
              <Radio size={15} />
              Start live interview
            </Button>
          )}
        </div>
      </footer>
    </div>
  );
}
