import React from 'react';
import { Mic, Plus, Sparkles, X } from 'lucide-react';
import { rubric } from '../interview.js';
import { Modal } from './Modal.jsx';

export function NewInterviewModal({
  open,
  configured,
  draftRole,
  setDraftRole,
  draftInterviewQuestion,
  setDraftInterviewQuestion,
  draftRubric,
  setDraftRubric,
  rubricMode,
  setRubricMode,
  rubricFocus,
  setRubricFocus,
  rubricError,
  setRubricError,
  rubricBusy,
  onGenerateRubric,
  onStartInterview,
  onClose,
}) {
  if (!open) return null;

  return (
    <Modal title="New interview" onClose={onClose}>
      <form className="hl-form" onSubmit={onStartInterview}>
        {configured !== true && (
          <p className="error-note" role="alert">
            {configured === null
              ? 'Checking Gemini setup…'
              : 'Set GEMINI_API_KEY on the local server to enable live transcription.'}
          </p>
        )}

        <div className="form-row-2">
          <label>
            Candidate name
            <input name="name" placeholder="e.g. Jordan Lee" maxLength={80} required autoFocus />
          </label>
          <label>
            Role
            <input
              name="role"
              value={draftRole}
              onChange={event => { setDraftRole(event.target.value); setRubricError(''); }}
              placeholder="e.g. Senior Backend Engineer"
              maxLength={100}
              required
            />
          </label>
        </div>

        <label>
          Interview question
          <textarea
            name="question"
            value={draftInterviewQuestion}
            onChange={event => { setDraftInterviewQuestion(event.target.value); setRubricError(''); }}
            placeholder="e.g. Design a rate limiter for a public API."
            maxLength={1000}
            required
          />
        </label>

        <section className="rubric-builder" aria-label="Build interview rubric">
          <div className="rubric-builder-heading">
            <div>
              <h3>Interview rubric</h3>
              <p>Choose the skills and signals HireLens should track live.</p>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => setDraftRubric(rubric.map(item => ({ ...item })))}
            >
              Use starter rubric
            </button>
          </div>

          <div className="rubric-builder-tabs" role="tablist" aria-label="Rubric creation method">
            <button
              type="button"
              role="tab"
              aria-selected={rubricMode === 'write'}
              className={rubricMode === 'write' ? 'active' : ''}
              onClick={() => setRubricMode('write')}
            >
              Write my own
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={rubricMode === 'ai'}
              className={rubricMode === 'ai' ? 'active' : ''}
              onClick={() => setRubricMode('ai')}
            >
              <Sparkles size={14} /> Generate with AI
            </button>
          </div>

          {rubricMode === 'ai' && (
            <div className="rubric-ai-panel">
              <label>
                What should the AI emphasize? <span>Optional</span>
                <textarea
                  value={rubricFocus}
                  onChange={event => setRubricFocus(event.target.value)}
                  maxLength={500}
                  placeholder="e.g. Focus on distributed systems, reliability, and operational trade-offs."
                />
              </label>
              <button
                type="button"
                className="button secondary"
                onClick={() => void onGenerateRubric()}
                disabled={rubricBusy || !draftRole.trim() || !draftInterviewQuestion.trim()}
              >
                <Sparkles size={15} />
                {rubricBusy ? 'Generating…' : 'Generate rubric'}
              </button>
            </div>
          )}

          {rubricMode === 'write' && (
            <div className="rubric-draft-list">
              {draftRubric.map((item, index) => (
                <div className="rubric-draft-row" key={item.id}>
                  <label>
                    <span>Category</span>
                    <input
                      aria-label={`Criterion ${index + 1} category`}
                      value={item.group}
                      maxLength={60}
                      onChange={event => {
                        const value = event.target.value;
                        setDraftRubric(prev => prev.map(row => row.id === item.id ? { ...row, group: value } : row));
                        setRubricError('');
                      }}
                      required
                    />
                  </label>
                  <label>
                    <span>Criterion</span>
                    <input
                      aria-label={`Criterion ${index + 1}`}
                      value={item.label}
                      maxLength={160}
                      placeholder="What should the candidate demonstrate?"
                      onChange={event => {
                        const value = event.target.value;
                        setDraftRubric(prev => prev.map(row => row.id === item.id ? { ...row, label: value } : row));
                        setRubricError('');
                      }}
                      required
                    />
                  </label>
                  <button
                    type="button"
                    className="icon-button rubric-remove"
                    aria-label={`Remove criterion ${index + 1}`}
                    onClick={() => setDraftRubric(prev => prev.filter(row => row.id !== item.id))}
                  >
                    <X size={16} />
                  </button>
                </div>
              ))}
              <button
                type="button"
                className="rubric-add"
                disabled={draftRubric.length >= 12}
                onClick={() => setDraftRubric(prev => [...prev, { id: `custom-${crypto.randomUUID()}`, group: 'Technical depth', label: '' }])}
              >
                <Plus size={15} /> Add criterion <small className="tabular">{draftRubric.length}/12</small>
              </button>
            </div>
          )}

          {rubricError && <p className="rubric-builder-error" role="alert">{rubricError}</p>}
        </section>

        <p className="form-note">
          Your browser will ask for microphone permission when the room opens. Connect the candidate’s meeting tab once inside.
        </p>

        <div className="modal-actions">
          <button type="button" className="button secondary" onClick={onClose}>Cancel</button>
          <button type="submit" className="button primary" disabled={configured !== true || rubricBusy}>
            <Mic size={16} /> Start interview
          </button>
        </div>
      </form>
    </Modal>
  );
}
