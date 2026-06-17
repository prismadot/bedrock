'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import { m } from 'motion/react';
import { TabSwitcherProps } from './types';

export const Tabs: React.FC<TabSwitcherProps> = ({
  tabs,
  activeTab,
  onTabChange,
  variant = 'default',
  className = '',
}: TabSwitcherProps) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});
  const [indicatorStyle, setIndicatorStyle] = useState({ left: 0, width: 0 });

  // Container classes - remove bottom borders for variants that will use animated indicator
  const containerClasses = {
    default:
      'relative inline-flex border-b border-brand-primary overflow-x-auto scrollbar-hide',
    tight: 'relative inline-flex gap-0.5 overflow-x-auto scrollbar-hide',
    compact:
      'relative flex justify-center gap-1 overflow-x-auto scrollbar-hide md:justify-center',
  };

  // Tab classes - remove static border styles since we'll animate them
  const tabClasses = {
    default: {
      base: 'px-8 py-4 text-neutral-100 text-lg transition-colors duration-200 cursor-pointer min-w-48 whitespace-nowrap flex-shrink-0',
      active: 'text-white',
      inactive: '',
    },
    tight: {
      base: 'px-6 py-3 transition-colors duration-200 cursor-pointer min-w-36 whitespace-nowrap flex-shrink-0',
      active: 'bg-black text-white',
      inactive: '',
    },
    compact: {
      base: 'px-4 py-2 transition-colors duration-200 cursor-pointer whitespace-nowrap flex-shrink-0',
      active: 'text-black',
      inactive: 'text-neutral-600',
    },
  };

  // Update indicator position when active tab changes
  const updateIndicatorPosition = useCallback(() => {
    const activeTabElement = tabRefs.current[activeTab];
    const container = containerRef.current;

    if (activeTabElement && container) {
      const containerRect = container.getBoundingClientRect();
      const tabRect = activeTabElement.getBoundingClientRect();

      const left = tabRect.left - containerRect.left + container.scrollLeft;
      const width = tabRect.width;

      setIndicatorStyle({ left, width });
    }
  }, [activeTab]);

  useEffect(() => {
    updateIndicatorPosition();
  }, [activeTab, tabs, updateIndicatorPosition]);

  // Handle window resize to recalculate positions
  useEffect(() => {
    const handleResize = () => {
      updateIndicatorPosition();
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [updateIndicatorPosition]);

  const currentVariant = tabClasses[variant];

  // Get indicator styling based on variant
  const getIndicatorStyles = () => {
    switch (variant) {
      case 'default':
        return {
          height: '4px',
          bottom: '0px',
        };
      case 'tight':
        return {
          height: '2px',
          bottom: '0px',
        };
      case 'compact':
        return {
          height: '2px',
          bottom: '0px',
        };
      default:
        return {
          height: '4px',
          bottom: '0px',
        };
    }
  };

  return (
    <div
      ref={containerRef}
      className={`${containerClasses[variant]} ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        const tabClassName = `${currentVariant.base} ${isActive ? currentVariant.active : currentVariant.inactive}`;

        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            onClick={() => onTabChange(tab.id)}
            className={tabClassName}
            aria-pressed={isActive}
          >
            {tab.label}
          </button>
        );
      })}

      {/* Animated Border Indicator */}
      {indicatorStyle.width > 0 && (
        <m.div
          className="absolute bg-brand-primary"
          style={{
            ...getIndicatorStyles(),
            left: indicatorStyle.left,
            width: indicatorStyle.width,
          }}
          initial={false}
          animate={{
            left: indicatorStyle.left,
            width: indicatorStyle.width,
          }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
            duration: 0.3,
          }}
        />
      )}
    </div>
  );
};
