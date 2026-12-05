import React, { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronUp,
  Copy,
  MessagesSquare,
  Plus,
  Send,
  Sparkles,
  Square,
  Trash2,
  UserRound,
} from 'lucide-react';
import { clock, isCovered, rubric } from '../interview.js';
import { formatThreadTime } from '../lib/chat.js';
import { initials } from '../lib/utils.js';
import { Badge, Button, Card, ConfirmDialog, EmptyState } from '../components/ui/index.js';

const SUGGESTED_PROMPTS = [
  "What were the candidate's strongest technical skills?",
  'Identify unanswered rubric criteria.',
  'Summarize problem-solving ability.',
  'Show examples of communication strengths.',
];

export function AskAiView({
  history,
  askInterviewId,
  onSelectInterview,
  chatThreads,
  askThreadId,
  chatThreadsLoading,
  chatMessages,
  chatInput,
  setChatInput,
  chatStreaming,
  chatEndRef,
  onNewChat,
  onOpenThread,
  onDeleteThread,
  onSendQuestion,
  onStopStream,
  onOpenCitation,
  onAnnounce,
}) {
  const [threadToDelete, setThreadToDelete] = useState(null);
  const [copiedMessageId, setCopiedMessageId] = useState('');
  const [expandedCitations, setExpandedCitations] = useState({});

  async function handleCopyMessage(message) {
    try {
      await navigator.clipboard.writeText(message.text);
      setCopiedMessageId(message.id);
      onAnnounce?.('Response copied to clipboard');
      window.setTimeout(() => {
        setCopiedMessageId(prev => (prev === message.id ? '' : prev));
      }, 1800);
    } catch {
      onAnnounce?.('Could not copy response', 'error');
    }
  }

  function toggleCitationExpand(citationId) {
    setExpandedCitations(prev => ({ ...prev, [citationId]: !prev[citationId] }));
  }
  const selectedInterview = history.find(item => item.id === askInterviewId) ?? null;
  const criteria = selectedInterview?.rubric?.length ? selectedInterview.rubric : rubric;
  const coveredCount = selectedInterview
    ? criteria.filter(item => isCovered(selectedInterview, item.id)).length
    : 0;

  return (
    <div className="page ask-page">
      <header className="page-title">
        <div>
          <h1>Ask AI</h1>
          <p>Investigate candidate responses, rubric gaps, and exact transcript citations for any saved interview.</p>
        </div>
      </header>

      <Card className="qa-context" aria-label="Interview context">
        <label>
          <span>Interview</span>
          <select
            aria-label="Interview"
            value={askInterviewId}
            onChange={event => void onSelectInterview(event.target.value)}
          >
            <option value="">Choose a saved interview</option>
            {history.map(item => (
              <option key={item.id} value={item.id}>{item.name} · {item.role}</option>
            ))}
          </select>
        </label>

        {selectedInterview ? (
          <div className="qa-context-details">
            <span className="id-avatar">{initials(selectedInterview.name)}</span>
            <span>
              <strong>{selectedInterview.name}</strong>
              <small>{selectedInterview.role}</small>
            </span>
            <span className="qa-context-stat tabular">
              {selectedInterview.entries.length} segments · {clock(selectedInterview.elapsed)}
            </span>
            {selectedInterview.report && <Badge tone="success">Report included</Badge>}
          </div>
        ) : (
          <p className="qa-context-empty">Questions and answers remain strictly grounded in the interview you select.</p>
        )}

        <Button
          variant="secondary"
          className="qa-new-chat"
          disabled={!askInterviewId || chatStreaming}
          onClick={onNewChat}
        >
          <Plus size={15} /> New chat
        </Button>
      </Card>

      <div className="ask-layout">
        {askInterviewId && (
          <aside className="qa-side-rail" aria-label="Interview context and threads">
            {selectedInterview && (
              <Card className="qa-brief-card">
                <div className="qa-brief-head">
                  <strong>Interview brief</strong>
                  <span className="tabular">{coveredCount}/{criteria.length} rubric</span>
                </div>
                <p className="qa-brief-question">{selectedInterview.question}</p>
                <div className="qa-brief-stats">
                  <span>{selectedInterview.pins?.length ?? 0} highlights</span>
                  <span>{selectedInterview.entries.filter(e => e.source === 'tab').length} candidate turns</span>
                </div>
              </Card>
            )}

            <Card className="qa-thread-panel" aria-label="Saved Q&A threads">
              <div className="qa-thread-heading">
                <strong>Previous threads</strong>
                <small className="tabular">{chatThreadsLoading ? 'Loading…' : `${chatThreads.length} saved`}</small>
              </div>
              {!chatThreads.length && !chatThreadsLoading && (
                <p className="qa-thread-empty">Your conversations about this candidate save here automatically.</p>
              )}
              <div className="qa-thread-list">
                {chatThreads.map(thread => (
                  <div className={`qa-thread-row ${askThreadId === thread.id ? 'current' : ''}`} key={thread.id}>
                    <button type="button" className="qa-thread-open" onClick={() => void onOpenThread(thread.id)}>
                      <strong>{thread.title || 'Interview Q&A'}</strong>
                      <small>{formatThreadTime(thread.updatedAt)} · {thread.messageCount} messages</small>
                      {thread.preview && <span>{thread.preview}</span>}
                    </button>
                    <button
                      type="button"
                      className="icon-button qa-thread-delete"
                      aria-label={`Delete chat ${thread.title}`}
                      onClick={() => setThreadToDelete(thread)}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          </aside>
        )}

        <Card className="qa-chat" aria-label="Interview Q&A chat">
          <div className="qa-chat-heading">
            <span className="qa-ai-avatar" aria-hidden="true"><Sparkles size={16} /></span>
            <div>
              <strong>Interview assistant</strong>
              <small>
                {selectedInterview
                  ? (selectedInterview.report
                    ? 'Grounded in the full transcript and evaluation report'
                    : 'Grounded in the interview transcript; cites candidate utterances')
                  : 'Select an interview above to begin'}
              </small>
            </div>
            <Badge tone={chatStreaming ? 'primary' : 'success'} dot className="qa-live-status">
              {chatStreaming ? 'Responding' : 'Transcript grounded'}
            </Badge>
          </div>

          <div className="qa-messages" role="log" aria-live="polite" aria-label="Conversation">
            {!askInterviewId && (
              <EmptyState
                icon={MessagesSquare}
                title="Choose an interview to inspect"
                description="Select a saved interview above. HireLens reads the full transcript, keeps follow-ups in context, and links answers directly to timestamped quotes."
              />
            )}

            {askInterviewId && !chatMessages.length && (
              <div className="qa-empty">
                <span className="qa-empty-icon" aria-hidden="true"><Sparkles size={20} /></span>
                <h2>What would you like to know?</h2>
                <p>Ask a question in plain language or start from a prompt below. Every claim cites the transcript.</p>
                <div className="qa-suggestions">
                  {SUGGESTED_PROMPTS.map(prompt => (
                    <button
                      key={prompt}
                      type="button"
                      disabled={chatStreaming}
                      onClick={() => void onSendQuestion(null, prompt)}
                    >
                      <span>{prompt}</span>
                      <ArrowUpRight size={14} aria-hidden="true" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {chatMessages.map(message => (
              <article className={`qa-message ${message.role === 'user' ? 'from-user' : 'from-ai'}`} key={message.id}>
                <span className={`qa-message-avatar ${message.role === 'user' ? 'user' : ''}`} aria-hidden="true">
                  {message.role === 'user' ? <UserRound size={15} /> : <Sparkles size={14} />}
                </span>
                <div className="qa-message-content">
                  <div className="qa-message-meta">
                    <span>{message.role === 'user' ? 'You' : 'HireLens'}</span>
                    {message.streaming && (
                      <span className="qa-generating">
                        Writing answer<span className="typing-dots"><i /><i /><i /></span>
                      </span>
                    )}
                    {message.stopped && <span className="qa-stopped">Stopped</span>}
                    {message.role === 'assistant' && message.text && !message.streaming && (
                      <button
                        type="button"
                        className="qa-copy-btn"
                        aria-label="Copy AI response"
                        onClick={() => void handleCopyMessage(message)}
                      >
                        {copiedMessageId === message.id ? <Check size={12} /> : <Copy size={12} />}
                        {copiedMessageId === message.id ? 'Copied' : 'Copy'}
                      </button>
                    )}
                  </div>
                  {message.text && (
                    <p className={message.streaming ? 'streaming-text' : ''}>
                      {message.text}
                      {message.streaming && <span className="stream-cursor" aria-hidden="true" />}
                    </p>
                  )}
                  {message.error && (
                    <div className="qa-message-error" role="alert">
                      {message.error}
                      <button type="button" onClick={() => void onSendQuestion(null, message.question)}>Try again</button>
                    </div>
                  )}
                  {!!message.citations?.length && (
                    <div className="qa-citations">
                      <span>Sources from transcript</span>
                      {message.citations.map(citation => {
                        const isExpanded = Boolean(expandedCitations[citation.id]);
                        return (
                          <div key={citation.id} className="qa-citation-card">
                            <div className="qa-citation-row">
                              <button type="button" className="qa-citation-jump" onClick={() => onOpenCitation(citation)}>
                                <span className="qa-source-time tabular">{clock(citation.time)}</span>
                                <span>
                                  <strong>“{citation.answer}”</strong>
                                  <small>Asked: {citation.question}</small>
                                </span>
                                <span className="qa-source-arrow" aria-hidden="true"><ArrowUpRight size={14} /></span>
                              </button>
                              <button
                                type="button"
                                className="qa-citation-toggle"
                                aria-expanded={isExpanded}
                                aria-label={isExpanded ? 'Hide citation context' : 'Expand citation context'}
                                onClick={() => toggleCitationExpand(citation.id)}
                              >
                                {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                              </button>
                            </div>
                            {isExpanded && (
                              <div className="qa-citation-expand">
                                <p><strong>Prompt context:</strong> {citation.question || 'Candidate statement during interview'}</p>
                                <p><strong>Transcript excerpt:</strong> “{citation.answer}”</p>
                                <button type="button" className="pin-jump-link" onClick={() => onOpenCitation(citation)}>
                                  Open in Interview Room <ArrowUpRight size={12} />
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </article>
            ))}
            <div ref={chatEndRef} />
          </div>

          <form className="qa-composer" onSubmit={event => void onSendQuestion(event)}>
            <label className="sr-only" htmlFor="qa-prompt">Ask a question about this interview</label>
            <textarea
              id="qa-prompt"
              value={chatInput}
              maxLength={500}
              disabled={!askInterviewId || chatStreaming}
              placeholder={askInterviewId ? 'Ask a question about this candidate…' : 'Select an interview first'}
              onChange={event => setChatInput(event.target.value)}
              onKeyDown={event => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  void onSendQuestion(null);
                }
              }}
            />
            <div className="qa-composer-footer">
              <span>Answers are grounded in the transcript. Verify critical claims with the cited timestamps.</span>
              <div>
                {chatStreaming ? (
                  <Button type="button" variant="secondary" className="qa-stop-button" onClick={onStopStream}>
                    <Square size={12} /> Stop
                  </Button>
                ) : (
                  <Button type="submit" variant="primary" disabled={!askInterviewId || !chatInput.trim()}>
                    <Send size={14} /> Send
                  </Button>
                )}
              </div>
            </div>
          </form>
        </Card>
      </div>

      <ConfirmDialog
        open={Boolean(threadToDelete)}
        title="Delete chat thread?"
        description={`Remove “${threadToDelete?.title || 'Interview Q&A'}” permanently? This cannot be undone.`}
        confirmLabel="Delete thread"
        onCancel={() => setThreadToDelete(null)}
        onConfirm={() => {
          if (threadToDelete) void onDeleteThread(threadToDelete.id);
          setThreadToDelete(null);
        }}
      />
    </div>
  );
}
