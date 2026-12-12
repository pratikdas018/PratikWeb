import { readAssistantStream } from './assistantStream';
import { resolveAssistantApiUrl } from '../lib/assistantConfig';

const API_BASE_URL = resolveAssistantApiUrl(import.meta.env.VITE_CHAT_API_URL);

async function withDeadline(signal, milliseconds, operation) {
  const controller = new AbortController();
  const abort = () => controller.abort(signal.reason);
  if (signal?.aborted) abort();
  else signal?.addEventListener('abort', abort, { once: true });
  const timer = setTimeout(() => controller.abort(new DOMException('The request timed out.', 'TimeoutError')), milliseconds);
  try { return await operation(controller.signal); }
  finally { clearTimeout(timer); signal?.removeEventListener('abort', abort); }
}

async function checkResponse(response) {
  if (response.ok) return response;
  const data = await response.json().catch(() => ({}));
  throw new Error(data?.error?.message || 'Unable to connect to the portfolio assistant.');
}

export const fetchSuggestions = ({ signal } = {}) => withDeadline(signal, 10000, async (requestSignal) => {
  let response;
  try {
    response = await fetch(`${API_BASE_URL}/suggestions`, { signal: requestSignal });
  } catch (error) {
    if (requestSignal.aborted || !(error instanceof TypeError)) throw error;
    // This read-only endpoint can safely retry once after a transient restart.
    await new Promise((resolve, reject) => {
      const timer = setTimeout(() => { requestSignal.removeEventListener('abort', abort); resolve(); }, 350);
      const abort = () => { clearTimeout(timer); reject(requestSignal.reason); };
      if (requestSignal.aborted) abort();
      else requestSignal.addEventListener('abort', abort, { once: true });
    });
    response = await fetch(`${API_BASE_URL}/suggestions`, { signal: requestSignal });
  }
  await checkResponse(response);
  const data = await response.json();
  return Array.isArray(data.suggestions) ? data.suggestions.filter((item) => typeof item === 'string').slice(0, 10) : [];
});

export const streamPortfolioChat = ({ message, history, mode = 'chat', signal, ...handlers }) => withDeadline(signal, 60000, async (requestSignal) => {
  const response = await checkResponse(await fetch(`${API_BASE_URL}/chat`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, history, mode, isFinal: true }), signal: requestSignal,
  }));
  await readAssistantStream(response, handlers);
});

export const transcribePortfolioVoice = ({ audioBlob, signal }) => withDeadline(signal, 45000, async (requestSignal) => {
  const response = await checkResponse(await fetch(`${API_BASE_URL}/voice/transcribe`, {
    method: 'POST', headers: { 'Content-Type': audioBlob.type || 'audio/webm' },
    body: audioBlob, signal: requestSignal,
  }));
  const data = await response.json();
  if (typeof data.transcript !== 'string' || !data.transcript.trim()) throw new Error('No speech was detected. Please try again.');
  return data.transcript.trim();
});

export const fetchPortfolioSpeech = ({ text, style = 'lively', signal }) => withDeadline(signal, 18000, async (requestSignal) => {
  const response = await checkResponse(await fetch(`${API_BASE_URL}/voice/speak`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, style }), signal: requestSignal,
  }));
  if (!response.headers.get('content-type')?.startsWith('audio/')) throw new Error('No speech audio was returned.');
  const audio = await response.blob();
  if (!audio.size) throw new Error('No speech audio was returned.');
  return audio;
});
