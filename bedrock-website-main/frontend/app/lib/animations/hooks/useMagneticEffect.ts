/**
 * Magnetic Effect Hook - Cursor-following background animation
 * 
 * Tracks cursor position within button bounds and animates an internal
 * magnetic element to follow the cursor with smooth spring animation.
 */

import { useRef, useCallback, useState, useEffect, MutableRefObject } from 'react';

export interface MagneticEffectReturn {
  magneticStyles: React.CSSProperties;
  bind: {
    onMouseMove: (e: React.MouseEvent) => void;
    onMouseEnter: (e: React.MouseEvent) => void;
    onMouseLeave: () => void;
  };
  setRef: (element: HTMLElement | null) => void;
}

export function useMagneticEffect(
  intensity: number = 0.3,
  smoothing: number = 0.15
): MagneticEffectReturn {
  const ref = useRef<HTMLElement | null>(null);
  const [magneticPosition, setMagneticPosition] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);
  
  const animationRef = useRef<number>();
  const targetPosition = useRef({ x: 50, y: 50 });
  const currentPosition = useRef({ x: 50, y: 50 });

  // Smooth animation loop
  const animate = useCallback(() => {
    const current = currentPosition.current;
    const target = targetPosition.current;
    
    // Lerp towards target position
    current.x += (target.x - current.x) * smoothing;
    current.y += (target.y - current.y) * smoothing;
    
    setMagneticPosition({ x: current.x, y: current.y });
    
    // Continue animation if not close enough to target
    const distance = Math.abs(target.x - current.x) + Math.abs(target.y - current.y);
    if (distance > 0.1) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [smoothing]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!ref.current) return;
    
    const rect = ref.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    
    // Apply intensity factor and clamp to button bounds
    const clampedX = Math.max(0, Math.min(100, x));
    const clampedY = Math.max(0, Math.min(100, y));
    
    // Apply intensity (how far the magnetic element moves)
    const intensityX = 50 + (clampedX - 50) * intensity;
    const intensityY = 50 + (clampedY - 50) * intensity;
    
    targetPosition.current = { x: intensityX, y: intensityY };
    
    // Start animation if not already running
    if (!animationRef.current) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [intensity, animate]);

  const handleMouseEnter = useCallback((e: React.MouseEvent) => {
    setIsHovering(true);
    handleMouseMove(e);
  }, [handleMouseMove]);

  const handleMouseLeave = useCallback(() => {
    setIsHovering(false);
    
    // Return to center
    targetPosition.current = { x: 50, y: 50 };
    
    if (!animationRef.current) {
      animationRef.current = requestAnimationFrame(animate);
    }
  }, [animate]);

  // Cleanup animation frame on unmount
  useEffect(() => {
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, []);

  // Generate CSS custom properties for magnetic element positioning
  const magneticStyles: React.CSSProperties = {
    '--magnetic-x': `${magneticPosition.x}%`,
    '--magnetic-y': `${magneticPosition.y}%`,
    '--magnetic-opacity': isHovering ? '1' : '0',
  } as React.CSSProperties;

  const setRef = useCallback((element: HTMLElement | null) => {
    (ref as MutableRefObject<HTMLElement | null>).current = element;
  }, []);

  return {
    magneticStyles,
    bind: {
      onMouseMove: handleMouseMove,
      onMouseEnter: handleMouseEnter,
      onMouseLeave: handleMouseLeave,
    },
    setRef,
  };
}