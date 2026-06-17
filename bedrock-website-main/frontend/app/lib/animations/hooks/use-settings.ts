'use client';

import { useAnimationContext } from '../core/context';
import { AnimationSettings } from '../core/types';

/**
 * Hook to access and update animation settings
 */
export function useAnimationSettings() {
  const { settings, updateSettings, isReduced, isMobile } = useAnimationContext();

  return {
    settings,
    updateSettings,
    isReduced,
    isMobile,
    
    // Helper methods for common operations
    toggleAnimations: () => {
      updateSettings({ enabled: !settings.enabled });
    },
    
    setReducedMotion: (mode: AnimationSettings['reducedMotion']) => {
      updateSettings({ reducedMotion: mode });
    },
    
    setPresetIntensity: (intensity: number) => {
      updateSettings({
        presets: {
          ...settings.presets,
          intensity: Math.max(0.5, Math.min(1.5, intensity)),
        },
      });
    },
    
    setButtonHoverPreset: (preset: AnimationSettings['presets']['buttonHover']) => {
      updateSettings({
        presets: {
          ...settings.presets,
          buttonHover: preset,
        },
      });
    },
    
    setTextEntrancePreset: (preset: AnimationSettings['presets']['textEntrance']) => {
      updateSettings({
        presets: {
          ...settings.presets,
          textEntrance: preset,
        },
      });
    },
  };
}