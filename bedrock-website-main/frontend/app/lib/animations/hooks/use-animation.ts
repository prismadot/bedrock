"use client";

import { useMemo } from "react";
import { useAnimationContext } from "../core/context";
import { getPreset } from "../presets/registry";
import { applyAccessibilityConstraints } from "../utils/accessibility";
import { applyMobileOptimizations } from "../utils/responsive";
import { createPerformanceAwareConfig } from "../utils/performance";
import { AnimationOptions, AnimationHookReturn } from "../core/types";

/**
 * Main animation hook for applying animations to components
 */
export function useAnimation(
  presetKey?: string,
  options: AnimationOptions = {}
): AnimationHookReturn {
  const { settings, isReduced, isMobile } = useAnimationContext();

  // Debug logging
  // console.log('🎬 useAnimation called:', {
  //   presetKey,
  //   settingsEnabled: settings.enabled,
  //   optionsDisabled: options.disabled,
  //   isReduced,
  //   isMobile,
  // });

  const animationConfig = useMemo(() => {
    // Return non-animated state if disabled or no preset
    if (!settings.enabled || options.disabled || !presetKey) {
      return {
        bind: {},
        className: "",
        isAnimating: false,
      };
    }

    // Get the preset
    let preset = getPreset(presetKey);
    if (!preset) {
      console.warn(`Animation preset "${presetKey}" not found`);
      return {
        bind: {},
        className: "",
        isAnimating: false,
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

    // Create performance-aware config if monitoring is enabled
    const config = createPerformanceAwareConfig(preset, !!options.onMetrics);

    // Return motion props
    const motionProps = {
      bind: {
        initial: config.initial,
        whileHover: config.animate,
        transition: config.transition,
        onAnimationStart: config.onAnimationStart,
        onAnimationComplete: () => {
          config.onAnimationComplete?.();
          options.onComplete?.();
        },
      },
      className: "",
      isAnimating: true,
    };

    // console.log("🚀 Animation props being applied:", motionProps.bind);
    return motionProps;
  }, [presetKey, options, settings, isReduced, isMobile]);

  return animationConfig;
}

/**
 * Hook for tap/press animations
 */
export function useTapAnimation(scale: number = 0.95): AnimationHookReturn {
  const { settings, isReduced } = useAnimationContext();

  const tapConfig = useMemo(() => {
    if (!settings.enabled || isReduced) {
      return {
        bind: {},
        className: "",
        isAnimating: false,
      };
    }

    return {
      bind: {
        whileTap: { scale },
        transition: { duration: 0.1 },
      },
      className: "",
      isAnimating: true,
    };
  }, [scale, settings.enabled, isReduced]);

  return tapConfig;
}
