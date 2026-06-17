/**
 * Animation System - Public API
 * 
 * A production-ready micro-animation system built on Framer Motion
 * with CMS integration, performance monitoring, and accessibility support.
 */

// Core Components and Context
export { AnimationProvider } from './core/provider';
export { useAnimationContext } from './core/context';

// Animation Hooks
export {
  useAnimation,
  useTapAnimation,
  useEntranceAnimation,
  useStaggerAnimation,
  useAnimationSettings,
} from './hooks';

// Presets and Registry
export {
  getPreset,
  registerPreset,
  getPresetKeys,
  hasPreset,
} from './presets';

// Utilities (selective exports)
export { prefersReducedMotion } from './utils/accessibility';
export { isMobileScreen } from './utils/responsive';
export { AnimationPerformanceMonitor, isPerformanceAcceptable } from './utils/performance';

// Storage Adapters
export {
  getAnimationSettings as getStoredSettings,
  saveAnimationSettings as saveStoredSettings,
  getUrlAnimationOverrides,
  setAnimationVariant,
  getAnimationVariant,
} from './adapters/storage';

export {
  getAnimationSettingsFromSanity,
  transformSanitySettings,
} from './adapters/sanity';

// Core Constants
export {
  ANIMATION_DURATIONS,
  ANIMATION_EASINGS,
  DEFAULT_SETTINGS,
} from './core/constants';

// Types
export type {
  AnimationSettings,
  AnimationOptions,
  AnimationPreset,
  AnimationHookReturn,
  AnimationMetrics,
  AnimationContextValue,
} from './core/types';

// Re-export motion components for convenience
// Note: Import these directly from 'motion/react' in client components
export type { MotionProps } from 'motion/react';