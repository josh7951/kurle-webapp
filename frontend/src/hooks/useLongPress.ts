import { useCallback, useRef } from 'react';
import type React from 'react';

/**
 * Press-and-hold handler (touch + mouse via pointer events).
 * Spread the returned props onto the target element.
 */
export function useLongPress(onLongPress: () => void, delayMs = 450) {
  const timerRef = useRef<number | null>(null);
  const firedRef = useRef(false);

  const start = useCallback(() => {
    firedRef.current = false;
    timerRef.current = window.setTimeout(() => {
      firedRef.current = true;
      onLongPress();
    }, delayMs);
  }, [onLongPress, delayMs]);

  const clear = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  return {
    onPointerDown: start,
    onPointerUp: clear,
    onPointerLeave: clear,
    onPointerCancel: clear,
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
    /** True right after a long-press fired — lets click handlers ignore it. */
    didLongPress: () => firedRef.current,
  };
}
