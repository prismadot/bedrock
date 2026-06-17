/**
 * Local Storage Adapter for Animation Settings
 * Used for testing and user preferences
 */

import { AnimationSettings } from '../core/types';
import { DEFAULT_SETTINGS } from '../core/constants';

const STORAGE_KEY = 'animation-settings';
const VARIANT_KEY = 'animation-variant';

/**
 * Save animation settings to localStorage
 */
export function saveAnimationSettings(settings: Partial<AnimationSettings>): void {
  try {
    const existing = getAnimationSettings();
    const merged = { ...existing, ...settings };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
  } catch (error) {
    console.warn('Failed to save animation settings to localStorage:', error);
  }
}

/**
 * Load animation settings from localStorage
 */
export function getAnimationSettings(): Partial<AnimationSettings> {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return {};
    
    const parsed = JSON.parse(stored);
    return validateSettings(parsed);
  } catch (error) {
    console.warn('Failed to load animation settings from localStorage:', error);
    return {};
  }
}

/**
 * Clear animation settings from localStorage
 */
export function clearAnimationSettings(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(VARIANT_KEY);
  } catch (error) {
    console.warn('Failed to clear animation settings from localStorage:', error);
  }
}

/**
 * Set animation variant for testing
 */
export function setAnimationVariant(variant: string): void {
  try {
    localStorage.setItem(VARIANT_KEY, variant);
  } catch (error) {
    console.warn('Failed to set animation variant:', error);
  }
}

/**
 * Get current animation variant
 */
export function getAnimationVariant(): string | null {
  try {
    return localStorage.getItem(VARIANT_KEY);
  } catch (error) {
    console.warn('Failed to get animation variant:', error);
    return null;
  }
}

/**
 * Check URL parameters for animation overrides
 */
export function getUrlAnimationOverrides(): Partial<AnimationSettings> {
  if (typeof window === 'undefined') return {};
  
  const params = new URLSearchParams(window.location.search);
  const overrides: Partial<AnimationSettings> = {};
  
  // Check for animation disable
  if (params.get('animation') === 'disabled') {
    overrides.enabled = false;
  }
  
  // Check for animation variant
  const variant = params.get('animation-variant') || params.get('animation');
  if (variant) {
    switch (variant) {
      case 'minimal':
        overrides.presets = {
          ...DEFAULT_SETTINGS.presets,
          intensity: 0.5,
        };
        break;
      case 'aggressive':
        overrides.presets = {
          ...DEFAULT_SETTINGS.presets,
          intensity: 1.5,
        };
        break;
      case 'subtle':
        overrides.presets = {
          ...DEFAULT_SETTINGS.presets,
          intensity: 0.8,
        };
        break;
    }
  }
  
  // Check for reduced motion override
  const reducedMotion = params.get('reduced-motion');
  if (reducedMotion) {
    switch (reducedMotion) {
      case 'on':
        overrides.reducedMotion = 'force-on';
        break;
      case 'off':
        overrides.reducedMotion = 'force-off';
        break;
      case 'respect':
        overrides.reducedMotion = 'respect';
        break;
    }
  }
  
  return overrides;
}

/**
 * Validate settings object structure
 */
function validateSettings(settings: any): Partial<AnimationSettings> {
  const validated: Partial<AnimationSettings> = {};
  
  if (typeof settings.enabled === 'boolean') {
    validated.enabled = settings.enabled;
  }
  
  if (typeof settings.reducedMotion === 'string' && 
      ['respect', 'force-on', 'force-off'].includes(settings.reducedMotion)) {
    validated.reducedMotion = settings.reducedMotion;
  }
  
  if (settings.mobile && typeof settings.mobile === 'object') {
    const mobile: { reduced?: boolean; threshold?: number } = {};
    if (typeof settings.mobile.reduced === 'boolean') {
      mobile.reduced = settings.mobile.reduced;
    }
    if (typeof settings.mobile.threshold === 'number') {
      mobile.threshold = settings.mobile.threshold;
    }
    if (mobile.reduced !== undefined || mobile.threshold !== undefined) {
      validated.mobile = mobile as { reduced: boolean; threshold: number };
    }
  }
  
  if (settings.presets && typeof settings.presets === 'object') {
    const presets: { 
      intensity?: number; 
      buttonHover?: 'lift' | 'scale' | 'glow' | 'none';
      textEntrance?: 'fadeIn' | 'slideUp' | 'slideIn' | 'none';
    } = {};
    
    if (typeof settings.presets.intensity === 'number') {
      presets.intensity = Math.max(0.5, Math.min(1.5, settings.presets.intensity));
    }
    if (typeof settings.presets.buttonHover === 'string') {
      presets.buttonHover = settings.presets.buttonHover as any;
    }
    if (typeof settings.presets.textEntrance === 'string') {
      presets.textEntrance = settings.presets.textEntrance as any;
    }
    
    if (Object.keys(presets).length > 0) {
      validated.presets = presets as any;
    }
  }
  
  return validated;
}