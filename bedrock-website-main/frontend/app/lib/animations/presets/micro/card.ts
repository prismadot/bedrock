/**
 * Card Animation Presets
 */

import { AnimationPreset } from '../../core/types';
import { ANIMATION_DURATIONS, ANIMATION_EASINGS } from '../../core/constants';

export const cardPresets: Record<string, AnimationPreset> = {
  'card.hover': {
    initial: { 
      y: 0, 
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      scale: 1,
    },
    animate: { 
      y: -4, 
      boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
      scale: 1.02,
    },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'card.lift': {
    initial: { y: 0, scale: 1 },
    animate: { y: -6, scale: 1.03 },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'card.glow': {
    initial: { 
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
      scale: 1,
    },
    animate: { 
      boxShadow: '0 0 30px 0 rgba(59, 130, 246, 0.2)',
      scale: 1.02,
    },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  'card.none': {
    initial: {},
    animate: {},
    transition: { 
      duration: 0,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },
};