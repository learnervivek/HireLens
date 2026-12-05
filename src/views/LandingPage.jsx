'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  Bookmark,
  Check,
  ChevronDown,
  FileText,
  Lock,
  Menu,
  Mic,
  Monitor,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { HeroTranscriptDemo } from '../landing/HeroTranscriptDemo.jsx';
import { ThemeToggle } from '../components/ThemeToggle.jsx';
import { useInView } from '../hooks/useInView.js';
import '../landing/landing.css';

const FAQ_ITEMS = [
  {
    q: 'Does HireLens join the video call as a meeting bot?',
    a: 'No. HireLens runs directly inside your browser tab using microphone access and standard Chrome or Edge tab-audio sharing. Candidates only see the regular video call.',
  },
  {
    q: 'Which browsers support live tab-audio capture?',
    a: 'Desktop Chrome and Microsoft Edge support both microphone capture and Share tab audio via getDisplayMedia. Safari and Firefox do not currently expose reliable tab-audio sharing.',
  },
  {
    q: 'Can interviewers edit rubrics or override AI scores?',
    a: 'Yes. Every interview lets you write custom rubric criteria or generate one from a role prompt, and during or after the call you can set manual 1–5 scores that override AI estimates.',
  },
  {
    q: 'What export formats are included for hiring debriefs?',
    a: 'Completed reports can be printed cleanly, exported as structured Markdown, or downloaded as a formatted PDF scorecard with timestamps and direct candidate quotes.',
  },
];

function Reveal({ children, className = '' }) {
  const [ref, inView] = useInView({ threshold: 0.08, once: true });
  return (
    <div ref={ref} className={`landing-reveal ${inView ? 'is-visible' : ''} ${className}`}>
      {children}
    </div>
  );
}

