"use client";

import { useRef, useEffect, useMemo } from "react";
import { useInView } from "motion/react";
import { useAnimationContext } from "../core/context";
import { getPreset } from "../presets/registry";
import { applyAccessibilityConstraints } from "../utils/accessibility";
import { applyMobileOptimizations } from "../utils/responsive";
import { AnimationOptions, AnimationHookReturn } from "../core/types";

interface EntranceOptions extends AnimationOptions {
  threshold?: number;
  triggerOnce?: boolean;
  rootMargin?: string;
}

/**
 * Hook for scroll-triggered entrance animations
 */
export function useEntranceAnimation(
  presetKey?: string,
  options: EntranceOptions = {}
): AnimationHookReturn & { ref: React.RefObject<any> } {
  const ref = useRef(null);
  const { settings, isReduced, isMobile } = useAnimationContext();

  const isInView = useInView(ref, {
    amount: options.threshold || 0.1,
    once: options.triggerOnce !== false, // Default to true
    margin: (options.rootMargin as any) || "0px",
  });


  const animationConfig = useMemo(() => {
    // Return non-animated state if disabled or no preset
    if (!settings.enabled || options.disabled || !presetKey) {
      return {
        bind: { initial: {}, animate: {} },
        className: "",
        isAnimating: false,
        ref,
      };
    }

    // Get the preset
    let preset = getPreset(presetKey);
    if (!preset) {
      console.warn(`Animation preset "${presetKey}" not found`);
      return {
        bind: { initial: {}, animate: {} },
        className: "",
        isAnimating: false,
        ref,
      };
    }

    // Apply accessibility constraints
    preset = applyAccessibilityConstraints(preset, isReduced);

    // Apply mobile optimizations
    preset = applyMobileOptimizations(
      preset,
      isMobile,
      settings.mobile.reduced
    );

    // Apply intensity multiplier
    const intensity = options.intensity || settings.presets.intensity;
    if (intensity !== 1 && preset.transition.duration) {
      preset = {
        ...preset,
        transition: {
          ...preset.transition,
          duration: (preset.transition.duration as number) * intensity,
        },
      };
    }

    // Apply delay if specified
    if (options.delay) {
      preset = {
        ...preset,
        transition: {
          ...preset.transition,
          delay: options.delay,
        },
      };
    }

    return {
      bind: {
        initial: preset.initial,
        animate: isInView ? preset.animate : preset.initial,
        transition: preset.transition,
        onAnimationComplete: options.onComplete,
      },
      className: "",
      isAnimating: isInView,
      ref,
    };
  }, [presetKey, options, settings, isReduced, isMobile, isInView]);

  return animationConfig;
}

/**
 * Hook for staggered animations (useful for lists)
 */
export function useStaggerAnimation(
  itemPresetKey: string = "text.stagger",
  options: EntranceOptions & { staggerDelay?: number } = {}
) {
  const ref = useRef(null);
  const { settings, isReduced, isMobile } = useAnimationContext();

  const isInView = useInView(ref, {
    amount: options.threshold || 0.1,
    once: options.triggerOnce !== false,
    margin: (options.rootMargin as any) || "0px",
  });

  const staggerConfig = useMemo(() => {
    if (!settings.enabled || options.disabled) {
      return {
        container: { initial: {}, animate: {} },
        item: { initial: {}, animate: {} },
        ref,
      };
    }

    const staggerDelay = options.staggerDelay || 0.1;

    const containerVariants = {
      hidden: {},
      visible: {
        transition: {
          staggerChildren: staggerDelay,
          delayChildren: options.delay || 0.2,
        },
      },
    };

    // Get item preset
    let itemPreset = getPreset(itemPresetKey);
    if (!itemPreset) {
      console.warn(`Animation preset "${itemPresetKey}" not found`);
      return {
        container: { initial: {}, animate: {} },
        item: { initial: {}, animate: {} },
        ref,
      };
    }

    // Apply constraints
    itemPreset = applyAccessibilityConstraints(itemPreset, isReduced);
    itemPreset = applyMobileOptimizations(
      itemPreset,
      isMobile,
      settings.mobile.reduced
    );

    const itemVariants = {
      hidden: itemPreset.initial,
      visible: {
        ...itemPreset.animate,
        transition: itemPreset.transition,
      },
    };

    return {
      container: {
        initial: "hidden",
        animate: isInView ? "visible" : "hidden",
        variants: containerVariants,
      },
      item: {
        variants: itemVariants,
      },
      ref,
    };
  }, [itemPresetKey, options, settings, isReduced, isMobile, isInView]);

  return staggerConfig;
}
