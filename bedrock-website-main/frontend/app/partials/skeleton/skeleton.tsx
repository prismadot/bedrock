import React from 'react';

/**
 * Base skeleton component for creating loading states
 */
interface SkeletonProps {
  className?: string;
  children?: React.ReactNode;
}

export function Skeleton({ className = '', children }: SkeletonProps) {
  return (
    <div className={`animate-pulse ${className}`}>
      {children}
    </div>
  );
}

/**
 * Skeleton line component for text placeholders
 */
interface SkeletonLineProps {
  width?: 'full' | '4/5' | '3/4' | '2/3' | '1/2' | '1/3' | '1/4';
  height?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function SkeletonLine({ width = 'full', height = 'md', className = '' }: SkeletonLineProps) {
  const widthClasses = {
    'full': 'w-full',
    '4/5': 'w-4/5',
    '3/4': 'w-3/4',
    '2/3': 'w-2/3',
    '1/2': 'w-1/2',
    '1/3': 'w-1/3',
    '1/4': 'w-1/4',
  };

  const heightClasses = {
    'sm': 'h-3',
    'md': 'h-4',
    'lg': 'h-5',
  };

  return (
    <div className={`bg-neutral-100 rounded ${widthClasses[width]} ${heightClasses[height]} ${className}`} />
  );
}

/**
 * Skeleton card component for content placeholders
 */
interface SkeletonCardProps {
  showBorder?: boolean;
  padding?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function SkeletonCard({ showBorder = true, padding = true, className = '', children }: SkeletonCardProps) {
  return (
    <Skeleton className={className}>
      <div className={`
        ${showBorder ? 'border border-gray-200' : ''}
        ${padding ? 'p-4' : ''}
      `}>
        {children}
      </div>
    </Skeleton>
  );
}

/**
 * Related content skeleton specifically for sidebar
 */
export function RelatedResourcesSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="space-y-4">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index}>
          <div className="flex items-center justify-between mb-2">
            <SkeletonLine width="1/4" height="sm" />
            <SkeletonLine width="1/4" height="md" className="w-8" />
          </div>
          <SkeletonLine width="full" height="md" className="mb-2" />
          <SkeletonLine width="3/4" height="md" className="mb-3" />
          <SkeletonLine width="1/2" height="sm" />
        </SkeletonCard>
      ))}
    </div>
  );
}

/**
 * Article list skeleton for resource listings
 */
export function ArticleListSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }).map((_, index) => (
        <SkeletonCard key={index}>
          {/* Image placeholder */}
          <div className="bg-neutral-100 rounded aspect-video mb-4" />

          {/* Content */}
          <div className="flex items-center justify-between mb-2">
            <SkeletonLine width="1/3" height="sm" />
            <SkeletonLine width="1/4" height="sm" />
          </div>
          <SkeletonLine width="full" height="lg" className="mb-2" />
          <SkeletonLine width="4/5" height="lg" className="mb-3" />
          <SkeletonLine width="full" height="sm" className="mb-2" />
          <SkeletonLine width="2/3" height="sm" />
        </SkeletonCard>
      ))}
    </div>
  );
}

/**
 * Hero section skeleton
 */
export function HeroSkeleton() {
  return (
    <Skeleton>
      <div className="relative min-h-[50vh] lg:min-h-[60vh] bg-neutral-100">
        <div className="absolute inset-0 flex items-center">
          <div className="container mx-auto px-4">
            <div className="max-w-2xl space-y-6">
              <SkeletonLine width="1/4" height="sm" />
              <SkeletonLine width="full" height="lg" className="h-12" />
              <SkeletonLine width="4/5" height="lg" className="h-12" />
              <SkeletonLine width="full" height="md" className="mt-4" />
              <SkeletonLine width="3/4" height="md" />
              <div className="mt-8">
                <div className="bg-neutral-500 rounded-lg w-32 h-12" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </Skeleton>
  );
}

/**
 * Table skeleton for data tables
 */
export function TableSkeleton({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <Skeleton>
      <div className="border border-gray-200 rounded-lg overflow-hidden">
        {/* Header */}
        <div className="bg-gray-50 p-4 border-b">
          <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
            {Array.from({ length: columns }).map((_, index) => (
              <SkeletonLine key={index} width="3/4" height="sm" />
            ))}
          </div>
        </div>

        {/* Rows */}
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <div key={rowIndex} className="p-4 border-b last:border-b-0">
            <div className="grid gap-4" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <SkeletonLine key={colIndex} width="full" height="md" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </Skeleton>
  );
}