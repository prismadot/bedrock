'use client';

import { useRef } from 'react';
import Lottie from 'lottie-react';
import { LottieProps } from './types';

export function LottiePlayer({ animationData, className, loop = true }: LottieProps) {
  const animationRef = useRef<any>(null);

  if (!animationData) {
    return null;
  }

  return (
    <Lottie
      lottieRef={animationRef}
      animationData={animationData}
      loop={loop}
      autoplay={true}
      className={className}
      style={{ width: '100%', height: '100%' }}
    />
  );
}