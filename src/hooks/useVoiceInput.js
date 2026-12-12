import { useCallback, useEffect, useRef, useState } from 'react';
import { normalizeSpokenQuestion } from '../lib/portfolioKnowledge';
import { transcribePortfolioVoice } from '../services/portfolioAssistantApi';
import { monitorVoiceSilence, VOICE_PAUSE_MS } from '../lib/voiceSilence';

export function useVoiceInput({ onTranscript, onStart }) {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [status, setStatus] = useState('Ready when you are');
  const [transcript, setTranscript] = useState('');
  const [error, setError] = useState('');
  const callbacks = useRef({ onTranscript, onStart });
  const sessionRef = useRef(null);
  useEffect(() => { callbacks.current = { onTranscript, onStart }; }, [onTranscript, onStart]);

  const dispose = useCallback(() => {
    const session = sessionRef.current;
    sessionRef.current = null;
    if (!session) return;
    clearTimeout(session.limitTimer); clearTimeout(session.restartTimer); clearTimeout(session.finishTimer);
    clearTimeout(session.pauseTimer); session.stopMonitor?.();
    session.controller.abort();
    if (session.recognition) {
      session.recognition.onend = null; session.recognition.onerror = null; session.recognition.onresult = null;
      try { session.recognition.abort(); } catch { /* Already stopped. */ }
    }
    if (session.recorder?.state === 'recording') { session.recorder.onstop = null; session.recorder.stop(); }
    session.stream?.getTracks().forEach((track) => track.stop());
  }, []);
  useEffect(() => dispose, [dispose]);
  const cancel = useCallback(() => { dispose(); setIsRecording(false); setIsProcessing(false); setStatus('Ready when you are'); }, [dispose]);
  const reset = useCallback(() => { cancel(); setTranscript(''); setError(''); }, [cancel]);

  const begin = useCallback(async () => {
    if (sessionRef.current) return;
    callbacks.current.onStart?.();
    const session = { controller: new AbortController(), submitted: false, finishRequested: false, collected: '', final: '', interim: '', listening: false, restarts: 0 };
    sessionRef.current = session;
    const current = () => sessionRef.current === session && !session.controller.signal.aborted;
    setError(''); setTranscript(''); setIsProcessing(false); setIsRecording(true); setStatus('Listening to you');
    const fail = (message) => {
      if (!current()) return;
      dispose(); setIsRecording(false); setIsProcessing(false); setError(message); setStatus('Let\'s try again');
    };
    const fullTranscript = () => [session.collected, session.final].filter(Boolean).join(' ').trim();
    const deliver = async (value) => {
      // Manual finish and detected silence share one guarded submission path.
      if (!current() || session.submitted || !session.finishRequested) return;
      const finalText = normalizeSpokenQuestion(value);
      if (!finalText) { fail('No complete speech was detected. Please try again.'); return; }
      session.submitted = true;
      clearTimeout(session.limitTimer); clearTimeout(session.restartTimer); clearTimeout(session.finishTimer);
      clearTimeout(session.pauseTimer); session.stopMonitor?.();
      setError(''); setIsRecording(false); setIsProcessing(true); setTranscript(finalText); setStatus('Putting your answer together');
      try { await callbacks.current.onTranscript(finalText, { signal: session.controller.signal }); }
      catch (problem) { if (current()) setError(problem.message || 'Please try your question again.'); }
      finally { if (current()) { setIsProcessing(false); setStatus('Ready for your next question'); sessionRef.current = null; } }
    };
    const finishRecognition = () => {
      if (session.interim.trim()) {
        fail('I could not catch the end of your question clearly. Please repeat it, then pause.');
        return;
      }
      deliver(fullTranscript());
    };
    session.limitTimer = setTimeout(() => fail('The recording limit is one minute. Please ask a shorter question, then pause.'), 60000);

    const startRecorder = async () => {
      if (!navigator.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
        fail('Voice input is not supported here. You can still use chat.'); return;
      }
      try {
        setStatus('Waiting for microphone');
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        if (!current()) { stream.getTracks().forEach((track) => track.stop()); return; }
        session.stream = stream;
        const type = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'].find((item) => MediaRecorder.isTypeSupported?.(item));
        const recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
        session.recorder = recorder; const chunks = [];
        recorder.ondataavailable = (event) => { if (current() && event.data.size) chunks.push(event.data); };
        recorder.onerror = () => fail('The microphone recording failed. Please try again.');
        recorder.onstop = async () => {
          session.stopMonitor?.();
          stream.getTracks().forEach((track) => track.stop());
          if (!current()) return;
          if (!session.finishRequested) { fail('The recording ended early. Please repeat your question and tap Finish & answer.'); return; }
          clearTimeout(session.limitTimer);
          setIsRecording(false); setIsProcessing(true); setStatus('Catching every word');
          try {
            const audioBlob = new Blob(chunks, { type: recorder.mimeType || type || 'audio/webm' });
            if (!audioBlob.size) { fail('No audio was recorded. Please try again.'); return; }
            if (audioBlob.size > 12 * 1024 * 1024) { fail('Please record a shorter question.'); return; }
            const result = await transcribePortfolioVoice({ audioBlob, signal: session.controller.signal });
            await deliver(result);
          } catch (problem) { if (current()) fail(problem.message || 'Could not transcribe that recording. Please try again.'); }
        };
        recorder.start(); setStatus('Listening to you');
        try { session.stopMonitor = monitorVoiceSilence(stream, () => { if (current()) session.finish(); }); }
        catch { /* Manual finish remains available when audio analysis is unsupported. */ }
      } catch (problem) {
        fail(problem.name === 'NotAllowedError' ? 'Microphone permission is required. Please allow access or use chat.' : 'Could not access the microphone. Please try again or use chat.');
      }
    };

    session.finish = () => {
      if (!current() || session.finishRequested || session.submitted) return;
      session.finishRequested = true;
      clearTimeout(session.pauseTimer); session.stopMonitor?.();
      clearTimeout(session.limitTimer); clearTimeout(session.restartTimer);
      setIsRecording(false); setIsProcessing(true); setStatus('Finishing your question');
      if (session.recognition) {
        if (!session.listening) { finishRecognition(); return; }
        session.finishTimer = setTimeout(() => fail('Could not finish voice recognition. Please try again.'), 4000);
        try { session.recognition.stop(); } catch { fail('Could not finish voice recognition. Please try again.'); }
      } else if (session.recorder?.state === 'recording') session.recorder.stop();
      else fail('The microphone is not ready yet. Please try again.');
    };

    const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Recognition) { await startRecorder(); return; }
    try {
      const recognition = new Recognition(); session.recognition = recognition;
      recognition.lang = 'en-IN'; recognition.continuous = true; recognition.interimResults = true;
      const restart = () => {
        if (!current() || session.finishRequested) return;
        session.restartTimer = setTimeout(() => {
          if (!current() || session.finishRequested) return;
          try { session.listening = true; recognition.start(); }
          catch { fail('Listening stopped unexpectedly. Please repeat your question.'); }
        }, 200);
      };
      recognition.onresult = (event) => {
        if (!current() || session.submitted) return;
        const finalParts = []; const interimParts = [];
        for (let index = 0; index < event.results.length; index++) {
          const result = event.results[index];
          (result.isFinal ? finalParts : interimParts).push(result[0]?.transcript || '');
        }
        session.final = finalParts.join(' ').trim(); session.interim = interimParts.join(' ').trim();
        clearTimeout(session.pauseTimer);
        if (fullTranscript() && !session.interim.trim()) {
          session.pauseTimer = setTimeout(() => {
            if (current() && !session.interim.trim()) session.finish();
          }, VOICE_PAUSE_MS);
        }
        session.restarts = 0;
        setTranscript([session.collected, session.final, session.interim].filter(Boolean).join(' ').trim());
      };
      recognition.onend = () => {
        if (!current() || !session.listening) return;
        session.listening = false;
        if (session.finishRequested) { finishRecognition(); return; }
        // Preserve words across browser recognition restarts; the pause timer
        // continues to delimit the turn independently of recognizer onend.
        session.collected = fullTranscript(); session.final = '';
        if (++session.restarts > 3) { fail('No speech was detected. Tap the microphone when you are ready.'); return; }
        restart();
      };
      recognition.onerror = (event) => {
        if (!current()) return;
        if (event.error === 'no-speech' && !session.finishRequested) return;
        recognition.onend = null; recognition.onerror = null; recognition.onresult = null;
        session.recognition = null; session.listening = false;
        try { recognition.abort(); } catch { /* Already stopped. */ }
        if (!session.finishRequested && ['network', 'language-not-supported', 'service-not-allowed'].includes(event.error)) {
          clearTimeout(session.pauseTimer);
          session.collected = ''; session.final = ''; session.interim = ''; setTranscript('');
          setError('Switched to microphone recording. Please repeat your full question, then pause.');
          startRecorder();
        } else fail(event.error === 'not-allowed' ? 'Microphone permission is required. Please allow access or use chat.' : 'Voice recognition failed. Please try again or use chat.');
      };
      session.listening = true; recognition.start();
    } catch {
      if (session.recognition) {
        session.recognition.onend = null; session.recognition.onerror = null; session.recognition.onresult = null;
        try { session.recognition.abort(); } catch { /* Not started. */ }
      }
      session.recognition = null; session.listening = false; await startRecorder();
    }
  }, [dispose]);

  const stop = useCallback(() => sessionRef.current?.finish?.(), []);
  return { isRecording, isProcessing, status, transcript, error, begin, stop, cancel, reset };
}
