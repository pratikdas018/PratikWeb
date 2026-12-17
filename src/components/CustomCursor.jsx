import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

const interactive = 'a[href], button:not(:disabled), [role="button"], select, summary';
const magnetic = '.desktop-navigation a, .button-primary';
const nativeTarget = 'input, textarea, select, [contenteditable]:not([contenteditable="false"]), .assistant-panel > header';

export default function CustomCursor() {
  const rootRef = useRef(null);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const rippleRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    const dot = dotRef.current;
    const ring = ringRef.current;
    const ripple = rippleRef.current;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let active = false;
    let visible = false;
    let frame = 0;
    let rippleTimer = 0;
    let x = 0; let y = 0; let ringX = 0; let ringY = 0;
    let targetX = 0; let targetY = 0;

    const hide = () => {
      visible = false;
      root.dataset.visible = 'false';
      document.documentElement.classList.remove('custom-cursor-active');
      cancelAnimationFrame(frame); frame = 0;
    };
    const render = () => {
      frame = 0;
      if (!active || !visible) return;
      ringX += (targetX - ringX) * 0.2;
      ringY += (targetY - ringY) * 0.2;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      if (Math.abs(targetX - ringX) + Math.abs(targetY - ringY) > 0.15) frame = requestAnimationFrame(render);
    };
    const updateTarget = () => {
      const element = document.elementFromPoint(x, y);
      if (!element || element.closest(nativeTarget) || ['text', 'vertical-text'].includes(getComputedStyle(element).cursor)) { hide(); return; }
      const view = element.closest('.project-artwork-button');
      const technology = element.closest('button.ecosystem-node');
      const action = element.closest(interactive);
      root.dataset.state = view ? 'view' : technology ? 'technology' : action ? 'interactive' : 'default';
      const attraction = element.closest(magnetic);
      targetX = x; targetY = y;
      if (attraction) {
        const rect = attraction.getBoundingClientRect();
        targetX += Math.max(-12, Math.min(12, (rect.left + rect.width / 2 - x) * 0.12));
        targetY += Math.max(-8, Math.min(8, (rect.top + rect.height / 2 - y) * 0.12));
      }
      if (!visible) { ringX = x; ringY = y; visible = true; }
      root.dataset.visible = 'true';
      document.documentElement.classList.add('custom-cursor-active');
      dot.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      if (!frame) frame = requestAnimationFrame(render);
    };
    const move = (event) => {
      if (event.pointerType !== 'mouse') { hide(); return; }
      x = event.clientX; y = event.clientY;
      updateTarget();
    };
    const click = (event) => {
      if (!visible || event.pointerType !== 'mouse' || event.button !== 0) return;
      ripple.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      ripple.classList.remove('is-rippling');
      void ripple.offsetWidth;
      ripple.classList.add('is-rippling');
      clearTimeout(rippleTimer);
      rippleTimer = window.setTimeout(() => ripple.classList.remove('is-rippling'), 500);
    };
    const leave = (event) => { if (!event.relatedTarget) hide(); };
    const visibility = () => { if (document.hidden) hide(); };
    const scroll = () => { if (visible) updateTarget(); };
    const configure = () => {
      const enabled = finePointer.matches && !reducedMotion.matches;
      if (enabled === active) return;
      active = enabled;
      if (active) {
        document.addEventListener('pointermove', move, { passive: true });
        document.addEventListener('pointerdown', click, { passive: true });
        document.addEventListener('pointerout', leave);
        document.addEventListener('visibilitychange', visibility);
        window.addEventListener('blur', hide);
        window.addEventListener('scroll', scroll, true);
      } else {
        hide();
        document.removeEventListener('pointermove', move);
        document.removeEventListener('pointerdown', click);
        document.removeEventListener('pointerout', leave);
        document.removeEventListener('visibilitychange', visibility);
        window.removeEventListener('blur', hide);
        window.removeEventListener('scroll', scroll, true);
      }
    };
    finePointer.addEventListener('change', configure);
    reducedMotion.addEventListener('change', configure);
    configure();
    return () => {
      finePointer.removeEventListener('change', configure);
      reducedMotion.removeEventListener('change', configure);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerdown', click);
      document.removeEventListener('pointerout', leave);
      document.removeEventListener('visibilitychange', visibility);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', scroll, true);
      clearTimeout(rippleTimer);
      hide();
    };
  }, []);

  return createPortal(<div ref={rootRef} className="custom-cursor" data-visible="false" data-state="default" aria-hidden="true"><div ref={dotRef} className="custom-cursor-dot"><span /></div><div ref={ringRef} className="custom-cursor-ring"><span><b>VIEW</b><i>↗</i></span></div><div ref={rippleRef} className="custom-cursor-ripple"><span /></div></div>, document.body);
}
