import { useCallback, useEffect, useRef, useState } from 'react';
import { toSpeechText } from '../lib/portfolioKnowledge';
import { selectSpeechVoice, splitSpeech, VOICE_STYLES } from '../lib/speechReply';
import { fetchPortfolioSpeech } from '../services/portfolioAssistantApi';

const releaseAudio = (session) => {
  if (!session) return;
  if (session.audio) {
    session.audio.onended = null; session.audio.onerror = null; session.audio.pause();
    session.audio.removeAttribute('src'); session.audio = null;
  }
  if (session.url) { URL.revokeObjectURL(session.url); session.url = null; }
};

export function useSpeechReply() {
  const [enabled, setEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPreparing, setIsPreparing] = useState(false);
  const [error, setError] = useState('');
  const [style, setStyle] = useState('lively');
  const enabledRef = useRef(true);
  const styleRef = useRef('lively');
  const generation = useRef(0);
  const utteranceRef = useRef(null);
  const playbackRef = useRef(null);
  const audioCache = useRef(null);
  const supported = typeof window !== 'undefined' && ('Audio' in window || 'speechSynthesis' in window);

  const cancelPlayback = useCallback(() => {
    generation.current += 1;
    const session = playbackRef.current; playbackRef.current = null;
    session?.controller.abort(); releaseAudio(session); session?.settle?.();
    window.speechSynthesis?.cancel(); utteranceRef.current = null;
  }, []);
  const stop = useCallback(() => {
    cancelPlayback(); setIsSpeaking(false); setIsPreparing(false); setError('');
  }, [cancelPlayback]);
  useEffect(() => cancelPlayback, [cancelPlayback]);

  const speak = useCallback(async (markdown, { deviceOnly = false } = {}) => {
    stop();
    const text = toSpeechText(markdown);
    if (!enabledRef.current || !supported || !text) return;
    const sessionId = generation.current;
    const current = () => generation.current === sessionId && enabledRef.current;
    const delivery = VOICE_STYLES[styleRef.current];
    const session = { controller: new AbortController(), audio: null, url: null, settle: null };
    playbackRef.current = session;

    const deviceVoice = (remainingText) => {
      if (!current()) return;
      releaseAudio(session);
      if (playbackRef.current === session) playbackRef.current = null;
      setIsPreparing(false);
      if (!window.speechSynthesis || typeof SpeechSynthesisUtterance === 'undefined') {
        setIsSpeaking(false); setError('Audio is unavailable. You can read the answer below.'); return;
      }
      const chunks = splitSpeech(remainingText);
      const voice = selectSpeechVoice(window.speechSynthesis.getVoices());
      const next = (index) => {
        if (!current()) return;
        if (index >= chunks.length) { setIsSpeaking(false); utteranceRef.current = null; return; }
        const utterance = new SpeechSynthesisUtterance(chunks[index]);
        if (voice) utterance.voice = voice;
        utterance.lang = voice?.lang || 'en-IN'; utterance.rate = delivery.rate; utterance.pitch = delivery.pitch;
        utterance.onend = () => next(index + 1);
        utterance.onerror = () => { if (current()) { setIsSpeaking(false); setError('Could not play the audio. Please try Play again.'); } };
        utteranceRef.current = utterance;
        setIsSpeaking(true);
        try { window.speechSynthesis.speak(utterance); }
        catch { if (current()) { setIsSpeaking(false); setError('Could not play the audio. Please try Play again.'); } }
      };
      next(0);
    };

    if (deviceOnly) { deviceVoice(text); return; }
    // Start long replies with a small segment instead of waiting for a full
    // 1,800-character audio buffer. Preserve every word in the remaining chunks.
    const opening = splitSpeech(text, 400);
    const chunks = text.length > 500
      ? [opening[0], ...splitSpeech(opening.slice(1).join(' '), 1800)]
      : [text];
    let index = 0;
    try {
      for (; index < chunks.length; index++) {
        if (!current()) return;
        setIsPreparing(true); setIsSpeaking(false);
        const cached = audioCache.current;
        const blob = cached?.text === chunks[index] && cached.style === styleRef.current ? cached.blob : await fetchPortfolioSpeech({ text: chunks[index], style: styleRef.current, signal: session.controller.signal });
        if (!current()) return;
        audioCache.current = { text: chunks[index], style: styleRef.current, blob };
        session.url = URL.createObjectURL(blob);
        session.audio = new Audio(session.url);
        // Neural voices supply their own prosody. Do not artificially change pitch.
        session.audio.playbackRate = 1;
        setIsPreparing(false);
        await new Promise((resolve, reject) => {
          session.settle = resolve;
          session.audio.onended = resolve;
          session.audio.onerror = () => reject(new Error('Speech playback failed.'));
          try {
            session.audio.play().then(() => { if (current()) setIsSpeaking(true); }).catch(reject);
          } catch (problem) { reject(problem); }
        });
        session.settle = null;
        releaseAudio(session);
      }
      if (current()) { setIsSpeaking(false); setIsPreparing(false); playbackRef.current = null; }
    } catch (problem) {
      releaseAudio(session);
      if (!current() || session.controller.signal.aborted) return;
      if (problem.name === 'NotAllowedError') {
        playbackRef.current = null; setIsSpeaking(false); setIsPreparing(false);
        setError('Tap Play again to enable audio in your browser.'); return;
      }
      // Continue from the failed segment, without repeating audio already played.
      deviceVoice(chunks.slice(index).join(' '));
    }
  }, [stop, supported]);

  const toggle = useCallback(() => {
    enabledRef.current = !enabledRef.current; setEnabled(enabledRef.current);
    if (!enabledRef.current) stop();
  }, [stop]);
  const changeStyle = useCallback((value) => {
    if (!VOICE_STYLES[value]) return;
    stop(); styleRef.current = value; setStyle(value);
  }, [stop]);
  const speakDevice = useCallback((markdown) => speak(markdown, { deviceOnly: true }), [speak]);
  return { enabled, supported, isSpeaking, isPreparing, error, style, changeStyle, speak, speakDevice, stop, toggle };
}
