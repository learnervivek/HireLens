import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, Check, LogOut, Plus, Search } from 'lucide-react';
import { openAudioSource } from './audio.js';
import {
  clock, createEmptySession, highlightLabels, isCovered, resolveMomentEntryId,
  rubric, sample, sortPinsByTime, validRubric,
} from './interview.js';
import { reportMarkdown } from './lib/report.js';
import { serializeChatMessages } from './lib/chat.js';
import { createAskStreamPainter, readInterviewAskStream } from './lib/ask-stream.js';
import { readableAnswer } from './lib/utils.js';
import { AuthLoading, AuthScreen } from './components/AuthScreen.jsx';
import { CommandPalette } from './components/CommandPalette.jsx';
import { Modal } from './components/Modal.jsx';
import { NewInterviewModal } from './components/NewInterviewModal.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { AskAiView } from './views/AskAiView.jsx';
import { DashboardView } from './views/DashboardView.jsx';
import { InterviewRoomView } from './views/InterviewRoomView.jsx';
import { PastInterviewsView } from './views/PastInterviewsView.jsx';
import { ReportPage } from './views/ReportPage.jsx';
import { SettingsView } from './views/SettingsView.jsx';

const viewTitles = {
  dashboard: 'Dashboard',
  workspace: 'Interview room',
  history: 'Past interviews',
  report: 'Candidate reports',
  ask: 'Ask AI',
  settings: 'Settings',
};

