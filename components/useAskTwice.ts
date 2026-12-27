'use client';
import { useEffect, useRef, useState } from 'react';

/** For things that can't be undone: the first press asks, a second within four seconds does it. */
export function useAskTwice(act: () => void) {
  const [asking, setAsking] = useState(false), timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const press = () => {
    clearTimeout(timer.current);
    if (asking) { setAsking(false); act(); } else { setAsking(true); timer.current = setTimeout(() => setAsking(false), 4000); }
  };
  return [asking, press] as const;
}
