"use client";

import { useEffect, useState, useRef, ReactNode } from 'react';

interface ScrollBehaviorWrapperProps {
  children: ReactNode;
  hideThreshold?: number; // 0-1 (percentage of viewport height)
  showOnScrollUp?: boolean;
  respectReducedMotion?: boolean;
  enableKeyboardToggle?: boolean;
  keyboardShortcut?: string;
  ariaLabel?: string;
  role?: string;
  className?: string;
}

export function ScrollBehaviorWrapper({
  children,
  hideThreshold = 0.15, // 15% of viewport height
  showOnScrollUp = true,
  respectReducedMotion = true,
  enableKeyboardToggle = false,
  keyboardShortcut = 'k',
  ariaLabel,
  role,
  className = ''
}: ScrollBehaviorWrapperProps) {
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const scrollTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    // Check for reduced motion preference
    const prefersReducedMotion = respectReducedMotion &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
      return; // Don't apply scroll behavior if user prefers reduced motion
    }

    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const viewportHeight = window.innerHeight;
      const viewportThreshold = hideThreshold * viewportHeight;

      // Always show when near the top
      if (currentScrollY < viewportHeight * 0.1) { // Top 10% of viewport
        setIsVisible(true);
        setLastScrollY(currentScrollY);
        return;
      }

      // Determine scroll direction and distance
      const scrollingDown = currentScrollY > lastScrollY;
      const scrollDistance = Math.abs(currentScrollY - lastScrollY);

      // Only change visibility if scroll distance exceeds threshold
      if (scrollDistance < 10) return; // Prevent jittery behavior

      if (scrollingDown && currentScrollY > viewportThreshold) {
        setIsVisible(false);
      } else if (!scrollingDown && showOnScrollUp) {
        setIsVisible(true);
      }

      setLastScrollY(currentScrollY);
    };

    // Throttle scroll events for performance
    const throttledHandleScroll = () => {
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
      scrollTimeoutRef.current = setTimeout(handleScroll, 16); // ~60fps
    };

    // Add scroll listener
    window.addEventListener('scroll', throttledHandleScroll, { passive: true });

    // Cleanup
    return () => {
      window.removeEventListener('scroll', throttledHandleScroll);
      if (scrollTimeoutRef.current) {
        clearTimeout(scrollTimeoutRef.current);
      }
    };
  }, [hideThreshold, showOnScrollUp, respectReducedMotion, lastScrollY]);

  // Optional keyboard shortcut support
  useEffect(() => {
    if (!enableKeyboardToggle) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === keyboardShortcut) {
        e.preventDefault();
        setIsVisible(prev => !prev);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [enableKeyboardToggle, keyboardShortcut]);

  return (
    <div className="-z-10 relative">
      <div
        ref={wrapperRef}
        className={`transition-transform duration-300 ease-in-out ${className}`}
        style={{
          transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
          willChange: 'transform'
        }}
        role={role}
        aria-label={ariaLabel}
        aria-hidden={!isVisible}
      >
        {children}
      </div>
    </div>
  );
}