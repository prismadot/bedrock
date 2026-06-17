'use client';

import React, { useState, useRef, useEffect } from 'react';
import Image from 'next/image';

import { getSanityImageUrl } from '@/sanity/lib/utils';

import { GraphicSectionProps, Hotspot } from './types';

import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';

type GraphicBannerProps = {
  block: GraphicSectionProps;
  index: number;
};

export function GraphicBanner({ block }: GraphicBannerProps) {
  return <GraphicSection graphic={block.graphic} hotspots={block.hotspots} />;
}

export default function GraphicSection({ graphic, hotspots }: GraphicSectionProps) {
  const graphicUrl = getSanityImageUrl(graphic);
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);

  // Handle click outside to close tooltip
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      // Check if clicked element is within the container but not on a button or tooltip
      if (containerRef.current?.contains(event.target as Node)) {
        const target = event.target as HTMLElement;
        // If not clicking on the tooltip itself or a hotspot button, close it
        if (!tooltipRef.current?.contains(target) && !target.closest('button')) {
          setActiveHotspot(null);
        }
      }
    }

    if (activeHotspot) {
      // Small delay to prevent immediate closing when opening
      const timer = setTimeout(() => {
        document.addEventListener('mousedown', handleClickOutside);
      }, 0);
      
      return () => {
        clearTimeout(timer);
        document.removeEventListener('mousedown', handleClickOutside);
      };
    }
  }, [activeHotspot]);

  const handleHotspotClick = (hotspotKey: string) => {
    setActiveHotspot(activeHotspot === hotspotKey ? null : hotspotKey);
  };
  
  // Find the active hotspot data (more efficient than mapping all)
  const activeHotspotData = hotspots?.find(h => 
    (h._key || `${h.x}-${h.y}`) === activeHotspot
  );

  return (
    <Section>
      <Container className='flex justify-center'>
        <div ref={containerRef} className='relative inline-block'>
          {graphicUrl && (
            <Image
              src={graphicUrl}
              alt={graphic?.alt || 'Graphic Section'}
              width={1300}
              height={1000}
              className='max-w-full h-auto'
            />
          )}
          
          {/* Render hotspot dots */}
          {hotspots && hotspots.map((hotspot) => {
            const key = hotspot._key || `${hotspot.x}-${hotspot.y}`;
            
            return (
              <div
                key={key}
                className='absolute transform -translate-x-1/2 -translate-y-1/2'
                style={{
                  left: `${hotspot.x}%`,
                  top: `${hotspot.y}%`,
                }}
              >
                {/* Pulsing dot */}
                <button
                  onClick={() => handleHotspotClick(key)}
                  className='relative w-4 h-4 bg-brand-primary rounded-full cursor-pointer transition-transform hover:scale-110'
                  aria-label={hotspot.title || 'Interactive hotspot'}
                >
                  <span className='absolute inset-0 rounded-full bg-brand-primary animate-pulse-ring' />
                  <span className='absolute inset-0 rounded-full bg-brand-primary' />
                </button>
              </div>
            );
          })}
          
          {/* Render active tooltip separately with higher z-index */}
          {activeHotspotData && (
            (() => {
              // Determine if hotspot is near edges for mobile positioning
              const isNearRight = activeHotspotData.x > 70;
              const isNearLeft = activeHotspotData.x < 30;
              
              // Build tooltip classes with mobile-specific positioning
              let tooltipClasses = 'absolute w-64 p-4 bg-neutral-0 rounded-lg shadow-layer mt-6';
              
              if (isNearRight) {
                // On mobile, align tooltip to right edge; on desktop, center it
                tooltipClasses += ' right-0 translate-x-2 sm:right-auto sm:translate-x-0 sm:transform sm:-translate-x-1/2 sm:left-1/2';
              } else if (isNearLeft) {
                // On mobile, align tooltip to left edge; on desktop, center it
                tooltipClasses += ' left-0 -translate-x-2 sm:left-1/2 sm:translate-x-0 sm:transform sm:-translate-x-1/2';
              } else {
                // Center alignment for both mobile and desktop
                tooltipClasses += ' transform -translate-x-1/2 left-1/2';
              }
              
              return (
                <div
                  className='absolute transform -translate-x-1/2 -translate-y-1/2 z-50'
                  style={{
                    left: `${activeHotspotData.x}%`,
                    top: `${activeHotspotData.y}%`,
                  }}
                >
                  <div ref={tooltipRef} className={tooltipClasses}>
                    <div className='relative'>
                      {/* Arrow pointing up - adjust position for edge cases on mobile */}
                      <div className={`absolute -top-2 w-0 h-0 border-l-[8px] border-l-transparent border-r-[8px] border-r-transparent border-b-[8px] border-b-neutral-0 ${
                        isNearRight 
                          ? 'right-4 sm:right-auto sm:left-1/2 sm:transform sm:-translate-x-1/2' 
                          : isNearLeft 
                            ? 'left-4 sm:left-1/2 sm:transform sm:-translate-x-1/2'
                            : 'left-1/2 transform -translate-x-1/2'
                      }`} />
                      
                      {activeHotspotData.title && (
                        <h4 className='font-display text-lg font-medium mb-2 text-brand-tertiary'>
                          {activeHotspotData.title}
                        </h4>
                      )}
                      <p className='text-sm text-neutral-700'>
                        {activeHotspotData.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })()
          )}
        </div>
      </Container>
    </Section>
  );
}
