import { useEffect, useRef, useState } from 'react';

// Once visible, keep mounted so scrolling back never resets interactive content.
export function useNearViewport(rootMargin = '300px 0px') {
  const ref = useRef(null);
  const [ready, setReady] = useState(() => typeof IntersectionObserver === 'undefined');
  useEffect(() => {
    const node = ref.current;
    if (ready || !node) return undefined;
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setReady(true); observer.disconnect(); }
    }, { rootMargin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ready, rootMargin]);
  return [ref, ready];
}