function goToApp() {
  window.location.href = '/app';
}

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  function closeMobileMenu() {
    setMobileMenuOpen(false);
  }

  return (
    <div className="landing">
      <header className="landing-nav">
        <div className="landing-wrap landing-nav-inner">
          <a className="landing-logo" href="/">
            <span className="brand-icon" aria-hidden="true">
              <AudioLines size={18} strokeWidth={2.2} />
            </span>
            <span>HireLens</span>
          </a>

          <nav className="landing-nav-links" aria-label="Primary">
            <a href="#product">Product</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
          </nav>

          <div className="landing-nav-actions">
            <ThemeToggle />
            <button type="button" className="button secondary landing-nav-ghost" onClick={goToApp}>
              Sign in
            </button>
            <button type="button" className="button primary" onClick={goToApp}>
              Get started
            </button>
            <button
              type="button"
              className="landing-mobile-toggle"
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileMenuOpen(open => !open)}
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>
        {mobileMenuOpen && (
          <nav className="landing-mobile-drawer" aria-label="Mobile navigation">
            <a href="#product" onClick={closeMobileMenu}>Product</a>
            <a href="#features" onClick={closeMobileMenu}>Features</a>
            <a href="#how" onClick={closeMobileMenu}>How it works</a>
            <a href="#faq" onClick={closeMobileMenu}>FAQ</a>
            <div className="landing-mobile-cta">
              <button type="button" className="button secondary" onClick={goToApp}>Sign in</button>
              <button type="button" className="button primary" onClick={goToApp}>Get started</button>
            </div>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section className="landing-hero">
          <div className="landing-wrap landing-hero-inner">
            <div className="landing-hero-copy">
              <h1>Make Every Interview Count.</h1>
              <p className="landing-lede">
                Capture conversations, identify meaningful evidence, and create structured candidate evaluations — all from your browser.
              </p>
              <div className="landing-hero-cta">
                <button type="button" className="button primary landing-cta-main" onClick={goToApp}>
                  Start an Interview
                  <ArrowRight size={16} aria-hidden="true" />
                </button>
                <a className="button secondary landing-cta-secondary" href="#features">
                  Explore Features
                </a>
              </div>
              <p className="landing-browser-note">
                Runs in desktop Chrome and Edge. No meeting bots or desktop installs required.
              </p>
            </div>

            <div className="landing-hero-visual">
              <HeroTranscriptDemo />
            </div>
          </div>
        </section>

        {/* 1. Problem and Solution */}
        <section id="product" className="landing-section landing-surface-band">
          <div className="landing-wrap">
            <div className="landing-section-head">
              <p className="landing-eyebrow">Problem &amp; solution</p>
              <h2>Stay present in the conversation without losing the details</h2>
              <p>
                Back-to-back interviews leave hiring teams piecing together fragmented notes after the call ends.
              </p>
            </div>

            <div className="compare-grid">
              <div className="compare-col">
                <h3>Manual note-taking</h3>
                <ul>
                  <li>Typing during technical or behavioral probes breaks interviewer focus</li>
                  <li>Video-call audio and in-room notes live in separate tools</li>
                  <li>Hiring debriefs rely on memory rather than verbatim candidate quotes</li>
                </ul>
              </div>
              <div className="compare-col is-highlighted">
                <h3>With HireLens</h3>
                <ul>
                  <li>Captures microphone and shared meeting tab audio in one timeline</li>
                  <li>Maps candidate answers directly to your role rubric as you talk</li>
                  <li>Produces structured reports and grounded Q&amp;A immediately after the call</li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 2. How HireLens Works */}
        <section id="how" className="landing-section">
          <div className="landing-wrap">
            <div className="landing-section-head">
              <p className="landing-eyebrow">How it works</p>
              <h2>Three steps from setup to hiring debrief</h2>
            </div>

            <ol className="how-steps">
              <li className="how-step">
                <span className="how-step-num tabular">01</span>
                <h3>Set candidate &amp; rubric</h3>
                <p>Enter the candidate, role, and prompt. Use the default criteria, edit your own, or draft a tailored rubric with AI.</p>
              </li>
              <li className="how-step">
                <span className="how-step-num tabular">02</span>
                <h3>Capture mic &amp; tab audio</h3>
                <p>Connect your microphone and share the meeting tab’s audio. Transcripts stream live with clear speaker labels.</p>
              </li>
              <li className="how-step">
                <span className="how-step-num tabular">03</span>
                <h3>Review evidence &amp; report</h3>
                <p>Pin strong signals or red flags during the call, then generate a structured evaluation report or export PDF and Markdown.</p>
              </li>
            </ol>
          </div>
        </section>

        {/* 3 & 4. Live Transcription + Evidence-Based Evaluation */}
        <section id="features" className="landing-section landing-surface-band">
          <div className="landing-wrap spotlight-stack">
            <div className="spotlight-row">
              <div className="spotlight-copy">
                <p className="landing-eyebrow">Live transcription</p>
                <h2>Dual-source audio in one speaker-labeled timeline</h2>
                <p>
                  Separate interviewer questions from candidate responses automatically. Search across the transcript live, pause auto-scroll when reviewing earlier answers, and see interim speech as it arrives.
                </p>
                <ul className="check-list">
                  <li><Check size={15} /> Clear Interviewer vs. Candidate labels</li>
                  <li><Check size={15} /> Subtle timestamps on every segment</li>
                  <li><Check size={15} /> Works with Google Meet, Zoom web, or in-person mic</li>
                </ul>
              </div>
              <div className="spotlight-panel">
                <div className="mini-transcript">
                  <div className="mini-line">
                    <span className="mini-role mic">Interviewer</span>
                    <time className="tabular">02:14</time>
                    <p>What happens if Redis becomes unreachable during peak traffic?</p>
                  </div>
                  <div className="mini-line">
                    <span className="mini-role tab">Candidate</span>
                    <time className="tabular">02:27</time>
                    <p>We’d fail open on read endpoints and enforce a local fallback bucket per instance for thirty seconds.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="spotlight-row is-reversed">
              <div className="spotlight-copy">
                <p className="landing-eyebrow">Evidence-based evaluation</p>
                <h2>Connect rubric criteria to exact candidate quotes</h2>
                <p>
                  Keep your rubric visible alongside the transcript. HireLens highlights covered criteria as the candidate speaks, suggests targeted follow-up questions, and lets you bookmark Strong Signals or Red Flags in one click.
                </p>
                <ul className="check-list">
                  <li><Check size={15} /> Live rubric coverage progress &amp; manual scoring</li>
                  <li><Check size={15} /> One-click timestamp bookmarks during live calls</li>
                  <li><Check size={15} /> AI-proposed follow-up probes for uncovered areas</li>
                </ul>
              </div>
              <div className="spotlight-panel">
                <div className="mini-evidence">
                  <div className="mini-evidence-head">
                    <span><Bookmark size={13} /> Strong Signal</span>
                    <time className="tabular">02:27</time>
                  </div>
                  <p>“We’d fail open on read endpoints and enforce a local fallback bucket per instance.”</p>
                  <small>Linked to: Explains trade-offs and failure modes</small>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5 & 6. AI Reports + Ask AI */}
        <section className="landing-section">
          <div className="landing-wrap dual-feature-grid">
            <div className="feature-panel">
              <div className="feature-panel-icon"><FileText size={18} /></div>
              <p className="landing-eyebrow">AI-generated interview reports</p>
              <h3>Shareable scorecards built for hiring managers</h3>
              <p>
                Generate an executive summary, skill-by-skill breakdown, question coverage, and suggested follow-ups in seconds. Every AI conclusion sits alongside direct transcript quotes so hiring panels stay in control.
              </p>
              <div className="feature-panel-meta">
                <span>Export PDF</span>
                <span>Download Markdown</span>
                <span>Print layout</span>
              </div>
            </div>

            <div className="feature-panel">
              <div className="feature-panel-icon"><Sparkles size={18} /></div>
              <p className="landing-eyebrow">Ask AI about your interviews</p>
              <h3>Query saved transcripts with verifiable citations</h3>
              <p>
                Ask specific questions across any completed interview — like what trade-offs a candidate discussed or which criteria lacked depth. Every answer links directly to the timestamped utterance.
              </p>
              <div className="feature-panel-meta">
                <span>Thread history</span>
                <span>Streaming answers</span>
                <span>Clickable timestamps</span>
              </div>
            </div>
          </div>
        </section>

        {/* 7. Browser-based workflow */}
        <section className="landing-section landing-surface-band">
          <div className="landing-wrap">
            <div className="landing-section-head">
              <p className="landing-eyebrow">Browser-based workflow</p>
              <h2>Zero installs, zero meeting bots</h2>
              <p>Everything runs natively inside Chrome or Edge using standard browser audio permissions.</p>
            </div>

            <div className="browser-grid">
              <div className="browser-item">
                <Mic size={18} />
                <h3>Microphone audio</h3>
                <p>Captures the interviewer’s voice cleanly with echo cancellation directly in the tab.</p>
              </div>
              <div className="browser-item">
                <Monitor size={18} />
                <h3>Shared tab audio</h3>
                <p>Select your call tab and enable “Share tab audio” — no external bot joins the candidate’s call.</p>
              </div>
              <div className="browser-item">
                <ShieldCheck size={18} />
                <h3>Automatic persistence</h3>
                <p>Transcripts, rubric updates, highlights, and Q&amp;A threads autosave to your account.</p>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Privacy and trust */}
        <section className="landing-section">
          <Reveal>
            <div className="landing-wrap trust-box">
              <div className="trust-head">
                <Lock size={18} />
                <div>
                  <p className="landing-eyebrow">Privacy &amp; trust</p>
                  <h2>Built for private hiring teams and human judgment</h2>
                </div>
              </div>
              <div className="trust-grid">
                <div>
                  <h4>Account-isolated data</h4>
                  <p>Interviews, transcripts, and AI chat threads are stored per authenticated account.</p>
                </div>
                <div>
                  <h4>Decision support, not autopilot</h4>
                  <p>AI recommendations summarize evidence and highlight gaps; final hiring decisions stay human.</p>
                </div>
                <div>
                  <h4>Explicit permission prompts</h4>
                  <p>Audio capture begins only when you explicitly connect your microphone or browser tab.</p>
                </div>
                <div>
                  <h4>Verifiable evidence</h4>
                  <p>Reports and Q&amp;A answers trace back to verbatim transcript segments and timestamps.</p>
                </div>
              </div>
            </div>
          </Reveal>
        </section>

        {/* 8b. FAQ Accordion */}
        <section id="faq" className="landing-section landing-surface-band">
          <Reveal>
            <div className="landing-wrap">
              <div className="landing-section-head">
                <p className="landing-eyebrow">Frequently asked</p>
                <h2>Practical details before your first interview</h2>
              </div>
              <div className="landing-faq-list">
                {FAQ_ITEMS.map(item => (
                  <details key={item.q} className="landing-faq-item">
                    <summary>
                      <span>{item.q}</span>
                      <ChevronDown size={16} aria-hidden="true" />
                    </summary>
                    <p>{item.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </Reveal>
        </section>

        {/* 9. Final CTA */}
        <section className="landing-cta-section">
          <div className="landing-wrap landing-cta-box">
            <div>
              <h2>Run structured interviews without the note-taking tax</h2>
              <p>Create an account or sign in to start your first browser-based interview room.</p>
            </div>
            <div className="landing-cta-actions">
              <button type="button" className="button primary landing-cta-main" onClick={goToApp}>
                Start an Interview
                <ArrowRight size={16} aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 10. Footer */}
      <footer className="landing-footer">
        <div className="landing-wrap landing-footer-inner">
          <div className="landing-footer-brand">
            <a className="landing-logo" href="/">
              <span className="brand-icon" aria-hidden="true"><AudioLines size={16} /></span>
              <span>HireLens</span>
            </a>
            <p>Browser-native interview transcription, rubrics, and candidate evaluation.</p>
          </div>
          <div className="landing-footer-links">
            <a href="#product">Product</a>
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#faq">FAQ</a>
            <button type="button" className="text-button" onClick={goToApp}>Sign in</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
