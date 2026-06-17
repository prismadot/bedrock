import React from 'react';
import { SocialIcon, SocialPlatform, SOCIAL_PLATFORM_LABELS } from '@/app/partials/social-icon';

interface SocialLink {
  platform: string;
  url: string;
  customLabel?: string;
}

interface FooterSocialProps {
  socialLinks: SocialLink[];
}

function getPlatformEnum(platform: string): SocialPlatform | null {
  const platformMap: Record<string, SocialPlatform> = {
    'bluesky': SocialPlatform.BLUESKY,
    'twitter': SocialPlatform.TWITTER,
    'linkedin': SocialPlatform.LINKEDIN,
    'facebook': SocialPlatform.FACEBOOK,
    'instagram': SocialPlatform.INSTAGRAM,
    'youtube': SocialPlatform.YOUTUBE,
    'github': SocialPlatform.GITHUB,
    'email': SocialPlatform.EMAIL,
  };

  return platformMap[platform] || null;
}

function getPlatformLabel(platform: string, customLabel?: string) {
  if (platform === 'other' && customLabel) {
    return customLabel;
  }

  const platformEnum = getPlatformEnum(platform);
  if (platformEnum && SOCIAL_PLATFORM_LABELS[platformEnum]) {
    return SOCIAL_PLATFORM_LABELS[platformEnum];
  }

  return platform;
}

export default function FooterSocial({ socialLinks }: FooterSocialProps) {
  if (!socialLinks || socialLinks.length === 0) return null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 space-y-3">
        {socialLinks.map((social, index) => {
          const platformEnum = getPlatformEnum(social.platform);
          
          return (
            <a
              key={index}
              href={social.url}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-colors duration-200"
              aria-label={getPlatformLabel(social.platform, social.customLabel)}
            >
              <div className="flex items-center space-x-3">
                {platformEnum ? (
                  <SocialIcon platform={platformEnum} />
                ) : (
                  <div className="h-5 w-5" />
                )}
                <span>
                  {getPlatformLabel(social.platform, social.customLabel)}
                </span>
              </div>
            </a>
          );
        })}
      </div>
    </div>
  );
}