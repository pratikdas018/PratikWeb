import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Copy, ExternalLink, Github, Loader2, Maximize2, MessageSquare, Minimize2, Mic, RefreshCcw, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react';
import { fetchSuggestions } from '../services/portfolioAssistantApi';
import { usePortfolioChat, WELCOME } from '../hooks/usePortfolioChat';
import { useSpeechReply } from '../hooks/useSpeechReply';
import { useVoiceInput } from '../hooks/useVoiceInput';

const fallbackSuggestions = ['Tell me about Pratik', 'Work experience', 'Projects', 'Technical skills', 'Education', 'Certifications', 'Explain algoloom', 'Contact'];

const ProjectCards = ({ cards = [] }) => {
  if (cards.length === 0) {
    return null;
  }

  return (
    <div className="mt-3 grid gap-3">
      {cards.map((project) => (
        <div key={project.name} className="assistant-project">
          <h4 >{project.name}</h4>
          {project.description && (
            <p >{project.description}</p>
          )}
          {project.techStack?.length > 0 && (
            <div className="tech-tags">
              {project.techStack.slice(0, 6).map((tech) => (
                <span key={tech} >
                  {tech}
                </span>
              ))}
            </div>
          )}
          <div className="assistant-project-links">
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"

              >
                <Github size={13} />
                GitHub
              </a>
            )}
            {project.liveDemo && (
              <a
                href={project.liveDemo}
                target="_blank"
                rel="noopener noreferrer"

              >
                <ExternalLink size={13} />
                Live Demo
              </a>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const MarkdownMessage = ({ content }) => (
  <ReactMarkdown
    remarkPlugins={[remarkGfm]}
    components={{
      a: ({ ...props }) => (
        <a {...props} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2" />
      ),
      p: ({ ...props }) => <p {...props} className="mb-2 last:mb-0" />,
      ul: ({ ...props }) => <ul {...props} className="mb-2 list-disc space-y-1 pl-4" />,
      ol: ({ ...props }) => <ol {...props} className="mb-2 list-decimal space-y-1 pl-4" />,
      code: ({ ...props }) => <code {...props} className="rounded px-1 py-0.5 text-[11px]" />
    }}
  >
    {content}
  </ReactMarkdown>
);

const TypingIndicator = () => (
  <div className="flex items-center gap-2 text-xs">
    <Loader2 className="animate-spin" size={14} />
    <span>Pratik's assistant is typing</span>
  </div>
);

const PortfolioAssistant = ({ open: isOpen, onClose, initialWelcome = false, cancelRef }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState('text');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [panelPosition, setPanelPosition] = useState(null);
  const panelRef = useRef(null);
  const dragRef = useRef(null);
  const dragFrameRef = useRef(null);
  const [suggestions, setSuggestions] = useState(fallbackSuggestions);
  const scrollRef = useRef(null);
  const welcomeStartedRef = useRef(false);
  const chat = usePortfolioChat();
  const speech = useSpeechReply();
  const { send } = chat;
  const { speak, speakDevice } = speech;
  const onTranscript = useCallback(async (text, { signal }) => {
    const reply = await send(text, { mode: 'voice' });
    if (reply && !signal.aborted) speak(reply.text);
  }, [send, speak]);
  const voice = useVoiceInput({ onTranscript, onStart: speech.stop });
  const { messages, isStreaming } = chat;
  const { welcome } = chat;
  const visibleMessages = messages;
  const isRecording = voice.isRecording;
  const isTranscribing = voice.isProcessing;
  const lastTranscript = voice.transcript;
  const voiceEnabled = speech.enabled;
  const voiceStatus = isRecording ? voice.status : speech.isSpeaking ? 'Here\'s the story' : speech.isPreparing ? 'Getting your voice reply ready' : isStreaming ? 'Putting your answer together' : voice.status;
  const { cancel: cancelVoice } = voice;
  const { stop: stopSpeech } = speech;
  const { cancel: cancelChat } = chat;

  const movePanel = useCallback((left, top) => {
    const panel = panelRef.current;
    if (!panel) return;
    const { width, height } = panel.getBoundingClientRect();
    const next = {
      left: Math.max(0, Math.min(left, window.innerWidth - width)),
      top: Math.max(0, Math.min(top, window.innerHeight - height)),
    };
    setPanelPosition((current) => current?.left === next.left && current?.top === next.top ? current : next);
  }, []);

  useEffect(() => {
    if (!isOpen || !panelPosition) return undefined;
    const keepInView = () => { if (!dragRef.current) movePanel(panelPosition.left, panelPosition.top); };
    window.addEventListener('resize', keepInView);
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(keepInView);
    if (panelRef.current) observer?.observe(panelRef.current);
    return () => { window.removeEventListener('resize', keepInView); observer?.disconnect(); };
  }, [isOpen, panelPosition, movePanel]);

  useEffect(() => () => {
    if (dragFrameRef.current !== null) cancelAnimationFrame(dragFrameRef.current);
  }, []);

  const startDrag = (event) => {
    if (event.button !== 0 || event.target.closest('button')) return;
    const rect = panelRef.current.getBoundingClientRect();
    dragRef.current = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height, next: { left: rect.left, top: rect.top } };
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const dragPanel = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    drag.next = {
      left: Math.max(0, Math.min(drag.left + event.clientX - drag.x, window.innerWidth - drag.width)),
      top: Math.max(0, Math.min(drag.top + event.clientY - drag.y, window.innerHeight - drag.height)),
    };
    if (dragFrameRef.current !== null) return;
    dragFrameRef.current = requestAnimationFrame(() => {
      dragFrameRef.current = null;
      if (!panelRef.current || !dragRef.current) return;
      const { left, top } = dragRef.current.next;
      Object.assign(panelRef.current.style, { left: `${left}px`, top: `${top}px`, right: 'auto', bottom: 'auto' });
    });
  };
  const endDrag = (event) => {
    const drag = dragRef.current;
    if (!drag || drag.pointerId !== event.pointerId) return;
    if (dragFrameRef.current !== null) cancelAnimationFrame(dragFrameRef.current);
    dragFrameRef.current = null;
    dragRef.current = null;
    movePanel(drag.next.left, drag.next.top);
  };
  const movePanelWithKeyboard = (event) => {
    if (event.target !== event.currentTarget) return;
    const directions = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
    const direction = directions[event.key];
    if (!direction) return;
    event.preventDefault();
    const rect = panelRef.current.getBoundingClientRect();
    const step = event.shiftKey ? 50 : 10;
    movePanel(rect.left + direction[0] * step, rect.top + direction[1] * step);
  };

  useEffect(() => {
    cancelRef.current = () => { cancelVoice(); stopSpeech(); cancelChat(); };
    return () => { cancelRef.current = null; };
  }, [cancelRef, cancelVoice, stopSpeech, cancelChat]);

  useEffect(() => {
    if (!isOpen || !initialWelcome || welcomeStartedRef.current) return;
    welcomeStartedRef.current = true;
    welcome();
    speakDevice(WELCOME);
  }, [initialWelcome, isOpen, speakDevice, welcome]);

  useEffect(() => {
    if (!isOpen) return;
    const controller = new AbortController();
    fetchSuggestions({ signal: controller.signal }).then((items) => {
      if (!controller.signal.aborted && items.length) setSuggestions(items);
    }).catch(() => {});
    return () => controller.abort();
  }, [isOpen]);
  useEffect(() => {
    const container = scrollRef.current?.parentElement;
    if (messages.at(-1)?.isWelcome) { container?.scrollTo({ top: 0, behavior: 'instant' }); return; }
    container?.scrollTo({ top: container.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages, activeMode]);

  const stopVoice = () => { voice.cancel(); speech.stop(); };
  const closeAssistant = () => { onClose?.(); };
  const clearChat = () => {
    voice.reset(); speech.stop(); chat.clear(); setError(''); setInput('');
  };
  const submitMessage = async (value = input) => {
    if (isStreaming || !value.trim()) return;
    stopVoice(); setError(''); setInput('');
    try { await chat.send(value, { mode: 'chat' }); }
    catch (problem) { setError(problem.message); }
  };
  const toggleRecording = () => {
    if (isRecording) voice.stop();
    else if (!isStreaming && !isTranscribing) voice.begin();
  };
  const copyMessage = async (content) => {
    try { await navigator.clipboard.writeText(content); }
    catch { setError('Could not copy. You can select and copy the response instead.'); }
  };
  const handleKeyDown = (event) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault(); submitMessage();
    }
  };
  const lastAnswer = [...messages].reverse().find((message) => message.role === 'assistant' && !message.isWelcome && message.content);
  return (
    <>
      <AnimatePresence>
        {isOpen && (
          <motion.section ref={panelRef} style={panelPosition ? { left: panelPosition.left, top: panelPosition.top, right: 'auto', bottom: 'auto' } : undefined} className={`assistant-panel ${activeMode === 'voice' ? 'is-voice' : ''} ${isExpanded ? 'is-expanded' : ''} ${activeMode === 'text' && messages.at(-1)?.isWelcome ? 'is-intro' : ''}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.2 }} role="dialog" aria-label="Pratik portfolio assistant" onKeyDown={(event) => { if (event.key === 'Escape') closeAssistant(); }}>
            <header tabIndex={0} aria-label="Move assistant: drag or use arrow keys" onPointerDown={startDrag} onPointerMove={dragPanel} onPointerUp={endDrag} onPointerCancel={endDrag} onLostPointerCapture={endDrag} onKeyDown={movePanelWithKeyboard}>
              <div className="assistant-heading"><span className="assistant-avatar"><Bot size={21} /></span><div><h3>Ask about Pratik</h3><p>Your guide to the work behind the work.</p></div></div>
              <div className="assistant-header-actions">
                <button type="button" className="icon-button" onClick={() => setIsExpanded(!isExpanded)} aria-label={isExpanded ? 'Collapse assistant' : 'Expand assistant'}>{isExpanded ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
                <button type="button" className="icon-button" onClick={clearChat} aria-label="Clear chat"><RefreshCcw size={15} /></button>
                <button type="button" className="icon-button" onClick={closeAssistant} aria-label="Close assistant"><X size={18} /></button>
              </div>
            </header>
            <div className="assistant-tabs" role="group" aria-label="Conversation mode">
              <button className={activeMode === 'text' ? 'is-active' : ''} aria-pressed={activeMode === 'text'} onClick={() => { stopVoice(); setActiveMode('text'); }}><MessageSquare size={14} /> Chat</button>
              <button className={activeMode === 'voice' ? 'is-active' : ''} aria-pressed={activeMode === 'voice'} onClick={() => { stopVoice(); setActiveMode('voice'); }}><Mic size={14} /> Voice</button>
            </div>
            {activeMode === 'text' ? <>
              <div className="assistant-history">
                <div role="log" aria-label="Conversation" aria-live="polite" aria-busy={isStreaming}>
                  {visibleMessages.map((message) => <div key={message.id} className={`assistant-message ${message.role === 'user' ? 'is-user' : ''} ${message.isError ? 'is-error' : ''} ${message.isWelcome ? 'is-welcome' : ''}`}>
                    {message.isWelcome && <span className="assistant-welcome-kicker"><Sparkles size={13} /> YOUR PORTFOLIO GUIDE</span>}
                    {message.content ? <MarkdownMessage content={message.content} /> : <TypingIndicator />}
                    {message.role === 'assistant' && <><ProjectCards cards={message.projectCards} />{message.sources?.map((source) => <span className="assistant-source" key={source.source}>{source.title || source.source}</span>)}{message.isOffline && <span className="assistant-source">Saved portfolio facts</span>}{message.isCancelled && <span className="assistant-source">Response stopped</span>}{message.isWelcome && speech.supported && <button type="button" className="assistant-welcome-audio" onClick={() => speech.isSpeaking || speech.isPreparing ? speech.stop() : speech.speakDevice(WELCOME)} aria-label={speech.isSpeaking || speech.isPreparing ? 'Stop welcome audio' : 'Play welcome audio'}>{speech.isSpeaking || speech.isPreparing ? <><Square size={13} /> Stop audio</> : <><Volume2 size={14} /> Hear welcome</>}</button>}{message.content && !message.isWelcome && <button className="assistant-copy" onClick={() => copyMessage(message.content)} aria-label="Copy response"><Copy size={12} /> Copy</button>}</>}
                  </div>)}
                </div>
                {messages.at(-1)?.isWelcome && <div className="assistant-suggestions">{suggestions.slice(0, 2).map((suggestion) => <button key={suggestion} disabled={isStreaming} onClick={() => submitMessage(suggestion)}>{suggestion}</button>)}</div>}
                {error && <p className="assistant-error" role="status">{error}</p>}
                <div ref={scrollRef} />
              </div>
              <form className="assistant-composer" onSubmit={(event) => { event.preventDefault(); submitMessage(); }}>
                {isStreaming && <button type="button" className="assistant-copy" onClick={chat.cancel}>Stop response</button>}<div className="assistant-input-row"><label className="sr-only" htmlFor="assistant-input">Ask about Pratik</label><textarea id="assistant-input" value={input} onChange={(event) => setInput(event.target.value)} onKeyDown={handleKeyDown} maxLength={1200} rows={1} placeholder="Ask about projects, skills, experience…" /><button type="submit" disabled={!input.trim() || isStreaming} aria-label="Send message">{isStreaming ? <Loader2 className="animate-spin" size={17} /> : <Send size={17} />}</button></div>
              </form>
            </> : <div className={`assistant-voice ${isRecording ? 'is-listening' : speech.isSpeaking ? 'is-speaking' : ''}`}>
              <span className="voice-eyebrow"><span /> {isRecording ? 'YOUR TURN' : speech.isSpeaking ? 'PRATIK’S AI' : 'LET’S TALK'}</span>
              <div className="voice-orbit">
                <button type="button" className={`voice-microphone ${isRecording ? 'is-recording' : ''}`} onClick={toggleRecording} disabled={isTranscribing || isStreaming} aria-label={isRecording ? 'Finish question' : 'Start voice recording'}>
                  {isTranscribing || isStreaming ? <Loader2 className="animate-spin" size={29} /> : isRecording ? <Square size={24} fill="currentColor" /> : <Mic size={29} />}
                </button>
              </div>
              <div className="voice-waveform" aria-hidden="true">{Array.from({ length: 15 }, (_, index) => <span key={index} style={{ '--bar': index }} />)}</div>
              <div className="voice-heading"><h4 role="status">{voiceStatus}</h4><p>{isRecording ? 'Ask your question, then pause. I’ll answer automatically.' : speech.isSpeaking ? 'Tap the mic anytime to ask your next question.' : 'Tap the mic, ask your question, then pause for an answer.'}</p></div>
              {isRecording && <div className="voice-turn-actions"><button className="voice-finish" onClick={voice.stop}><Send size={14} /> Finish &amp; answer</button><button className="voice-toggle" onClick={voice.cancel}>Cancel</button></div>}
              {lastTranscript && <div className="voice-transcript"><span>{isRecording ? 'Hearing you' : 'Your question'}</span><p>{lastTranscript}</p></div>}
              {(isStreaming || isTranscribing || speech.isPreparing) && <button className="voice-toggle" onClick={() => { voice.cancel(); chat.cancel(); speech.stop(); }}>Cancel response</button>}
              <div className="voice-preferences">
                <div className="voice-style" role="group" aria-label="Voice delivery">
                  <button aria-pressed={speech.style === 'lively'} onClick={() => speech.changeStyle('lively')}><Sparkles size={12} /> Lively</button>
                  <button aria-pressed={speech.style === 'calm'} onClick={() => speech.changeStyle('calm')}>Calm</button>
                </div>
                <button className="voice-toggle" aria-label="Toggle spoken replies" aria-pressed={voiceEnabled} disabled={!speech.supported} onClick={speech.toggle}>{voiceEnabled ? <Volume2 size={15} /> : <VolumeX size={15} />} {!speech.supported ? 'Audio unavailable' : voiceEnabled ? 'Audio on' : 'Audio off'}</button>
              </div>
              {(voice.error || error) && <p className="assistant-error" role="status">{voice.error || error}</p>}
              {speech.error && <p className="assistant-error" role="status">{speech.error}</p>}
              {lastAnswer && !isRecording && (!isTranscribing || isStreaming) && (!isStreaming || messages.at(-1)?.id === lastAnswer.id) && <div className="voice-answer"><div className="voice-answer-heading"><span>{isStreaming ? 'Answering…' : 'The answer'}</span>{!isStreaming && speech.supported && voiceEnabled && <button className="voice-toggle" onClick={() => speech.isSpeaking || speech.isPreparing ? speech.stop() : speech.speak(lastAnswer.content)}>{speech.isSpeaking || speech.isPreparing ? <Square size={12} /> : <Volume2 size={13} />}{speech.isSpeaking || speech.isPreparing ? 'Stop audio' : 'Play again'}</button>}</div><div className="voice-response" aria-live="polite"><MarkdownMessage content={lastAnswer.content} /></div></div>}
            </div>}
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};

export default PortfolioAssistant;
