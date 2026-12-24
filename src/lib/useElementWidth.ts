import { useCallback, useRef, useState } from 'react';

/**
 * Tracks the inner (content-box) width of an element, so things that need a
 * pixel width — like react-pdf pages — can follow their container.
 */
export function useElementWidth<T extends HTMLElement>() {
  const [width, setWidth] = useState(0);
  const observer = useRef<ResizeObserver | null>(null);

  const ref = useCallback((node: T | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!node) return;
    observer.current = new ResizeObserver(([entry]) => {
      setWidth(Math.floor(entry.contentRect.width));
    });
    observer.current.observe(node);
  }, []);

  return [ref, width] as const;
}
