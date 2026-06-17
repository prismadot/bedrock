/**
 * Animation System Core Types
 */

export interface AnimationConfig {
  duration: number;
  ease: string | number[];
  delay?: number;
}

export interface AnimationPreset {
  initial: Record<string, any>;
  animate: Record<string, any>;
  exit?: Record<string, any>;
  transition: AnimationConfig;
}

export interface AnimationSettings {
  enabled: boolean;
  reducedMotion: 'respect' | 'force-on' | 'force-off';
  mobile: {
    reduced: boolean;
    threshold: number;
  };
  presets: {
    buttonHover: 'lift' | 'scale' | 'glow' | 'none';
    textEntrance: 'fadeIn' | 'slideUp' | 'slideIn' | 'none';
    intensity: number;
  };
}

export interface AnimationOptions {
  preset?: string;
  disabled?: boolean;
  intensity?: number;
  delay?: number;
  onComplete?: () => void;
  onMetrics?: (metrics: AnimationMetrics) => void;
}

export interface AnimationMetrics {
  fps: number;
  duration: number;
  dropped: number;
  timestamp: number;
}

export interface AnimationHookReturn {
  bind: Record<string, any>;
  className?: string;
  isAnimating: boolean;
  metrics?: AnimationMetrics;
}

export type AnimationPresetKey = string;

export interface AnimationContextValue {
  settings: AnimationSettings;
  updateSettings: (settings: Partial<AnimationSettings>) => void;
  isReduced: boolean;
  isMobile: boolean;
}