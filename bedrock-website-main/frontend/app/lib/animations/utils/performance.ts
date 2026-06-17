/**
 * Animation Performance Utilities
 */

import { AnimationMetrics } from '../core/types';
import { PERFORMANCE_THRESHOLDS } from '../core/constants';

/**
 * Performance monitoring for animations
 */
export class AnimationPerformanceMonitor {
  private startTime: number = 0;
  private frames: number[] = [];
  private isMonitoring: boolean = false;

  start(): void {
    this.startTime = performance.now();
    this.frames = [];
    this.isMonitoring = true;
    this.measureFrame();
  }

  stop(): AnimationMetrics {
    this.isMonitoring = false;
    
    const endTime = performance.now();
    const duration = endTime - this.startTime;
    const frameCount = this.frames.length;
    const fps = frameCount > 0 ? (frameCount / duration) * 1000 : 0;
    
    // Calculate dropped frames (assuming 60fps target)
    const expectedFrames = Math.floor((duration / 1000) * 60);
    const dropped = Math.max(0, expectedFrames - frameCount);
    
    return {
      fps: Math.round(fps * 100) / 100,
      duration: Math.round(duration),
      dropped,
      timestamp: endTime,
    };
  }

  private measureFrame(): void {
    if (!this.isMonitoring) return;
    
    this.frames.push(performance.now());
    requestAnimationFrame(() => this.measureFrame());
  }
}

/**
 * Check if animation performance meets thresholds
 */
export function isPerformanceAcceptable(metrics: AnimationMetrics): boolean {
  return (
    metrics.fps >= PERFORMANCE_THRESHOLDS.MIN_FPS &&
    metrics.dropped <= PERFORMANCE_THRESHOLDS.MAX_DROPPED_FRAMES
  );
}

/**
 * Create a performance-aware animation config
 */
export function createPerformanceAwareConfig<T extends Record<string, any>>(
  config: T,
  enableMonitoring: boolean = false
): T & { 
  performanceMonitor?: AnimationPerformanceMonitor;
  onAnimationStart?: () => void;
  onAnimationComplete?: () => void;
} {
  if (!enableMonitoring) return config;
  
  const monitor = new AnimationPerformanceMonitor();
  
  return {
    ...config,
    performanceMonitor: monitor,
    onAnimationStart: () => {
      monitor.start();
      (config as any).onAnimationStart?.();
    },
    onAnimationComplete: () => {
      const metrics = monitor.stop();
      (config as any).onMetrics?.(metrics);
      (config as any).onAnimationComplete?.();
    },
  };
}

/**
 * Throttle animation updates for performance
 */
export function throttleAnimation<T extends (...args: any[]) => any>(
  fn: T,
  delay: number = 16 // ~60fps
): T {
  let lastCall = 0;
  
  return ((...args: Parameters<T>) => {
    const now = performance.now();
    if (now - lastCall >= delay) {
      lastCall = now;
      return fn(...args);
    }
  }) as T;
}