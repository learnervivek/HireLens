import React from 'react';
import { Bookmark, Check, Clock3, MapPin } from 'lucide-react';

const TRANSCRIPT = [
  {
    speaker: 'Interviewer',
    role: 'mic',
    time: '04:12',
    text: 'How would you enforce rate limits across multiple API servers without a bottleneck?',
  },
  {
    speaker: 'Candidate',
    role: 'tab',
    time: '04:28',
    text: 'Before picking an algorithm, are we limiting per API key or per user? And should short bursts be allowed?',
    pinned: true,
  },
  {
    speaker: 'Interviewer',
    role: 'mic',
    time: '04:41',
    text: 'Per API key, and short bursts are fine as long as the global limit holds.',
  },
  {
    speaker: 'Candidate',
    role: 'tab',
    time: '04:55',
    text: 'I would use a token bucket stored in Redis with an atomic Lua script so concurrent requests never double-spend tokens.',
  },
];

const RUBRIC = [
  { label: 'Clarifies requirements and assumptions', covered: true, score: '5/5' },
  { label: 'Defines components and data flow', covered: true, score: '4/5' },
  { label: 'Explains trade-offs and failure modes', covered: false, score: 'Pending' },
];

export function HeroTranscriptDemo() {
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
        <div className="preview-timer tabular">
          <Clock3 size={13} aria-hidden="true" />
          <span>14:22</span>
        </div>
      </div>

      <div className="preview-grid">
        <div className="preview-col preview-transcript">
          <div className="preview-col-head">
            <span>Live transcript</span>
            <small className="tabular">4 segments</small>
          </div>
          <div className="preview-lines">
            {TRANSCRIPT.map(line => (
              <div key={line.time} className={`preview-line ${line.pinned ? 'is-pinned' : ''}`}>
                <div className="preview-line-meta">
                  <span className={`preview-speaker ${line.role}`}>{line.speaker}</span>
                  <time className="tabular">{line.time}</time>
                </div>
                <p>{line.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="preview-col preview-side">
          <div className="preview-block">
            <div className="preview-col-head">
              <span>Skill rubric</span>
              <small className="tabular">4 / 6 covered</small>
            </div>
            <div className="preview-rubric-list">
              {RUBRIC.map(item => (
                <div key={item.label} className="preview-rubric-row">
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
              <span>Highlights</span>
              <small className="tabular">2</small>
            </div>
            <div className="preview-highlight strong">
              <div className="preview-hl-meta">
                <span><Bookmark size={11} aria-hidden="true" /> Strong Signal</span>
                <time className="tabular">04:28</time>
              </div>
              <p>“Before picking an algorithm, are we limiting per API key or per user?”</p>
            </div>
            <div className="preview-highlight moment">
              <div className="preview-hl-meta">
                <span><MapPin size={11} aria-hidden="true" /> Bookmark</span>
                <time className="tabular">04:55</time>
              </div>
              <p>Atomic Lua script in Redis for token bucket</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
