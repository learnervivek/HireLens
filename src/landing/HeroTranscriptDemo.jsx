import React, { useState } from 'react';
import { Bookmark, Check, Clock3, MapPin } from 'lucide-react';

const TRANSCRIPT = [
  {
    speaker: 'Interviewer',
    role: 'mic',
    time: '04:12',
    text: 'How would you enforce rate limits across multiple API servers without a bottleneck?',
    rubricIndex: 0,
    note: 'Core distributed systems prompt captured from microphone.',
  },
  {
    speaker: 'Candidate',
    role: 'tab',
    time: '04:28',
    text: 'Before picking an algorithm, are we limiting per API key or per user? And should short bursts be allowed?',
    pinned: true,
    rubricIndex: 0,
    note: 'Clarified scope and burst tolerance before jumping into implementation.',
  },
  {
    speaker: 'Interviewer',
    role: 'mic',
    time: '04:41',
    text: 'Per API key, and short bursts are fine as long as the global limit holds.',
    rubricIndex: 1,
    note: 'Prompt constraint confirmed for candidate response.',
  },
  {
    speaker: 'Candidate',
    role: 'tab',
    time: '04:55',
    text: 'I would use a token bucket stored in Redis with an atomic Lua script so concurrent requests never double-spend tokens.',
    rubricIndex: 1,
    note: 'Defined shared Redis state and atomic Lua execution to eliminate race conditions.',
  },
];

const RUBRIC = [
  { label: 'Clarifies requirements and assumptions', covered: true, score: '5/5' },
  { label: 'Defines components and data flow', covered: true, score: '4/5' },
  { label: 'Explains trade-offs and failure modes', covered: false, score: 'Pending' },
];

export function HeroTranscriptDemo() {
  const [activeTime, setActiveTime] = useState('04:55');
  const [sideTab, setSideTab] = useState('live');
  const activeLine = TRANSCRIPT.find(line => line.time === activeTime) ?? TRANSCRIPT[3];

  return (
    <div className="product-preview" aria-label="HireLens interview workspace preview">
      <div className="preview-topbar">
        <div className="preview-session-info">
          <span className="preview-status-badge">
            <span className="preview-live-dot" aria-hidden="true" />
            Recording
          </span>
          <strong>Jordan Lee</strong>
          <span>Senior Backend Engineer</span>
        </div>
        <div className="preview-tabs" role="tablist" aria-label="Preview mode">
          <button
            type="button"
            role="tab"
            aria-selected={sideTab === 'live'}
            className={sideTab === 'live' ? 'active' : ''}
            onClick={() => setSideTab('live')}
          >
            Live workspace
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={sideTab === 'report'}
            className={sideTab === 'report' ? 'active' : ''}
            onClick={() => setSideTab('report')}
          >
            Report summary
          </button>
        </div>
        <div className="preview-timer tabular">
          <Clock3 size={13} aria-hidden="true" />
          <span>14:22</span>
        </div>
      </div>

      <div className="preview-grid">
        <div className="preview-col preview-transcript">
          <div className="preview-col-head">
            <span>Live transcript</span>
            <small className="tabular">Click line to inspect</small>
          </div>
          <div className="preview-lines">
            {TRANSCRIPT.map(line => (
              <button
                key={line.time}
                type="button"
                className={`preview-line ${line.pinned ? 'is-pinned' : ''} ${activeTime === line.time ? 'is-selected' : ''}`}
                onClick={() => setActiveTime(line.time)}
              >
                <div className="preview-line-meta">
                  <span className={`preview-speaker ${line.role}`}>{line.speaker}</span>
                  <time className="tabular">{line.time}</time>
                </div>
                <p>{line.text}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="preview-col preview-side">
          {sideTab === 'live' ? (
            <>
              <div className="preview-block">
                <div className="preview-col-head">
                  <span>Skill rubric</span>
                  <small className="tabular">4 / 6 covered</small>
                </div>
                <div className="preview-rubric-list">
                  {RUBRIC.map((item, idx) => (
                    <div
                      key={item.label}
                      className={`preview-rubric-row ${activeLine.rubricIndex === idx ? 'is-linked' : ''}`}
                    >
                      <span className={`preview-check ${item.covered ? 'done' : ''}`} aria-hidden="true">
                        {item.covered && <Check size={10} strokeWidth={3} />}
                      </span>
                      <span className="preview-rubric-label">{item.label}</span>
                      <span className="preview-rubric-score tabular">{item.score}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="preview-block">
                <div className="preview-col-head">
                  <span>Linked evidence @ {activeLine.time}</span>
                  <small className="tabular">2 pins</small>
                </div>
                <div className="preview-highlight strong">
                  <div className="preview-hl-meta">
                    <span><Bookmark size={11} aria-hidden="true" /> {activeLine.speaker}</span>
                    <time className="tabular">{activeLine.time}</time>
                  </div>
                  <p>“{activeLine.text}”</p>
                  <small className="preview-hl-note">{activeLine.note}</small>
                </div>
                <div className="preview-highlight moment">
                  <div className="preview-hl-meta">
                    <span><MapPin size={11} aria-hidden="true" /> Bookmark</span>
                    <time className="tabular">04:55</time>
                  </div>
                  <p>Atomic Lua script in Redis for token bucket</p>
                </div>
              </div>
            </>
          ) : (
            <div className="preview-block preview-report-pane">
              <div className="preview-col-head">
                <span>AI evaluation</span>
                <small className="tabular">Score 84/100</small>
              </div>
              <div className="preview-report-verdict">
                <strong>Recommendation: Hire</strong>
                <p>Strong distributed systems fundamentals; clarified burst requirements upfront and chose atomic Redis coordination.</p>
              </div>
              <div className="preview-report-probes">
                <span>Next probe</span>
                <p>“How would you handle Redis failover without letting callers bypass global quotas?”</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
