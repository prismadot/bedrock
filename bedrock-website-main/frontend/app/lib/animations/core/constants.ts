/**
 * Animation System Constants
 */

export const ANIMATION_DURATIONS = {
  INSTANT: 0,
  FAST: 0.15,
  NORMAL: 0.2,
  SLOW: 0.3,
  SLOWER: 0.5,
} as const;

export const ANIMATION_EASINGS = {
  EASE_OUT: [0.25, 0.46, 0.45, 0.94],
  EASE_IN_OUT: [0.4, 0, 0.2, 1],
  EASE_IN: [0.4, 0, 1, 1],
  SPRING: 'easeOut',
  SMOOTH: [0.4, 0, 0.2, 1],
  BOUNCE: [0.68, -0.55, 0.265, 1.55],
} as const;

export const ANIMATION_DELAYS = {
  NONE: 0,
  SHORT: 0.05,
  MEDIUM: 0.1,
  LONG: 0.2,
} as const;

export const MOBILE_BREAKPOINT = 768;

export const PERFORMANCE_THRESHOLDS = {
  MIN_FPS: 45,
  TARGET_FPS: 60,
  MAX_DROPPED_FRAMES: 5,
} as const;

export const DEFAULT_SETTINGS = {
  enabled: true,
  reducedMotion: 'respect' as const,
  mobile: {
    reduced: false,
    threshold: MOBILE_BREAKPOINT,
  },
  presets: {
    buttonHover: 'lift' as const,
    textEntrance: 'fadeIn' as const,
    intensity: 1,
  },
} as const;