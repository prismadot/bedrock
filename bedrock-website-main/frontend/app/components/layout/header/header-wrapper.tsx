'use client';

import { m } from 'motion/react';
import { ReactNode } from 'react';

interface HeaderWrapperProps {
  children: ReactNode;
}

export function HeaderWrapper({ children }: HeaderWrapperProps) {
  return (
    <m.header 
      className="fixed z-40 w-full top-0"
      initial={{ y: -100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ 
        duration: 0.6, 
        ease: [0.25, 0.46, 0.45, 0.94],
        delay: 0.2
      }}
    >
      {children}
    </m.header>
  );
}