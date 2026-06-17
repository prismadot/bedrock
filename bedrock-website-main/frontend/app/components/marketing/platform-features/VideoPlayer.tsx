'use client';

import React, { useRef, useEffect, useState } from 'react';
import { useInView } from 'motion/react';
import { Video } from './types';

interface VideoPlayerProps {
  video: Video;
  alt?: string;
  className?: string;
}

// Helper function to get video URL from Sanity file asset (following heroMedia pattern)
function getVideoUrl(fileRef: Video): string {
  // If it's already expanded with a URL, use it
  if (fileRef?.asset?.url) {
    return fileRef.asset.url;
  }

  // Otherwise, construct from reference
  if (fileRef?.asset?._ref) {
    const [_file, id, extension] = fileRef.asset._ref.split('-');
    return `https://cdn.sanity.io/files/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${id}.${extension}`;
  }

  return '';
}

export const VideoPlayer: React.FC<VideoPlayerProps> = ({
  video,
  alt = 'Feature video',
  className = '',
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasError, setHasError] = useState(false);

  // Use motion/react's useInView hook for viewport detection
  const isInView = useInView(videoRef, {
    amount: 0.5, // Play when 50% of video is visible
    margin: '0px 0px -10% 0px', // Slight margin for better UX
  });

  const videoUrl = getVideoUrl(video);

  // Handle play/pause based on viewport visibility
  useEffect(() => {
    const videoElement = videoRef.current;
    if (!videoElement) return;

    if (isInView) {
      const playPromise = videoElement.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          // Auto-play failed, likely due to browser policy
          // Ensure video is muted for autoplay to work
          videoElement.muted = true;
          videoElement.play().catch((e) => {
            console.error('Still cannot play video:', e);
            setHasError(true);
          });
        });
      }
    } else {
      videoElement.pause();
    }
  }, [isInView]);

  // Handle video error
  const handleError = (e: any) => {
    console.error('Video failed to load:', videoUrl, e);
    setHasError(true);
  };

  if (!videoUrl) {
    return (
      <div className={`aspect-video bg-gray-100 flex items-center justify-center ${className}`}>
        <span className="text-gray-500 text-sm">No video URL available</span>
      </div>
    );
  }

  if (hasError) {
    return (
      <div className={`aspect-video bg-gray-100 flex items-center justify-center ${className}`}>
        <span className="text-gray-500 text-sm">Video could not be loaded</span>
      </div>
    );
  }

  return (
    <div className={`aspect-video overflow-hidden relative ${className}`}>
      <video
        ref={videoRef}
        src={videoUrl}
        muted
        loop
        playsInline
        preload="auto"
        crossOrigin="anonymous"
        className="w-full h-full object-cover"
        onError={handleError}
        aria-label={alt}
      >
        <track kind="captions" />
        Your browser does not support the video tag.
      </video>

    </div>
  );
};