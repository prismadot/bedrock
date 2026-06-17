'use client';

import React from 'react';
import { m } from 'motion/react';
import { useAnimation } from './hooks/use-animation';

export function TestAnimationButton() {
  const animation = useAnimation('button.lift');
  
  return (
    <m.button 
      {...animation.bind}
      className="px-4 py-2 bg-blue-500 text-white rounded"
    >
      Test Animation
    </m.button>
  );
}