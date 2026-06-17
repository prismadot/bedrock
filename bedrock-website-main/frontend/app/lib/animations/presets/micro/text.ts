/**
 * Text Animation Presets
 */

import { AnimationPreset } from '../../core/types';
import { ANIMATION_DURATIONS, ANIMATION_EASINGS } from '../../core/constants';

export const textPresets: Record<string, AnimationPreset> = {
  'text.fadeIn': {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'text.slideUp': {
    initial: { opacity: 0, y: 30 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: ANIMATION_DURATIONS.SLOW,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'text.slideIn': {
    initial: { opacity: 0, x: -30 },
    animate: { opacity: 1, x: 0 },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'text.stagger': {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'text.none': {
    initial: { opacity: 1 },
    animate: { opacity: 1 },
    transition: { 
      duration: 0,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },
};