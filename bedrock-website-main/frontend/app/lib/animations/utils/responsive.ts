/**
 * Responsive Animation Utilities
 */

import { AnimationPreset } from '../core/types';
import { MOBILE_BREAKPOINT } from '../core/constants';

/**
 * Check if current screen size is mobile
 */
export function isMobileScreen(threshold: number = MOBILE_BREAKPOINT): boolean {
  if (typeof window === 'undefined') return false;
  return window.innerWidth < threshold;
}

/**
 * Create a resize listener
 */
export function createResizeListener(callback: (isMobile: boolean) => void): () => void {
  if (typeof window === 'undefined') return () => {};
  
  const handleResize = () => {
    callback(isMobileScreen());
  };
  
  window.addEventListener('resize', handleResize);
  
  // Call immediately with current state
  handleResize();
  
  return () => {
    window.removeEventListener('resize', handleResize);
  };
}

/**
 * Apply mobile optimizations to animation preset
 */
export function applyMobileOptimizations(
  preset: AnimationPreset,
  isMobile: boolean,
  reduceMobile: boolean = false // Default to false - always animate
): AnimationPreset {
  if (!isMobile) return preset;
  
  // Always optimize for mobile, never disable
  const mobilePreset: AnimationPreset = {
    ...preset,
    transition: {
      ...preset.transition,
      duration: (preset.transition.duration as number) * 0.8, // 20% faster
    },
  };
  
  // Slightly reduce transforms for mobile performance
  if (preset.animate) {
    const animate = { ...preset.animate };
    
    // Reduce scale transforms slightly
    if (animate.scale && typeof animate.scale === 'number') {
      animate.scale = 1 + (animate.scale - 1) * 0.7; // Less reduction
    }
    
    // Reduce y transforms slightly
    if (animate.y && typeof animate.y === 'number') {
      animate.y = animate.y * 0.8; // Less reduction
    }
    
    mobilePreset.animate = animate;
  }
  
  return mobilePreset;
}