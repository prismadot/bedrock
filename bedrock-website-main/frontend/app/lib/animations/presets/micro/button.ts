/**
 * Button Animation Presets
 */

import { AnimationPreset } from "../../core/types";
import { ANIMATION_DURATIONS, ANIMATION_EASINGS } from "../../core/constants";

export const buttonPresets: Record<string, AnimationPreset> = {
  "button.fadeInUp": {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  "button.lift": {
    initial: { y: 0, scale: 1 },
    animate: { y: -2, scale: 1.02 },
    transition: {
      duration: ANIMATION_DURATIONS.FAST,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  "button.magnetic": {
    initial: {},
    animate: {},
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.SMOOTH as any,
    },
  },

  "button.scale": {
    initial: { scale: 1 },
    animate: { scale: 1.05 },
    transition: {
      duration: ANIMATION_DURATIONS.FAST,
      ease: ANIMATION_EASINGS.SPRING as any,
    },
  },

  "button.glow": {
    initial: {
      boxShadow: "0 0 0 0 rgba(59, 130, 246, 0)",
      scale: 1,
    },
    animate: {
      boxShadow: "0 0 20px 0 rgba(59, 130, 246, 0.3)",
      scale: 1.02,
    },
    transition: {
      duration: ANIMATION_DURATIONS.NORMAL,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },

  "button.tap": {
    initial: { scale: 1 },
    animate: { scale: 0.95 },
    transition: {
      duration: ANIMATION_DURATIONS.FAST,
      ease: ANIMATION_EASINGS.EASE_IN_OUT as any,
    },
  },

  "button.none": {
    initial: {},
    animate: {},
    transition: {
      duration: 0,
      ease: ANIMATION_EASINGS.EASE_OUT as any,
    },
  },
};
