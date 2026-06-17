'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

type Options = {
  count: number;
  intervalMs?: number;
  pauseAfterInteractionMs?: number;
};

/**
 * Auto-advances through N tabs at a fixed interval. Pauses when the user
 * manually changes the active tab; resumes after pauseAfterInteractionMs.
 * Honors an external `enabled` flag (caller can disable when out of view).
 */
export function useAutoAdvanceTabs({
  count,
  intervalMs = 3500,
  pauseAfterInteractionMs = 10000,
}: Options) {
  const [activeIndex, setActiveIndexState] = useState(0);
  const [enabled, setEnabled] = useState(true);
  const isUserInteractingRef = useRef(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resumeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearTimers = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (resumeTimeoutRef.current) {
      clearTimeout(resumeTimeoutRef.current);
      resumeTimeoutRef.current = null;
    }
  };

  useEffect(() => {
    if (!enabled || count <= 1 || isUserInteractingRef.current) {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      return;
    }
    intervalRef.current = setInterval(() => {
      setActiveIndexState((prev) => (prev + 1) % count);
    }, intervalMs);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [enabled, count, intervalMs]);

  useEffect(() => clearTimers, []);

  const setActiveIndex = useCallback(
    (index: number) => {
      setActiveIndexState(index);
      isUserInteractingRef.current = true;
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      if (resumeTimeoutRef.current) {
        clearTimeout(resumeTimeoutRef.current);
      }
      resumeTimeoutRef.current = setTimeout(() => {
        isUserInteractingRef.current = false;
        if (enabled && count > 1) {
          intervalRef.current = setInterval(() => {
            setActiveIndexState((prev) => (prev + 1) % count);
          }, intervalMs);
        }
      }, pauseAfterInteractionMs);
    },
    [count, intervalMs, pauseAfterInteractionMs, enabled],
  );

  return { activeIndex, setActiveIndex, setEnabled };
}
