export enum SocialPlatform {
  FACEBOOK = 'facebook',
  TWITTER = 'twitter',
  LINKEDIN = 'linkedin',
  INSTAGRAM = 'instagram',
  YOUTUBE = 'youtube',
  GITHUB = 'github',
  BLUESKY = 'bluesky',
  EMAIL = 'email',
}

export enum SocialIconSize {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export interface SocialIconProps {
  platform: SocialPlatform;
  size?: SocialIconSize;
  className?: string;
  'aria-hidden'?: boolean;
}

export const SOCIAL_PLATFORM_LABELS: Record<SocialPlatform, string> = {
  [SocialPlatform.FACEBOOK]: 'Facebook',
  [SocialPlatform.TWITTER]: 'Twitter/X',
  [SocialPlatform.LINKEDIN]: 'LinkedIn',
  [SocialPlatform.INSTAGRAM]: 'Instagram',
  [SocialPlatform.YOUTUBE]: 'YouTube',
  [SocialPlatform.GITHUB]: 'GitHub',
  [SocialPlatform.BLUESKY]: 'Bluesky',
  [SocialPlatform.EMAIL]: 'Email',
};