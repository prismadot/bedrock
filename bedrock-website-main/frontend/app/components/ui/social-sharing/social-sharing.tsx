'use client';

import React from 'react';
import { m } from 'motion/react';
import { Text } from '@/app/partials/text';
import { SocialIcon, SocialPlatform } from '@/app/partials/social-icon';
import { useEntranceAnimation } from '@/app/lib/animations';

interface SocialSharingProps {
  url: string;
  title: string;
  description?: string;
  className?: string;
}

interface SharePlatform {
  name: string;
  platform: SocialPlatform;
  getShareUrl: (url: string, title: string, description?: string) => string;
  color: string;
}

const sharePlatforms: SharePlatform[] = [
  {
    name: 'Facebook',
    platform: SocialPlatform.FACEBOOK,
    getShareUrl: (url) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    color: 'hover:text-brand-primary',
  },
  {
    name: 'Twitter',
    platform: SocialPlatform.TWITTER,
    getShareUrl: (url, title) =>
      `https://twitter.com/intent/tweet?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`,
    color: 'hover:text-brand-primary',
  },
  {
    name: 'LinkedIn',
    platform: SocialPlatform.LINKEDIN,
    getShareUrl: (url, title, description) =>
      `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}&title=${encodeURIComponent(title)}&summary=${encodeURIComponent(description || '')}`,
    color: 'hover:text-brand-primary',
  },
  {
    name: 'Email',
    platform: SocialPlatform.EMAIL,
    getShareUrl: (url, title, description) =>
      `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`${description || title}\n\n${url}`)}`,
    color: 'hover:text-brand-primary',
  },
];

export function SocialSharing({ url, title, description, className = '' }: SocialSharingProps) {
  const socialAnimation = useEntranceAnimation('text.fadeIn');
  
  const handleShare = (platform: SharePlatform) => {
    const shareUrl = platform.getShareUrl(url, title, description);

    if (platform.name === 'Email') {
      window.location.href = shareUrl;
    } else {
      window.open(
        shareUrl,
        '_blank',
        'noopener,noreferrer,width=600,height=400'
      );
    }
  };

  return (
    <m.div 
      ref={socialAnimation.ref}
      {...socialAnimation.bind}
      className={`flex items-center space-x-4 ${className}`}
    >
      <Text className="" animationPreset="text.fadeIn">
        Share:
      </Text>
      <div className="flex items-center space-x-3">
        {sharePlatforms.map((sharePlatform, index) => {
          return (
            <m.button
              key={sharePlatform.name}
              onClick={() => handleShare(sharePlatform)}
              className={`p-2 text-neutral-500 transition-colors duration-200 ${sharePlatform.color} hover:bg-neutral-100 rounded-full`}
              title={`Share on ${sharePlatform.name}`}
              aria-label={`Share on ${sharePlatform.name}`}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ 
                duration: 0.2, 
                delay: 0.1 * index,
                ease: [0.25, 0.46, 0.45, 0.94]
              }}
              whileHover={{ 
                scale: 1.2,
                y: -2,
                transition: { duration: 0.2 }
              }}
              whileTap={{ scale: 0.9 }}
            >
              <SocialIcon platform={sharePlatform.platform} />
            </m.button>
          );
        })}
      </div>
    </m.div>
  );
}

export default SocialSharing;