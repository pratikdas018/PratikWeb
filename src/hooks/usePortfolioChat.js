import { useCallback, useEffect, useRef, useState } from 'react';
import { PORTFOLIO } from '../data/portfolio';
import { answerPortfolioQuestion, sourcesForContext, normalizeSpokenQuestion, voicePortfolioAnswer } from '../lib/portfolioKnowledge';
import { streamPortfolioChat } from '../services/portfolioAssistantApi';

const STORAGE_KEY = 'pratik-portfolio-assistant-history-v2';
export const WELCOME = '**Welcome! I’m Pratik’s AI guide.** Want a quick picture of his experience, projects, or tech stack? Ask me anything, or start with a question below.';
const makeMessage = (role, content, extras = {}) => ({ id: crypto.randomUUID(), role, content, ...extras });
const loadHistory = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    return Array.isArray(saved) ? saved.filter((item) => item && !item.isWelcome && typeof item.id === 'string' && typeof item.content === 'string' && ['user', 'assistant'].includes(item.role)).slice(-20).map((item) => ({ ...item, sources: Array.isArray(item.sources) ? item.sources : [], projectCards: Array.isArray(item.projectCards) ? item.projectCards : [] })) : [];
  } catch { return []; }
};

export function usePortfolioChat() {
  const [messages, setMessages] = useState(loadHistory);
  const [isStreaming, setIsStreaming] = useState(false);
  const messagesRef = useRef(messages);
  const requestRef = useRef(null);
  const welcomeShownRef = useRef(false);

  const updateMessages = useCallback((updater) => {
    const next = typeof updater === 'function' ? updater(messagesRef.current) : updater;
    messagesRef.current = next.slice(-20);
    setMessages(messagesRef.current);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); } catch { /* Storage is optional. */ }
    }, 250);
    return () => clearTimeout(timer);
  }, [messages]);

  useEffect(() => () => requestRef.current?.controller.abort(), []);

  const send = useCallback(async (value, { mode = 'chat' } = {}) => {
    const text = normalizeSpokenQuestion(value);
    if (!text || requestRef.current) return null;
    if (text.length > 1200) throw new Error('Please keep your question under 1,200 characters.');
    const user = makeMessage('user', text);
    const assistant = makeMessage('assistant', '', { sources: [], projectCards: [] });
    const history = messagesRef.current.filter((item) => !item.isWelcome && !item.isError && !item.isCancelled && item.content.trim()).slice(-10).map(({ role, content }) => ({ role, content: content.slice(0, 4000) }));
    const request = { controller: new AbortController(), messageId: assistant.id };
    requestRef.current = request;
    const isCurrent = () => requestRef.current === request && !request.controller.signal.aborted;
    const update = (change) => { if (isCurrent()) updateMessages((items) => items.map((item) => item.id === assistant.id ? { ...item, ...change } : item)); };
    let answer = '';
    updateMessages((items) => [...items, user, assistant]);
    setIsStreaming(true);
    try {
      await streamPortfolioChat({ message: text, history, mode, signal: request.controller.signal,
        onDelta: (delta) => { answer += delta; update({ content: answer }); },
        onReplace: (replacement) => { answer = replacement; update({ content: answer }); },
        onMetadata: (metadata) => update({ sources: Array.isArray(metadata.sources) ? metadata.sources : [], projectCards: Array.isArray(metadata.projectCards) ? metadata.projectCards : [], answerMode: metadata.answerMode }),
        onDone: (metadata) => update({ answerMode: metadata.answerMode }),
      });
      if (!answer.trim()) throw new Error('No answer was received.');
    } catch (error) {
      if (!isCurrent() || error.name === 'AbortError') return null;
      const result = answerPortfolioQuestion(text, history, PORTFOLIO, { fallback: true });
      const documents = sourcesForContext(result.context, PORTFOLIO);
      answer = mode === 'voice' ? voicePortfolioAnswer(result, PORTFOLIO) : result.answer;
      update({ content: answer, isOffline: true, answerMode: 'local', sources: documents.map(({ source, title }) => ({ source, title })), projectCards: documents.filter((item) => item.project).map((item) => item.project) });
    } finally {
      if (requestRef.current === request) { requestRef.current = null; setIsStreaming(false); }
    }
    return request.controller.signal.aborted ? null : { text: answer };
  }, [updateMessages]);

  const cancel = useCallback(() => {
    const request = requestRef.current;
    requestRef.current = null;
    request?.controller.abort();
    if (request) updateMessages((items) => items.flatMap((item) => item.id !== request.messageId ? [item] : item.content ? [{ ...item, isCancelled: true }] : []));
    setIsStreaming(false);
  }, [updateMessages]);

  const clear = useCallback(() => {
    cancel(); updateMessages([]);
    try { localStorage.setItem(STORAGE_KEY, '[]'); } catch { /* Storage is optional. */ }
  }, [cancel, updateMessages]);
  const welcome = useCallback(() => {
    if (welcomeShownRef.current) return;
    welcomeShownRef.current = true;
    updateMessages((items) => [...items.filter((item) => !item.isWelcome), makeMessage('assistant', WELCOME, { isWelcome: true })]);
  }, [updateMessages]);
  return { messages, isStreaming, send, cancel, clear, welcome };
}
