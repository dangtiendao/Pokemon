import { useEffect, useState } from 'react';

const LANDSCAPE_COMPACT_QUERY = '(max-height: 540px) and (orientation: landscape)';

/**
 * Tracks whether the viewport is a short mobile landscape screen where modal
 * filter bars and info banners should fold into the scrollable pane.
 */
export function useLandscapeCompact(): boolean {
  const [compact, setCompact] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia(LANDSCAPE_COMPACT_QUERY).matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mq = window.matchMedia(LANDSCAPE_COMPACT_QUERY);
    const sync = () => setCompact(mq.matches);
    sync();
    if (typeof mq.addEventListener === 'function') {
      mq.addEventListener('change', sync);
      return () => mq.removeEventListener('change', sync);
    }
    mq.addListener(sync);
    return () => mq.removeListener(sync);
  }, []);

  return compact;
}
