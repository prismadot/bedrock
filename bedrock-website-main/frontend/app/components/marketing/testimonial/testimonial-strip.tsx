'use client';

import React, { useEffect, useRef, useState } from 'react';
import { m, useReducedMotion } from 'motion/react';
import { TestimonialStripCard } from './testimonial-card';
import type { TestimonialItem } from './types';

type Props = {
  testimonials: TestimonialItem[];
  autoAdvance?: boolean;
  showImages?: boolean;
};

// Slow, ambient cadence for the auto-advancing carousel.
const ADVANCE_INTERVAL = 5500;
// Matches the `gap-6` (1.5rem) between cards.
const GAP = 24;

export function TestimonialStrip({
  testimonials,
  autoAdvance,
  showImages,
}: Props) {
  const total = testimonials.length;
  const [activeIndex, setActiveIndex] = useState(Math.floor(total / 2));
  const [paused, setPaused] = useState(false);
  const prefersReducedMotion = useReducedMotion();

  const containerRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [metrics, setMetrics] = useState({ container: 0, card: 0 });
  const touchStart = useRef<{ x: number; y: number } | null>(null);

  // Measure the *actual* rendered container + card width so the slide distance
  // tracks the responsive card width (cards are capped at 90vw on mobile)
  // rather than a hardcoded desktop pixel step — otherwise each step overshoots
  // on small screens and cards run off-screen.
  useEffect(() => {
    const measure = () => {
      setMetrics({
        container: containerRef.current?.offsetWidth ?? 0,
        card: cardRef.current?.offsetWidth ?? 0,
      });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [total]);

  // Center the active card within the viewport using measured widths.
  const step = metrics.card + GAP;
  const x = metrics.container / 2 - activeIndex * step - metrics.card / 2;

  // Auto-advance one card at a time when enabled in the CMS. Pauses on hover/
  // focus and is disabled entirely for visitors who prefer reduced motion.
  useEffect(() => {
    if (!autoAdvance || paused || prefersReducedMotion || total <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((index) => (index + 1) % total);
    }, ADVANCE_INTERVAL);
    return () => clearInterval(id);
  }, [autoAdvance, paused, prefersReducedMotion, total]);

  // Touch swipe: a horizontal swipe advances/retreats one card (reusing the
  // dot navigation). Mostly-vertical gestures are ignored so page scrolling is
  // unaffected; we never preventDefault, so native scroll still works.
  const handleTouchStart = (e: React.TouchEvent) => {
    const t = e.touches[0];
    touchStart.current = { x: t.clientX, y: t.clientY };
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!touchStart.current) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.current.x;
    const dy = t.clientY - touchStart.current.y;
    touchStart.current = null;
    if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
    setActiveIndex((index) => {
      const next = dx < 0 ? index + 1 : index - 1;
      return Math.min(Math.max(next, 0), total - 1);
    });
  };

  return (
    <div
      className='relative w-full'
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      onBlurCapture={() => setPaused(false)}
    >
      <div
        ref={containerRef}
        className='overflow-hidden'
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        style={{
          maskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to right, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      >
        <m.div
          className='flex gap-6'
          animate={{ x }}
          transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
        >
          {testimonials.map((testimonial, index) => (
            <div
              key={testimonial._key || `${testimonial._id}-${index}`}
              ref={index === 0 ? cardRef : undefined}
              className='flex-shrink-0 w-[614px] max-w-[90vw]'
            >
              <TestimonialStripCard
                testimonial={testimonial}
                showImages={showImages}
              />
            </div>
          ))}
        </m.div>
      </div>

      {total > 1 && (
        <div className='flex justify-center items-center gap-2 mt-8'>
          {testimonials.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={`w-2.5 h-2.5 rounded-full transition-colors duration-200 ${
                index === activeIndex
                  ? 'bg-brand-primary'
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to testimonial ${index + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
