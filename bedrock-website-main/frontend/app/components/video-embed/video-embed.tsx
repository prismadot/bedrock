/**
 * Video Embed Component
 * Displays self-hosted video files with HTML5 video player
 */

'use client';

import { m } from 'motion/react';
import { Text } from "@/app/partials/text/text";
import { TextSizeTypes } from "@/app/partials/text/types";
import { useEntranceAnimation } from '@/app/lib/animations';

interface VideoEmbedProps {
  videoUrl: string;
  title: string;
  filename?: string;
}

export default function VideoEmbed({ videoUrl, title, filename }: VideoEmbedProps) {
  const videoAnimation = useEntranceAnimation('text.fadeIn');
  
  // For self-hosted videos
  if (videoUrl) {
    return (
      <m.div 
        ref={videoAnimation.ref}
        {...videoAnimation.bind}
        className="aspect-video w-full rounded-lg overflow-hidden shadow-lg"
        whileHover={{ 
          scale: 1.02,
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1)",
          transition: { duration: 0.3 }
        }}
      >
        <m.video
          className="w-full h-full"
          controls
          preload="metadata"
          aria-label={title}
          whileHover={{ 
            filter: "brightness(1.1)",
            transition: { duration: 0.2 }
          }}
        >
          <source src={videoUrl} type="video/mp4" />
          <source src={videoUrl} type="video/webm" />
          <source src={videoUrl} type="video/mov" />
          Your browser does not support the video tag.
        </m.video>
      </m.div>
    );
  }

  // Fallback if no video URL
  return (
    <m.div 
      ref={videoAnimation.ref}
      {...videoAnimation.bind}
      className="aspect-video w-full rounded-lg overflow-hidden shadow-lg flex items-center justify-center"
    >
      <m.div 
        className="text-center"
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3, delay: 0.2 }}
      >
        <m.svg 
          className="w-12 h-12 mx-auto mb-2" 
          fill="none" 
          stroke="currentColor" 
          viewBox="0 0 24 24"
          animate={{ 
            rotate: [0, 5, -5, 0],
            transition: { 
              duration: 2, 
              repeat: Infinity, 
              ease: "easeInOut" 
            }
          }}
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </m.svg>
        <Text size={TextSizeTypes.BODY} animationPreset="text.fadeIn">Video not available</Text>
      </m.div>
    </m.div>
  );
}