export default function App() {
  const [session, setSession] = useState(createEmptySession);
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authBusy, setAuthBusy] = useState(false);
  const [authMode, setAuthMode] = useState('login');
  const [authError, setAuthError] = useState('');
  const [view, setView] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [historyPreset, setHistoryPreset] = useState(null);
  const [sources, setSources] = useState({});
  const [drafts, setDrafts] = useState({});
  const [selected, setSelected] = useState('');
  const [quote, setQuote] = useState('');
  const [dialog, setDialog] = useState('');
  const [draftRubric, setDraftRubric] = useState(() => rubric.map(item => ({ ...item })));
  const [rubricMode, setRubricMode] = useState('write');
  const [rubricFocus, setRubricFocus] = useState('');
  const [rubricError, setRubricError] = useState('');
  const [rubricBusy, setRubricBusy] = useState(false);
  const [draftRole, setDraftRole] = useState('');
  const [draftInterviewQuestion, setDraftInterviewQuestion] = useState('');
  const [configured, setConfigured] = useState(null);
  const [notice, setNotice] = useState('');
  const [noticeTone, setNoticeTone] = useState('success');
  const [audioError, setAudioError] = useState('');
  const [saveStatus, setSaveStatus] = useState('');
  const [analysis, setAnalysis] = useState({ pending: false, error: '', retry: 0 });
  const [askInterviewId, setAskInterviewId] = useState('');
  const [chatInput, setChatInput] = useState('');
  const [chatMessages, setChatMessages] = useState([]);
  const [chatStreaming, setChatStreaming] = useState(false);
  const [chatThreads, setChatThreads] = useState([]);
  const [askThreadId, setAskThreadId] = useState('');
  const [chatThreadsLoading, setChatThreadsLoading] = useState(false);
  const [reportInterviewId, setReportInterviewId] = useState('current');
  const [reportState, setReportState] = useState({ pending: false, error: '' });

  const connections = useRef({});
  const saveQueue = useRef(Promise.resolve());
  const currentId = useRef('draft');
  const startAt = useRef(0);
  const toastTimer = useRef();
  const chatEnd = useRef();
  const chatAbort = useRef();
  const askThreadIdRef = useRef('');

  const active = session.status === 'active';
  const stopping = session.status === 'stopping';
  const ended = session.status === 'done';
  const hasActiveSession = session.status !== 'idle' || Boolean(session.question);
  const selectedEntry = session.entries.find(entry => entry.id === selected);
  const sessionRubric = session.rubric?.length ? session.rubric : rubric;
  const lastCandidate = session.entries.findLast(entry => entry.source === 'tab')?.id;

  useEffect(() => { chatEnd.current?.scrollIntoView({ block: 'end' }); }, [chatMessages]);
  useEffect(() => { askThreadIdRef.current = askThreadId; }, [askThreadId]);

  useEffect(() => {
    if (!user) return;
    function handleCommandShortcut(event) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen(open => !open);
      }
    }
    window.addEventListener('keydown', handleCommandShortcut);
    return () => window.removeEventListener('keydown', handleCommandShortcut);
  }, [user]);

  useEffect(() => {
    const statusReq = fetch('/api/status')
      .then(res => (res.ok ? res.json() : { configured: false }))
      .catch(() => ({ configured: false }));
    const meReq = fetch('/api/auth/me').catch(() => null);

    Promise.all([statusReq, meReq]).then(async ([info, me]) => {
      setConfigured(Boolean(info?.configured));
      if (me?.ok) {
        const data = await me.json();
        setUser(data.user);
        setHistoryLoading(true);
        const saved = await fetch('/api/interviews').catch(() => null).finally(() => setHistoryLoading(false));
        if (saved?.ok) setHistory((await saved.json()).interviews);
      }
    }).catch(() => setConfigured(false)).finally(() => setAuthLoading(false));
    return () => Object.values(connections.current).forEach(connection => connection.stop());
  }, []);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startAt.current) / 1000);
      setSession(previous => ({ ...previous, elapsed }));
    }, 1000);
    return () => clearInterval(timer);
  }, [active]);

  useEffect(() => {
    if (!ended || session.demo) return;
    void saveInterview(session);
  }, [ended, session]);

  useEffect(() => {
    if (!user || session.demo || session.status === 'idle' || !session.question) return;
    if (!active && !stopping && !ended) return;
    if (!session.entries.length && !session.pins.length) return;
    const timer = setTimeout(() => { void saveInterview(session); }, 1200);
    return () => clearTimeout(timer);
  }, [
    session.id, session.entries, session.pins, session.evidence, session.overrides,
    session.followup, session.rubric, session.report, session.question, session.status,
    user, active, stopping, ended,
  ]);

  function saveInterview(interview) {
    if (!user || !interview.question) return;
    setSaveStatus('Saving…');
    saveQueue.current = saveQueue.current.catch(() => {}).then(async () => {
      const response = await fetch(`/api/interviews/${encodeURIComponent(interview.id)}`, {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          interviewId: interview.id,
          name: interview.name,
          role: interview.role,
          question: interview.question,
          rubric: interview.rubric?.length ? interview.rubric : rubric,
          elapsed: interview.elapsed,
          entries: interview.entries,
          pins: interview.pins,
          evidence: interview.evidence,
          overrides: interview.overrides,
          followup: interview.followup,
          report: interview.report ?? null,
        }),
      }).catch(() => null);
      if (!response?.ok) {
        setSaveStatus('Save paused');
        return;
      }
      const { interview: saved } = await response.json();
      setHistory(previous => [saved, ...previous.filter(item => item.id !== saved.id)].slice(0, 50));
      setSaveStatus('Saved');
    });
    return saveQueue.current;
  }

  async function deleteInterview(interviewId) {
    const response = await fetch(`/api/interviews/${encodeURIComponent(interviewId)}`, { method: 'DELETE' }).catch(() => null);
    if (!response?.ok) {
      announce('Could not delete this interview.', 'error');
      return;
    }
    setHistory(previous => previous.filter(item => item.id !== interviewId));
    if (session.id === interviewId) {
      currentId.current = 'draft';
      setSession(createEmptySession());
      setSaveStatus('');
    }
    if (askInterviewId === interviewId) {
      setAskInterviewId('');
      setChatThreads([]);
      setChatMessages([]);
    }
    if (reportInterviewId === interviewId) setReportInterviewId('current');
    announce('Interview deleted');
  }

  async function submitAuth(event) {
    event.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    const form = new FormData(event.currentTarget);
    const payload = Object.fromEntries(form);
    try {
      const response = await fetch(`/api/auth/${authMode === 'register' ? 'register' : 'login'}`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const body = await response.text();
      let result;
      try { result = JSON.parse(body); }
      catch { throw new Error('The HireLens server needs a restart. Stop it and run npm run dev again.'); }
      if (!response.ok) throw new Error(result.error || 'Could not sign in.');
      setUser(result.user);
      setHistoryLoading(true);
      const saved = await fetch('/api/interviews').finally(() => setHistoryLoading(false));
      if (saved.ok) setHistory((await saved.json()).interviews);
    } catch (error) { setAuthError(error.message); }
    finally { setAuthBusy(false); }
  }

  async function signOut() {
    chatAbort.current?.abort();
    if (active || stopping) endInterview();
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    setHistory([]);
    setAskInterviewId('');
    setAskThreadId('');
    setChatThreads([]);
    setChatMessages([]);
    setSession(createEmptySession());
    setSaveStatus('');
    setView('dashboard');
  }

  function updateChatMessage(id, update) {
    setChatMessages(messages => messages.map(message => message.id === id ? { ...message, ...update } : message));
  }

  async function loadChatThreads(interviewId) {
    if (!user || !interviewId) {
      setChatThreads([]);
      return [];
    }
    setChatThreadsLoading(true);
    try {
      const response = await fetch(`/api/interviews/${encodeURIComponent(interviewId)}/chats`);
      if (!response.ok) return [];
      const data = await response.json();
      const threads = data.threads ?? [];
      setChatThreads(threads);
      return threads;
    } finally {
      setChatThreadsLoading(false);
    }
  }

  async function openChatThread(threadId) {
    if (!askInterviewId || !threadId) return;
    chatAbort.current?.abort();
    const response = await fetch(`/api/interviews/${encodeURIComponent(askInterviewId)}/chats/${encodeURIComponent(threadId)}`);
    if (!response.ok) {
      announce('Could not open this chat.');
      return;
    }
    const { thread } = await response.json();
    setAskThreadId(thread.id);
    setChatMessages((thread.messages ?? []).map(message => ({ ...message, citations: message.citations ?? [] })));
  }

  async function ensureChatThread() {
    if (askThreadIdRef.current) return askThreadIdRef.current;
    if (!askInterviewId || !user) return '';
    const response = await fetch(`/api/interviews/${encodeURIComponent(askInterviewId)}/chats`, {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}',
    });
    if (!response.ok) return '';
    const { thread } = await response.json();
    setAskThreadId(thread.id);
    askThreadIdRef.current = thread.id;
    setChatThreads(previous => [thread, ...previous.filter(item => item.id !== thread.id)]);
    return thread.id;
  }

  async function persistChatThread(threadId, messages) {
    if (!user || !askInterviewId || !threadId) return;
    const response = await fetch(`/api/interviews/${encodeURIComponent(askInterviewId)}/chats/${encodeURIComponent(threadId)}`, {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: serializeChatMessages(messages) }),
    }).catch(() => null);
    if (!response?.ok) return;
    const { thread } = await response.json();
    setChatThreads(previous => [
      { id: thread.id, title: thread.title, updatedAt: thread.updatedAt, preview: thread.preview, messageCount: thread.messageCount },
      ...previous.filter(item => item.id !== thread.id),
    ]);
  }

  async function selectAskInterview(interviewId) {
    chatAbort.current?.abort();
    setAskInterviewId(interviewId);
    setAskThreadId('');
    setChatMessages([]);
    if (!interviewId) {
      setChatThreads([]);
      return;
    }
    const threads = await loadChatThreads(interviewId);
    if (threads[0]?.id) await openChatThread(threads[0].id);
  }

  function startNewAskChat() {
    chatAbort.current?.abort();
    setAskThreadId('');
    askThreadIdRef.current = '';
    setChatMessages([]);
  }

  async function deleteChatThread(threadId) {
    if (!askInterviewId || !threadId) return;
    const response = await fetch(`/api/interviews/${encodeURIComponent(askInterviewId)}/chats/${encodeURIComponent(threadId)}`, { method: 'DELETE' });
    if (!response.ok) {
      announce('Could not delete this chat.');
      return;
    }
    setChatThreads(previous => previous.filter(thread => thread.id !== threadId));
    if (askThreadId === threadId) startNewAskChat();
    announce('Chat deleted');
  }

  async function sendInterviewQuestion(event, suggestedQuestion) {
    event?.preventDefault();
    const question = (suggestedQuestion ?? chatInput).trim();
    if (!askInterviewId || !question || chatStreaming) return;
    await ensureChatThread();
    const previousHistory = chatMessages
      .filter(message => ['user', 'assistant'].includes(message.role) && message.text.trim())
      .slice(-10)
      .map(message => ({ role: message.role === 'assistant' ? 'model' : 'user', text: message.text }));
    const userMessage = { id: `user-${Date.now()}`, role: 'user', text: question };
    const answerId = `answer-${Date.now()}`;
    setChatMessages(messages => [
      ...messages,
      userMessage,
      { id: answerId, role: 'assistant', question, text: '', citations: [], streaming: true },
    ]);
    setChatInput('');
    const controller = new AbortController();
    chatAbort.current = controller;
    setChatStreaming(true);
    const painter = createAskStreamPainter(updateChatMessage, answerId);
    let completed = false;
    try {
      const response = await fetch(`/api/interviews/${encodeURIComponent(askInterviewId)}/ask`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ question, history: previousHistory }),
      });
      if (!response.ok) {
        const error = await response.json().catch(() => ({}));
        throw new Error(error.error || 'Could not ask about this interview.');
      }
      await readInterviewAskStream(response, event => {
        if (event.type === 'delta') painter.push(event.text);
        else if (event.type === 'done') {
          completed = true;
          painter.cancel();
          updateChatMessage(answerId, { text: event.answer, citations: event.citations ?? [], streaming: false });
        } else if (event.type === 'error') {
          throw new Error(event.error || 'Gemini could not finish this answer.');
        }
      });
      if (!completed) throw new Error('The answer stream ended before Gemini finished.');
    } catch (error) {
      const partial = readableAnswer(painter.finalText(), { streaming: true });
      if (error.name === 'AbortError') updateChatMessage(answerId, { text: partial, streaming: false, stopped: true });
      else updateChatMessage(answerId, { text: partial, streaming: false, error: error.message });
    } finally {
      painter.cancel();
      if (chatAbort.current === controller) chatAbort.current = null;
      setChatStreaming(false);
      const threadId = askThreadIdRef.current;
      setChatMessages(messages => {
        if (threadId && messages.some(message => message.text?.trim() || message.error)) {
          void persistChatThread(threadId, messages);
        }
        return messages;
      });
    }
  }

  function openAnswerCitation(citation) {
    const interview = history.find(item => item.id === citation.interviewId);
    if (!interview) return;
    loadSession(interview);
    const entryId = citation.id.slice(interview.id.length + 1);
    setSelected(entryId);
    setTimeout(() => document.getElementById(`entry-${entryId}`)?.scrollIntoView({ block: 'center' }), 40);
  }

  useEffect(() => {
    if (!lastCandidate || session.demo || (!active && !stopping && !ended)) return;
    if (session.analyzed === lastCandidate && !analysis.retry) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setAnalysis(value => ({ ...value, pending: true, error: '' }));
      try {
        const response = await fetch('/api/analyze', {
          method: 'POST',
          signal: controller.signal,
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ question: session.question, entries: session.entries.slice(-28), rubric: sessionRubric }),
        });
        const data = await response.json();
        if (controller.signal.aborted) return;
        if (!response.ok) throw new Error(data.error || 'Analysis is unavailable.');
        setSession(previous => previous.id === session.id ? {
          ...previous,
          evidence: { ...previous.evidence, ...data.evidence },
          followup: data.followup,
          analyzed: lastCandidate,
        } : previous);
        setAnalysis({ pending: false, error: '', retry: 0 });
      } catch (error) {
        if (controller.signal.aborted) return;
        setAnalysis(value => ({ ...value, pending: false, error: error.message }));
      }
    }, 1100);
    return () => { clearTimeout(timer); controller.abort(); };
  }, [session.id, lastCandidate, session.rubric, analysis.retry]);

  function announce(message, tone = 'success') {
    clearTimeout(toastTimer.current);
    setNoticeTone(tone);
    setNotice(message);
    toastTimer.current = setTimeout(() => setNotice(''), 2600);
  }

  async function connectSource(source, interviewId = session.id) {
    if (connections.current[source]) return;
    setAudioError('');
    setSources(previous => ({ ...previous, [source]: 'connecting' }));
    try {
      const connection = await openAudioSource(source, (type, text) => {
        if (currentId.current !== interviewId) return;
        const finalTime = Math.max(0, Math.floor((Date.now() - startAt.current) / 1000));
        if (type === 'ready') setSources(previous => ({ ...previous, [source]: 'connected' }));
        if (type === 'interim') setDrafts(previous => ({ ...previous, [source]: text }));
        if (type === 'final') {
          setDrafts(previous => ({ ...previous, [source]: '' }));
          const entry = { id: crypto.randomUUID(), source, text: text.trim(), time: finalTime };
          if (entry.text) {
            setSession(previous => previous.id === interviewId
              ? { ...previous, entries: [...previous.entries, entry] } : previous);
          }
        }
        if (type === 'error' || (type === 'closed' && text)) setAudioError(text);
        if (type === 'closed') {
          delete connections.current[source];
          setSources(previous => ({ ...previous, [source]: '' }));
          setDrafts(previous => ({ ...previous, [source]: '' }));
        }
      });
      if (currentId.current !== interviewId) connection.stop();
      else connections.current[source] = connection;
    } catch (error) {
      if (currentId.current !== interviewId) return;
      setAudioError(error.message);
      setSources(previous => ({ ...previous, [source]: '' }));
    }
  }

  function loadSession(next) {
    currentId.current = next.id;
    setSession({ ...next, status: next.status ?? 'done' });
    setSelected('');
    setQuote('');
    setAudioError('');
    setSaveStatus(next.demo ? 'Local demo' : next.status === 'active' ? 'Live autosave on' : 'Saved');
    setView('workspace');
    setAnalysis({ pending: false, error: '', retry: 0 });
  }

  async function generateRubricFromAI() {
    if (!draftRole.trim() || !draftInterviewQuestion.trim()) {
      setRubricError('Add the role and interview question first so the rubric can be tailored.');
      return;
    }
    setRubricError('');
    setRubricBusy(true);
    try {
      const response = await fetch('/api/rubric/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ role: draftRole.trim(), question: draftInterviewQuestion.trim(), focus: rubricFocus.trim() }),
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || 'Could not generate a rubric.');
      if (!validRubric(result.rubric)) throw new Error('The generated rubric needs review. Please generate another draft.');
      setDraftRubric(result.rubric);
      setRubricMode('write');
      announce('AI rubric generated. Review and edit it before starting.');
    } catch (error) {
      setRubricError(error.message || 'Could not generate a rubric.');
    } finally { setRubricBusy(false); }
  }

  function startInterview(event) {
    event.preventDefault();
    if (!validRubric(draftRubric)) {
      setRubricMode('write');
      setRubricError('Add a label for each rubric criterion and remove any empty rows.');
      return;
    }
    const fields = new FormData(event.currentTarget);
    const next = {
      id: crypto.randomUUID(),
      status: 'active',
      name: fields.get('name').trim() || 'Candidate',
      role: fields.get('role').trim() || 'Technical interview',
      question: fields.get('question').trim(),
      rubric: draftRubric.map(item => ({ ...item, group: item.group.trim(), label: item.label.trim() })),
      elapsed: 0,
      entries: [],
      pins: [],
      evidence: {},
      overrides: {},
      followup: null,
    };
    startAt.current = Date.now();
    loadSession(next);
    setDialog('');
    void connectSource('mic', next.id);
  }

  function endInterview() {
    const elapsed = Math.floor((Date.now() - startAt.current) / 1000);
    setSession(previous => ({ ...previous, status: 'stopping', elapsed }));
    Object.values(connections.current).forEach(connection => connection.stop());
    setTimeout(() => {
      connections.current = {};
      setDrafts({});
      setSources({});
      setSession(previous => previous.status === 'stopping' ? { ...previous, status: 'done' } : previous);
      announce('Scorecard saved in this browser');
    }, 3400);
  }

  function selectEntry(entry, text = '') {
    setSelected(entry.id);
    setQuote(text);
  }

  function jumpTo(entryId) {
    setSelected(entryId);
    setQuote('');
    setTimeout(() => document.getElementById(`entry-${entryId}`)?.scrollIntoView({ block: 'nearest' }), 20);
  }

  function jumpToMoment(mark) {
    const entryId = resolveMomentEntryId(session, mark);
    if (entryId) jumpTo(entryId);
    else announce('Nothing transcribed at this timestamp yet.');
  }

  function markLiveMoment() {
    if (!active) return;
    const time = Math.max(0, Math.floor((Date.now() - startAt.current) / 1000));
    const entry = selectedEntry
      ?? session.entries.findLast(item => item.time <= time)
      ?? session.entries.at(-1);
    const liveDraft = Object.values(drafts).find(text => text?.trim());
    const excerpt = (quote && entry?.text?.includes(quote) ? quote : entry?.text) || liveDraft?.trim() || '';
    const mark = {
      id: crypto.randomUUID(),
      type: 'moment',
      entryId: entry?.id ?? '',
      time,
      quote: excerpt ? excerpt.slice(0, 280) : `Marked at ${clock(time)}`,
      live: true,
    };
    setSession(previous => ({ ...previous, pins: sortPinsByTime([...previous.pins, mark]) }));
    announce(`Live moment saved at ${clock(time)}`);
  }

  function pin(type, skillLabel = '', targetEntry = null) {
    const entry = targetEntry ?? selectedEntry ?? session.entries.findLast(item => item.source === 'tab') ?? session.entries.at(-1);
    if (!entry) return;
    const exact = (!targetEntry && quote && entry.text.includes(quote)) ? quote : entry.text;
    const mark = {
      id: crypto.randomUUID(),
      type,
      entryId: entry.id,
      time: entry.time,
      quote: exact,
      ...(skillLabel ? { skillLabel } : {}),
    };
    setSession(previous => ({ ...previous, pins: sortPinsByTime([...previous.pins, mark]) }));
    announce(`${highlightLabels[type]} pinned`);
    if (!targetEntry) {
      window.getSelection()?.removeAllRanges();
      setQuote('');
    }
  }

  function toggleRubric(id) {
    setSession(previous => ({
      ...previous,
      overrides: { ...previous.overrides, [id]: !isCovered(previous, id) },
    }));
  }

  function exportAiReport(interview, report) {
    if (!interview || !report) return;
    const url = URL.createObjectURL(new Blob([reportMarkdown(interview, report)], { type: 'text/markdown' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = `hirelens-report-${interview.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'candidate'}.md`;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    announce('Report exported');
  }

  function applyGeneratedReport(interviewId, report) {
    setHistory(previous => previous.map(item => item.id === interviewId ? { ...item, report } : item));
    if (session.id === interviewId) setSession(previous => ({ ...previous, report }));
  }

  async function generateReport(interview) {
    if (!interview?.entries?.some(entry => entry.source === 'tab')) {
      setReportState({ pending: false, error: 'Add candidate answers before generating a report.' });
      return;
    }
    setReportState({ pending: true, error: '' });
    try {
      const usePersisted = user && !interview.demo && (history.some(item => item.id === interview.id) || (ended && session.id === interview.id));
      const response = await fetch(usePersisted
        ? `/api/interviews/${encodeURIComponent(interview.id)}/report/generate`
        : '/api/report/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: usePersisted ? undefined : JSON.stringify({
          name: interview.name,
          role: interview.role,
          question: interview.question,
          rubric: interview.rubric?.length ? interview.rubric : rubric,
          elapsed: interview.elapsed,
          entries: interview.entries,
          pins: interview.pins,
          evidence: interview.evidence,
          overrides: interview.overrides,
          followup: interview.followup,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Could not generate a report.');
      applyGeneratedReport(interview.id, data.report);
      if (usePersisted) await saveInterview({ ...interview, report: data.report });
      setReportState({ pending: false, error: '' });
      announce('Candidate report ready');
    } catch (error) {
      setReportState({ pending: false, error: error.message });
    }
  }

  function openReportEntry(entryId) {
    const target = reportInterviewId === 'current'
      ? session
      : history.find(item => item.id === reportInterviewId) ?? session;
    loadSession(target);
    jumpTo(entryId);
  }

  async function copyQuestion() {
    try {
      await navigator.clipboard.writeText(session.followup.question);
      announce('Question copied');
    } catch { announce('Select the question to copy it'); }
  }

  function openNew() {
    if (active || stopping) { setView('workspace'); return; }
    setDraftRubric(rubric.map(item => ({ ...item })));
    setRubricMode('write');
    setRubricFocus('');
    setRubricError('');
    setDraftRole('');
    setDraftInterviewQuestion('');
    setDialog('new');
  }

  if (authLoading) return <AuthLoading />;

  if (!user) {
    return (
      <AuthScreen
        authMode={authMode}
        authError={authError}
        authBusy={authBusy}
        onSwitchMode={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}
        onSubmit={submitAuth}
      />
    );
  }

  return (
    <div className={`app-shell ${sidebarCollapsed ? 'sidebar-collapsed' : ''}`}>
      <Sidebar
        view={view}
        setView={setView}
        user={user}
        onSignOut={signOut}
        onHelp={() => setDialog('help')}
        onNewInterview={openNew}
        hasActiveSession={hasActiveSession}
        sessionActive={active}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(prev => !prev)}
      />

      <main className="main">
        <header className="topbar no-print">
          <div className="breadcrumb">
            <span>HireLens</span>
            <span className="separator">/</span>
            <strong>{viewTitles[view] ?? view}</strong>
          </div>
          <div className="topbar-actions">
            <button
              type="button"
              className="cmd-trigger-btn"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
              title="Search & quick actions (Ctrl/Cmd + K)"
            >
              <Search size={14} />
              <span>Quick jump</span>
              <kbd>⌘K</kbd>
            </button>
            <ThemeToggle />
            <button type="button" className="button secondary topbar-signout" onClick={signOut}>
              <LogOut size={15} /> Sign out
            </button>
            <button type="button" className="button primary new-button" onClick={openNew} disabled={active || stopping}>
              <Plus size={16} /> New interview
            </button>
          </div>
        </header>

        {view === 'dashboard' && (
          <DashboardView
            user={user}
            history={history}
            historyLoading={historyLoading}
            session={session}
            onNewInterview={openNew}
            onOpenInterview={item => loadSession(item)}
            onOpenReport={id => { setReportInterviewId(id); setView('report'); }}
            onOpenDemo={() => loadSession({ ...sample })}
            onOpenHistory={preset => { setHistoryPreset(preset ?? null); setView('history'); }}
            onOpenAsk={id => { if (id) void selectAskInterview(id); setView('ask'); }}
          />
        )}

        {view === 'workspace' && (
          <InterviewRoomView
            session={session}
            sources={sources}
            drafts={drafts}
            selected={selected}
            quote={quote}
            audioError={audioError}
            analysis={analysis}
            reportState={reportState}
            configured={configured}
            saveStatus={saveStatus}
            onOpenNew={openNew}
            onEndInterview={endInterview}
            onConnectSource={connectSource}
            onMarkMoment={markLiveMoment}
            onSelectEntry={selectEntry}
            onPin={pin}
            onRemovePin={id => setSession(prev => ({ ...prev, pins: prev.pins.filter(item => item.id !== id) }))}
            onJumpTo={jumpTo}
            onJumpToMoment={jumpToMoment}
            onToggleRubric={toggleRubric}
            onRetryAnalysis={() => setAnalysis(prev => ({ pending: false, error: '', retry: prev.retry + 1 }))}
            onCopyQuestion={copyQuestion}
            onGenerateReport={generateReport}
            onExportMarkdown={exportAiReport}
            onOpenReportView={() => {
              setReportInterviewId(session.demo ? 'current' : session.id);
              setView('report');
            }}
            onOpenGuide={() => setDialog('help')}
            onAnnounce={announce}
          />
        )}

        {view === 'report' && (
          <ReportPage
            history={history}
            session={session}
            reportInterviewId={reportInterviewId}
            setReportInterviewId={setReportInterviewId}
            reportState={reportState}
            onGenerate={generateReport}
            onExport={exportAiReport}
            onOpenInterview={loadSession}
            onJumpToEntry={openReportEntry}
            configured={configured}
            onAnnounce={announce}
          />
        )}

        {view === 'ask' && (
          <AskAiView
            history={history}
            askInterviewId={askInterviewId}
            onSelectInterview={selectAskInterview}
            chatThreads={chatThreads}
            askThreadId={askThreadId}
            chatThreadsLoading={chatThreadsLoading}
            chatMessages={chatMessages}
            chatInput={chatInput}
            setChatInput={setChatInput}
            chatStreaming={chatStreaming}
            chatEndRef={chatEnd}
            onNewChat={startNewAskChat}
            onOpenThread={openChatThread}
            onDeleteThread={deleteChatThread}
            onSendQuestion={sendInterviewQuestion}
            onStopStream={() => chatAbort.current?.abort()}
            onOpenCitation={openAnswerCitation}
            onAnnounce={announce}
          />
        )}

        {view === 'history' && (
          <PastInterviewsView
            history={history}
            historyLoading={historyLoading}
            activeSession={active || stopping}
            initialPreset={historyPreset}
            onClearPreset={() => setHistoryPreset(null)}
            onOpenInterview={item => {
              if (active || stopping) { announce('End the current interview to open a saved scorecard'); return; }
              loadSession(item);
            }}
            onOpenReport={id => { setReportInterviewId(id); setView('report'); }}
            onDeleteInterview={deleteInterview}
            onNewInterview={openNew}
            onOpenDemo={demo => {
              if (active || stopping) { announce('End the current interview to open the demo'); return; }
              loadSession(demo);
            }}
          />
        )}

        {view === 'settings' && (
          <SettingsView
            user={user}
            configured={configured}
            onOpenGuide={() => setDialog('help')}
            onSignOut={signOut}
            onAnnounce={announce}
          />
        )}
      </main>

      <NewInterviewModal
        open={dialog === 'new'}
        configured={configured}
        draftRole={draftRole}
        setDraftRole={setDraftRole}
        draftInterviewQuestion={draftInterviewQuestion}
        setDraftInterviewQuestion={setDraftInterviewQuestion}
        draftRubric={draftRubric}
        setDraftRubric={setDraftRubric}
        rubricMode={rubricMode}
        setRubricMode={setRubricMode}
        rubricFocus={rubricFocus}
        setRubricFocus={setRubricFocus}
        rubricError={rubricError}
        setRubricError={setRubricError}
        rubricBusy={rubricBusy}
        onGenerateRubric={generateRubricFromAI}
        onStartInterview={startInterview}
        onClose={() => setDialog('')}
      />

      {dialog === 'help' && (
        <Modal title="Capture guide & shortcuts" onClose={() => setDialog('')}>
          <div className="help-content">
            <p><strong>Microphone (Interviewer):</strong> Click Microphone in the bottom control bar and allow microphone access in your browser.</p>
            <p><strong>Browser tab (Candidate):</strong> In desktop Chrome or Edge, click Browser tab, select the video-call tab, and enable <strong>Share tab audio</strong>.</p>
            <p><strong>Evidence &amp; highlights:</strong> Click any transcript line or hover over a row to pin it as a <strong>Strong Signal</strong> or <strong>Red Flag</strong>, or press <strong>Mark moment</strong> during a live call.</p>
            <p><strong>Autosave:</strong> Logged-in sessions sync automatically to MongoDB during and after the interview.</p>
            <div className="shortcut-guide">
              <strong>Keyboard shortcuts</strong>
              <ul>
                <li><span>Command palette</span><kbd>Ctrl / Cmd + K</kbd></li>
                <li><span>Mark live moment</span><kbd>M</kbd></li>
                <li><span>Bookmark selected line</span><kbd>B</kbd></li>
                <li><span>Collapse / expand room panels</span><kbd>1 · 2 · 3</kbd></li>
                <li><span>Close dialog or palette</span><kbd>Esc</kbd></li>
              </ul>
            </div>
          </div>
          <div className="modal-actions" style={{ marginTop: 18 }}>
            <button type="button" className="button primary" onClick={() => setDialog('')}>Got it</button>
          </div>
        </Modal>
      )}

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        history={history}
        hasActiveSession={hasActiveSession}
        activeSessionRunning={active || stopping}
        onNavigate={target => setView(target)}
        onNewInterview={openNew}
        onOpenInterview={item => {
          if (active || stopping) { announce('End the current interview to open a saved scorecard', 'error'); return; }
          loadSession(item);
        }}
        onOpenGuide={() => setDialog('help')}
      />

      <div className={`toast ${notice ? 'visible' : ''} tone-${noticeTone}`} role="status">
        {notice && (
          <>
            {noticeTone === 'error' ? <AlertCircle size={15} /> : <Check size={15} />}
            {notice}
          </>
        )}
      </div>
    </div>
  );
}
