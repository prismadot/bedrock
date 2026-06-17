/**
 * Accessibility Utilities
 */

/**
 * Check if user prefers reduced motion
 */
export function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  return mediaQuery.matches;
}

/**
 * Create a media query listener for reduced motion
 */
export function createReducedMotionListener(callback: (matches: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  
  const handleChange = (e: MediaQueryListEvent) => {
    callback(e.matches);
  };
  
  mediaQuery.addEventListener('change', handleChange);
  
  // Call immediately with current state
  callback(mediaQuery.matches);
  
  return () => {
    mediaQuery.removeEventListener('change', handleChange);
  };
}

/**
 * Apply accessibility constraints to animation config
 */
export function applyAccessibilityConstraints<T extends Record<string, any>>(
  config: T,
  isReducedMotion: boolean
): T {
  if (!isReducedMotion) return config;
  
  // For reduced motion, remove transforms and transitions
  return {
    ...config,
    initial: config.initial,
    animate: config.initial, // Use initial state as final state
    transition: { duration: 0 },
  };
}