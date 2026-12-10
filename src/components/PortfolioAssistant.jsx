import { useCallback, useEffect, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { AnimatePresence, motion } from 'framer-motion';
import { Bot, Copy, ExternalLink, Github, Loader2, Maximize2, MessageSquare, Minimize2, Mic, RefreshCcw, Send, Sparkles, Square, Volume2, VolumeX, X } from 'lucide-react';
import { fetchSuggestions } from '../services/portfolioAssistantApi';
import { usePortfolioChat } from '../hooks/usePortfolioChat';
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

const PortfolioAssistant = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [activeMode, setActiveMode] = useState('text');
  const [input, setInput] = useState('');
  const [error, setError] = useState('');
  const [suggestions, setSuggestions] = useState(fallbackSuggestions);
  const scrollRef = useRef(null);
  const launcherRef = useRef(null);
  const chat = usePortfolioChat();
  const speech = useSpeechReply();
  const { send } = chat;
  const { speak } = speech;
  const onTranscript = useCallback(async (text, { signal }) => {
    const reply = await send(text, { mode: 'voice' });
    if (reply && !signal.aborted) speak(reply.text);
  }, [send, speak]);
  const voice = useVoiceInput({ onTranscript, onStart: speech.stop });
  const { messages, isStreaming } = chat;
  const visibleMessages = messages;
  const isRecording = voice.isRecording;
  const isTranscribing = voice.isProcessing;
  const busy = isRecording || isTranscribing || isStreaming;
  const lastTranscript = voice.transcript;
  const voiceEnabled = speech.enabled;
  const voiceStatus = isRecording ? voice.status : speech.isSpeaking ? 'Here\'s the story' : speech.isPreparing ? 'Getting your voice reply ready' : isStreaming ? 'Putting your answer together' : voice.status;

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
    container?.scrollTo({ top: container.scrollHeight, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [messages, activeMode]);

  const stopVoice = () => { voice.cancel(); speech.stop(); };
  const closeAssistant = () => {
    stopVoice(); chat.cancel(); setIsOpen(false); launcherRef.current?.focus();
  };
  const openAssistant = () => {
    if (isOpen) { closeAssistant(); return; }
    chat.welcome(); setIsOpen(true);
  };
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
          <motion.section className={`assistant-panel ${activeMode === 'voice' ? 'is-voice' : ''} ${isExpanded ? 'is-expanded' : ''}`} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 14 }} transition={{ duration: 0.2 }} role="dialog" aria-label="Pratik portfolio assistant" onKeyDown={(event) => { if (event.key === 'Escape') closeAssistant(); }}>
            <header>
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
                {messages.every((message) => message.isWelcome) && <div className="assistant-suggestions">{suggestions.map((suggestion) => <button key={suggestion} disabled={isStreaming} onClick={() => submitMessage(suggestion)}>{suggestion}</button>)}</div>}
                <div role="log" aria-label="Conversation" aria-live="polite" aria-busy={isStreaming}>
                  {visibleMessages.map((message) => <div key={message.id} className={`assistant-message ${message.role === 'user' ? 'is-user' : ''} ${message.isError ? 'is-error' : ''}`}>
                    {message.content ? <MarkdownMessage content={message.content} /> : <TypingIndicator />}
                    {message.role === 'assistant' && <><ProjectCards cards={message.projectCards} />{message.sources?.map((source) => <span className="assistant-source" key={source.source}>{source.title || source.source}</span>)}{message.isOffline && <span className="assistant-source">Saved portfolio facts</span>}{message.isCancelled && <span className="assistant-source">Response stopped</span>}{message.content && <button className="assistant-copy" onClick={() => copyMessage(message.content)} aria-label="Copy response"><Copy size={12} /> Copy</button>}</>}
                  </div>)}
                </div>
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
              <div className="voice-heading"><h4 role="status">{voiceStatus}</h4><p>{isRecording ? 'Take your time. Finish your question, then send it.' : speech.isSpeaking ? 'Tap the mic anytime to ask your next question.' : 'Your questions. Pratik’s work. Let’s connect the dots.'}</p></div>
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
              {lastAnswer && !isRecording && !isTranscribing && !isStreaming && <div className="voice-answer"><div className="voice-answer-heading"><span>The answer</span>{speech.supported && voiceEnabled && <button className="voice-toggle" onClick={() => speech.isSpeaking || speech.isPreparing ? speech.stop() : speech.speak(lastAnswer.content)}>{speech.isSpeaking || speech.isPreparing ? <Square size={12} /> : <Volume2 size={13} />}{speech.isSpeaking || speech.isPreparing ? 'Stop audio' : 'Play again'}</button>}</div><div className="voice-response"><MarkdownMessage content={lastAnswer.content} /></div></div>}
            </div>}
          </motion.section>
        )}
      </AnimatePresence>
      <motion.button ref={launcherRef} className="assistant-launcher" onClick={openAssistant} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} aria-label={isOpen ? 'Close Pratik AI Assistant' : 'Open Pratik AI Assistant'} aria-expanded={isOpen}>{isOpen ? <X size={19} /> : busy ? <Loader2 className="animate-spin" size={19} /> : <Sparkles size={19} />}<span>Ask Pratik’s AI</span></motion.button>
    </>
  );
};

export default PortfolioAssistant;
