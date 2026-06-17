import React from 'react';

interface FooterSectionProps {
  children: React.ReactNode;
  className?: string;
}

export default function FooterSection({ children, className = '' }: FooterSectionProps) {
  return (
    <div className={`${className}`}>
      {children}
    </div>
  );
}