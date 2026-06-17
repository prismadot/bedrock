'use client';

import React, { createContext, useContext, useState, useEffect, useMemo } from 'react';
import { AnimationContextValue, AnimationSettings } from './types';
import { DEFAULT_SETTINGS, MOBILE_BREAKPOINT } from './constants';

const AnimationContext = createContext<AnimationContextValue | null>(null);

interface AnimationProviderProps {
  children: React.ReactNode;
  initialSettings?: Partial<AnimationSettings>;
}

export function AnimationProvider({ children, initialSettings }: AnimationProviderProps) {
  const [settings, setSettings] = useState<AnimationSettings>({
    ...DEFAULT_SETTINGS,
    ...initialSettings,
  });

  const [isMobile, setIsMobile] = useState(false);
  const [isReduced, setIsReduced] = useState(false);

  // Check mobile screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < settings.mobile.threshold);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [settings.mobile.threshold]);

  // Check reduced motion preference
  useEffect(() => {
    const checkReducedMotion = () => {
      if (settings.reducedMotion === 'force-on') {
        setIsReduced(false);
      } else if (settings.reducedMotion === 'force-off') {
        setIsReduced(true);
      } else {
        // Respect user preference
        const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        setIsReduced(mediaQuery.matches || (isMobile && settings.mobile.reduced));
      }
    };

    checkReducedMotion();

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    mediaQuery.addEventListener('change', checkReducedMotion);

    return () => mediaQuery.removeEventListener('change', checkReducedMotion);
  }, [settings.reducedMotion, settings.mobile.reduced, isMobile]);

  const updateSettings = (newSettings: Partial<AnimationSettings>) => {
    setSettings(prev => ({ ...prev, ...newSettings }));
  };

  const contextValue = useMemo(() => ({
    settings,
    updateSettings,
    isReduced: !settings.enabled || isReduced,
    isMobile,
  }), [settings, isReduced, isMobile]);

  return (
    <AnimationContext.Provider value={contextValue}>
      {children}
    </AnimationContext.Provider>
  );
}

export function useAnimationContext(): AnimationContextValue {
  const context = useContext(AnimationContext);
  if (!context) {
    throw new Error('useAnimationContext must be used within an AnimationProvider');
  }
  return context;
}