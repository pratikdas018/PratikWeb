import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Loader2, Sparkles, X } from 'lucide-react';

const PortfolioAssistant = lazy(() => import('./PortfolioAssistant'));
const welcomeSessionKey = 'pratik-assistant-welcome-visit-v1';

export default function AssistantLauncher() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasOpened, setHasOpened] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);
  const launcherRef = useRef(null);
  const cancelAssistantRef = useRef(null);
  const welcomeTimer = useRef(null);
  const open = useCallback(() => {
    window.clearTimeout(welcomeTimer.current);
    setHasLoaded(true);
    setHasOpened(true);
    setIsOpen(true);
    try { sessionStorage.setItem(welcomeSessionKey, '1'); } catch { /* Storage is optional. */ }
  }, []);
  const close = useCallback(() => {
    cancelAssistantRef.current?.();
    setIsOpen(false);
    requestAnimationFrame(() => launcherRef.current?.focus());
  }, []);

  useEffect(() => {
    let alreadyWelcomed = false;
    try { alreadyWelcomed = sessionStorage.getItem(welcomeSessionKey) === '1'; } catch { /* Storage is optional. */ }
    if (alreadyWelcomed) return undefined;
    // Load the assistant in parallel with the short welcome delay.
    import('./PortfolioAssistant').catch(() => {});
    welcomeTimer.current = window.setTimeout(open, 350);
    return () => window.clearTimeout(welcomeTimer.current);
  }, [open]);

  // Warm the chat chunk on deliberate intent for returning visitors.
  const prefetch = useCallback(() => { import('./PortfolioAssistant'); }, []);

  return <>
    <AnimatePresence>
      {hasLoaded && <Suspense fallback={isOpen ? <div className="assistant-panel assistant-panel-loading" role="status" aria-label="Loading Pratik portfolio assistant"><Loader2 className="animate-spin" size={20} /></div> : null}>
        <PortfolioAssistant open={isOpen} onClose={close} initialWelcome={hasOpened} cancelRef={cancelAssistantRef} />
      </Suspense>}
    </AnimatePresence>
    <motion.button ref={launcherRef} className="assistant-launcher" onClick={isOpen ? close : open} onPointerEnter={prefetch} onFocus={prefetch} whileHover={{ y: -2 }} whileTap={{ scale: 0.97 }} aria-label={isOpen ? 'Close Pratik AI Assistant' : 'Open Pratik AI Assistant'} aria-expanded={isOpen}>{isOpen ? <X size={19} /> : <Sparkles size={19} />}<span>Ask Pratik’s AI</span></motion.button>
  </>;
}
