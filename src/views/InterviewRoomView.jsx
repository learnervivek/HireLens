import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUpRight,
  AudioLines,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  Clock3,
  Columns3,
  Copy,
  Download,
  Flag,
  HelpCircle,
  Loader2,
  MapPin,
  Maximize2,
  Mic,
  Minimize2,
  Monitor,
  Radio,
  RotateCcw,
  Search,
  Sparkles,
  Square,
  Trash2,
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
import { Badge, Button, ConfirmDialog, EmptyState } from '../components/ui/index.js';
import { ExportReportPdfButton } from '../components/ExportReportPdfButton.jsx';
import { ExportTranscriptPdfButton } from '../components/ExportTranscriptPdfButton.jsx';

const DEFAULT_WEIGHTS = [1.35, 1.05, 0.9];

function HighlightMatch({ text, query }) {
  const q = query.trim();
  if (!q) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, idx) =>
    part.toLowerCase() === q.toLowerCase()
      ? <mark key={idx} className="search-mark">{part}</mark>
      : part,
  );
}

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
  const [isAtBottom, setIsAtBottom] = useState(true);
  const [highlightFilter, setHighlightFilter] = useState('all');
  const [mobilePanel, setMobilePanel] = useState('transcript');
  const [expandedCriteria, setExpandedCriteria] = useState({});
  const [manualScores, setManualScores] = useState({});
  const [pinSkillId, setPinSkillId] = useState('');
  const [collapsedPanels, setCollapsedPanels] = useState({ transcript: false, rubric: false, highlights: false });
  const [panelWeights, setPanelWeights] = useState(DEFAULT_WEIGHTS);
  const [confirmEndOpen, setConfirmEndOpen] = useState(false);
  const [pinToRemove, setPinToRemove] = useState(null);

  const transcriptBodyRef = useRef(null);
  const gridRef = useRef(null);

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

  // Smooth auto-scroll only when enabled and near bottom
  useEffect(() => {
    if (active && autoScroll && isAtBottom && transcriptBodyRef.current && !selected && !searchQuery) {
      transcriptBodyRef.current.scrollTop = transcriptBodyRef.current.scrollHeight;
    }
  }, [session.entries.length, drafts, active, autoScroll, isAtBottom, selected, searchQuery]);

  // Keyboard shortcuts inside Interview Room (ignored while typing in inputs/modals)
  useEffect(() => {
    function onKeyDown(event) {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      const tag = event.target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || event.target?.isContentEditable) return;
      if (document.querySelector('dialog[open]')) return;

      const key = event.key.toLowerCase();
      if (key === 'm' && active) {
        event.preventDefault();
        onMarkMoment();
      } else if (key === 'b' && session.entries.length) {
        event.preventDefault();
        onPin('moment', '', selectedEntry ?? session.entries.at(-1));
      } else if (key === '1') {
        setMobilePanel('transcript');
        setCollapsedPanels(prev => ({ ...prev, transcript: false }));
      } else if (key === '2') {
        setMobilePanel('rubric');
        setCollapsedPanels(prev => ({ ...prev, rubric: false }));
      } else if (key === '3') {
        setMobilePanel('highlights');
        setCollapsedPanels(prev => ({ ...prev, highlights: false }));
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [active, session.entries, selectedEntry, onMarkMoment, onPin]);

  function handleTranscriptScroll() {
    const el = transcriptBodyRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setIsAtBottom(distanceFromBottom < 48);
  }

  function scrollToLatest() {
    const el = transcriptBodyRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: 'smooth' });
    setIsAtBottom(true);
  }

  function toggleExpanded(id) {
    setExpandedCriteria(prev => ({ ...prev, [id]: !prev[id] }));
  }

  function handleJump(entryId) {
    setMobilePanel('transcript');
    setCollapsedPanels(prev => ({ ...prev, transcript: false }));
    onJumpTo(entryId);
  }

  function handleJumpMoment(mark) {
    setMobilePanel('transcript');
    setCollapsedPanels(prev => ({ ...prev, transcript: false }));
    onJumpToMoment(mark);
  }

  function handlePinWithSkill(type, targetEntry = null) {
    const skillLabel = sessionRubric.find(item => item.id === pinSkillId)?.label || '';
    onPin(type, skillLabel, targetEntry);
    if (!targetEntry) setPinSkillId('');
  }

  function toggleCollapsePanel(panelKey) {
    setCollapsedPanels(prev => {
      const next = { ...prev, [panelKey]: !prev[panelKey] };
      const openCount = Object.values(next).filter(v => !v).length;
      if (openCount === 0) {
        onAnnounce?.('Keep at least one panel open');
        return prev;
      }
      return next;
    });
  }

  const isCustomLayout =
    collapsedPanels.transcript ||
    collapsedPanels.rubric ||
    collapsedPanels.highlights ||
    panelWeights.some((w, i) => Math.abs(w - DEFAULT_WEIGHTS[i]) > 0.02);

  function resetLayout() {
    setCollapsedPanels({ transcript: false, rubric: false, highlights: false });
    setPanelWeights(DEFAULT_WEIGHTS);
    onAnnounce?.('Default panel layout restored');
  }

  function startResize(leftIdx, rightIdx, event) {
    if (!gridRef.current) return;
    event.preventDefault();
    const startX = event.clientX;
    const totalWidth = gridRef.current.getBoundingClientRect().width;
    const startWeights = [...panelWeights];
    const sumWeights = startWeights.reduce((a, b) => a + b, 0);

    function onMove(moveEvent) {
      const deltaPx = moveEvent.clientX - startX;
      const deltaWeight = (deltaPx / totalWidth) * sumWeights;
      const pairTotal = startWeights[leftIdx] + startWeights[rightIdx];
      const minWeight = Math.max(0.55, (280 / totalWidth) * sumWeights);
      const nextLeft = Math.min(pairTotal - minWeight, Math.max(minWeight, startWeights[leftIdx] + deltaWeight));
      const nextRight = pairTotal - nextLeft;
      setPanelWeights(prev => {
        const updated = [...prev];
        updated[leftIdx] = Number(nextLeft.toFixed(3));
        updated[rightIdx] = Number(nextRight.toFixed(3));
        return updated;
      });
    }

    function onUp() {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    }

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  }

  const desktopGridColumns = useMemo(() => {
    const colWidth = (key, idx) => (collapsedPanels[key] ? '48px' : `minmax(280px, ${panelWeights[idx]}fr)`);
    const parts = [colWidth('transcript', 0)];
    if (!collapsedPanels.transcript && !collapsedPanels.rubric) parts.push('8px');
    parts.push(colWidth('rubric', 1));
    if (!collapsedPanels.rubric && !collapsedPanels.highlights) parts.push('8px');
    parts.push(colWidth('highlights', 2));
    return parts.join(' ');
  }, [collapsedPanels, panelWeights]);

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

          {isCustomLayout && (
            <Button variant="ghost" size="sm" onClick={resetLayout} title="Restore default 3-panel layout">
              <RotateCcw size={13} /> Restore layout
            </Button>
          )}

          <ExportTranscriptPdfButton
            session={session}
            disabled={!session.entries.length}
            onComplete={() => onAnnounce('Transcript PDF downloaded')}
            onError={message => onAnnounce(message, 'error')}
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
                onError={message => onAnnounce(message, 'error')}
              />
            </>
          )}

          {active || stopping ? (
            <Button
              variant="danger"
              onClick={() => setConfirmEndOpen(true)}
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
        <div className="error-note audio-recovery-banner" role="alert">
          <span>{audioError}</span>
          <div className="audio-recovery-actions">
            {active && !sources.mic && (
              <button type="button" className="text-button" onClick={() => void onConnectSource('mic')}>
                Retry mic
              </button>
            )}
            {active && !sources.tab && (
              <button type="button" className="text-button" onClick={() => void onConnectSource('tab')}>
                Retry tab audio
              </button>
            )}
            <button type="button" className="text-button" onClick={onOpenGuide}>View audio setup guide</button>
          </div>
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
      <div
        ref={gridRef}
        className="room-workspace-grid"
        style={{ '--room-cols': desktopGridColumns }}
      >
        {/* LEFT: LIVE TRANSCRIPT */}
        {collapsedPanels.transcript ? (
          <div className={`card room-collapsed-rail ${mobilePanel === 'transcript' ? 'is-mobile-active' : ''}`}>
            <button
              type="button"
              className="icon-button"
              aria-label="Expand Live transcript panel"
              title="Expand Live transcript (1)"
              onClick={() => toggleCollapsePanel('transcript')}
            >
              <Maximize2 size={14} />
            </button>
            <span className="rail-label">Transcript ({session.entries.length})</span>
          </div>
        ) : (
          <section
            className={`card room-panel transcript-panel ${mobilePanel === 'transcript' ? 'is-mobile-active' : ''}`}
            aria-label="Live transcript"
          >
            <div className="room-panel-header">
              <div className="room-panel-title">
                <h2>Live transcript</h2>
                <div className="panel-title-right">
                  <span className="count-tag tabular">{session.entries.length} segments</span>
                  <button
                    type="button"
                    className="icon-button panel-collapse-btn"
                    aria-label="Collapse Live transcript panel"
                    title="Collapse panel"
                    onClick={() => toggleCollapsePanel('transcript')}
                  >
                    <Minimize2 size={13} />
                  </button>
                </div>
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

            <div className="transcript-scroll-wrap">
              <div className="transcript-body" ref={transcriptBodyRef} onScroll={handleTranscriptScroll}>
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
                          <time className="tabular entry-time" title={`Recorded at ${clock(entry.time)} · Click line to select`}>
                            {clock(entry.time)}
                          </time>
                          {linkedSkill && <span className="entry-skill-chip">{linkedSkill}</span>}
                          {isPinned && <Bookmark size={12} className="bookmark-mark" aria-label="Pinned" />}
                          <div className="entry-hover-actions" role="group" aria-label="Segment actions">
                            <button
                              type="button"
                              className="entry-quick-btn strong"
                              title="Add Strong Signal"
                              aria-label={`Add Strong Signal for ${speakers[entry.source]} at ${clock(entry.time)}`}
                              onClick={e => { e.stopPropagation(); handlePinWithSkill('strong', entry); }}
                            >
                              <Bookmark size={12} />
                            </button>
                            <button
                              type="button"
                              className="entry-quick-btn flag"
                              title="Add Red Flag"
                              aria-label={`Add Red Flag for ${speakers[entry.source]} at ${clock(entry.time)}`}
                              onClick={e => { e.stopPropagation(); handlePinWithSkill('flag', entry); }}
                            >
                              <Flag size={12} />
                            </button>
                            <button
                              type="button"
                              className="entry-quick-btn moment"
                              title="Bookmark moment"
                              aria-label={`Bookmark moment at ${clock(entry.time)}`}
                              onClick={e => { e.stopPropagation(); handlePinWithSkill('moment', entry); }}
                            >
                              <MapPin size={12} />
                            </button>
                          </div>
                        </div>
                        <p><HighlightMatch text={entry.text} query={searchQuery} /></p>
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
                          <time className="interim-badge"><span className="interim-dot" aria-hidden="true" />Transcribing…</time>
                        </div>
                        <p>{text}</p>
                      </div>
                    </article>
                  ))}
              </div>

              {session.entries.length > 0 && !isAtBottom && (
                <button type="button" className="scroll-latest-pill" onClick={scrollToLatest}>
                  <ArrowDown size={13} /> Scroll to latest
                </button>
              )}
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
        )}

        {!collapsedPanels.transcript && !collapsedPanels.rubric && (
          <div
            className="panel-resizer"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize transcript and rubric panels"
            onPointerDown={e => startResize(0, 1, e)}
          />
        )}

        {/* CENTER: SKILL RUBRIC + FOLLOW-UP */}
        {collapsedPanels.rubric ? (
          <div className={`card room-collapsed-rail ${mobilePanel === 'rubric' ? 'is-mobile-active' : ''}`}>
            <button
              type="button"
              className="icon-button"
              aria-label="Expand Skill rubric panel"
              title="Expand Skill rubric (2)"
              onClick={() => toggleCollapsePanel('rubric')}
            >
              <Maximize2 size={14} />
            </button>
            <span className="rail-label">Rubric ({covered}/{sessionRubric.length})</span>
          </div>
        ) : (
          <div className={`room-center-col ${mobilePanel === 'rubric' ? 'is-mobile-active' : ''}`}>
            <section className="card rubric-panel" aria-label="Rubric">
              <div className="room-panel-header">
                <div className="room-panel-title">
                  <h2>Skill rubric</h2>
                  <div className="panel-title-right">
                    <span className="count-tag tabular">{covered} of {sessionRubric.length} covered</span>
                    <button
                      type="button"
                      className="icon-button panel-collapse-btn"
                      aria-label="Collapse Skill rubric panel"
                      title="Collapse panel"
                      onClick={() => toggleCollapsePanel('rubric')}
                    >
                      <Minimize2 size={13} />
                    </button>
                  </div>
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
                          const isManualOverride = session.overrides?.[item.id] !== undefined || manualScore !== '';
                          const statusText = isManualOverride
                            ? 'Manual'
                            : evidenceEntry
                              ? 'AI evidence'
                              : checked
                                ? 'Covered'
                                : 'Pending';
                          const statusClass = isManualOverride
                            ? 'manual'
                            : evidenceEntry
                              ? 'evidence'
                              : checked
                                ? 'covered'
                                : 'pending';
                          return (
                            <div key={item.id} className={`criterion-row ${checked ? 'is-covered' : ''} ${isExpanded ? 'is-expanded' : ''}`}>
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
                                  <span
                                    className={`criterion-status ${statusClass}`}
                                    title={isManualOverride ? 'Manually edited by interviewer' : evidenceEntry ? 'Matched by AI from transcript' : 'Awaiting evidence'}
                                  >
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
        )}

        {!collapsedPanels.rubric && !collapsedPanels.highlights && (
          <div
            className="panel-resizer"
            role="separator"
            aria-orientation="vertical"
            aria-label="Resize rubric and highlights panels"
            onPointerDown={e => startResize(1, 2, e)}
          />
        )}

        {/* RIGHT: HIGHLIGHTS */}
        {collapsedPanels.highlights ? (
          <div className={`card room-collapsed-rail ${mobilePanel === 'highlights' ? 'is-mobile-active' : ''}`}>
            <button
              type="button"
              className="icon-button"
              aria-label="Expand Highlights panel"
              title="Expand Highlights (3)"
              onClick={() => toggleCollapsePanel('highlights')}
            >
              <Maximize2 size={14} />
            </button>
            <span className="rail-label">Highlights ({orderedPins.length})</span>
          </div>
        ) : (
          <section
            className={`card room-panel highlights-panel ${mobilePanel === 'highlights' ? 'is-mobile-active' : ''}`}
            aria-label="Highlights"
          >
            <div className="room-panel-header">
              <div className="room-panel-title">
                <h2>Highlights</h2>
                <div className="panel-title-right">
                  <span className="count-tag tabular">{orderedPins.length}</span>
                  <button
                    type="button"
                    className="icon-button panel-collapse-btn"
                    aria-label="Collapse Highlights panel"
                    title="Collapse panel"
                    onClick={() => toggleCollapsePanel('highlights')}
                  >
                    <Minimize2 size={13} />
                  </button>
                </div>
              </div>
              <div className="highlight-filter-tabs" role="tablist" aria-label="Highlight categories">
                {[
                  { id: 'all', label: 'All' },
                  { id: 'strong', label: 'Strong Signals' },
                  { id: 'flag', label: 'Red Flags' },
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
                  description="Hover any transcript line to pin a Strong Signal or Red Flag, or press M to bookmark a live moment."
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
                          title="Remove highlight"
                          onClick={() => setPinToRemove(mark)}
                        >
                          <Trash2 size={13} />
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
        )}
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
            title="Capture guide and keyboard shortcuts"
          >
            <HelpCircle size={14} />
            Permissions &amp; shortcuts
          </button>
        </div>

        <div className="control-actions">
          <Button
            variant="secondary"
            className="moment-button"
            disabled={!active}
            onClick={onMarkMoment}
            title="Bookmark the current timestamp in Highlights (Shortcut: M)"
          >
            <MapPin size={15} />
            Mark moment
            <kbd className="shortcut-kbd">M</kbd>
          </Button>
          {active || stopping ? (
            <Button
              variant="danger"
              onClick={() => setConfirmEndOpen(true)}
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

      <ConfirmDialog
        open={confirmEndOpen}
        title="End live interview?"
        description="Stop microphone and tab audio capture and save this interview scorecard to your account."
        confirmLabel="End interview"
        cancelLabel="Keep recording"
        onCancel={() => setConfirmEndOpen(false)}
        onConfirm={() => {
          setConfirmEndOpen(false);
          onEndInterview();
        }}
      />

      <ConfirmDialog
        open={Boolean(pinToRemove)}
        title="Remove highlight?"
        description={`Remove this ${highlightLabels[pinToRemove?.type] ?? 'highlight'} (${clock(pinToRemove?.time ?? 0)})?`}
        confirmLabel="Remove highlight"
        onCancel={() => setPinToRemove(null)}
        onConfirm={() => {
          if (pinToRemove) {
            onRemovePin(pinToRemove.id);
            onAnnounce?.('Highlight removed');
          }
          setPinToRemove(null);
        }}
      />
    </div>
  );
}
