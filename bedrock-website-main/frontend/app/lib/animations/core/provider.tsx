'use client';

import React from 'react';
import { LazyMotion, domAnimation } from 'motion/react';
import { AnimationProvider as ContextProvider } from './context';
import { AnimationSettings } from './types';

interface AnimationProviderProps {
  children: React.ReactNode;
  settings?: Partial<AnimationSettings>;
}

/**
 * Main Animation Provider that wraps the app
 * Uses LazyMotion for optimal bundle size
 */
export function AnimationProvider({ children, settings }: AnimationProviderProps) {
  return (
    <LazyMotion features={domAnimation} strict>
      <ContextProvider initialSettings={settings}>
        {children}
      </ContextProvider>
    </LazyMotion>
  );
}