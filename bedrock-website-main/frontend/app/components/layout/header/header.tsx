import Link from "next/link";
import { Image } from "@/app/partials/image";
import { headerQuery, settingsQuery } from "@/sanity/lib/queries";
import { sanityFetch } from "@/sanity/lib/live";
import { HeaderNav } from "./header-nav";
import { HeaderCTA } from "./header-cta";
import { HeaderBanner } from "./header-banner";
import { Text, TextSizeTypes, TextTagTypes } from "@/app/partials/text";
import { AIAssistant } from "@/app/components/ai/ai-assistant";
import { ScrollBehaviorWrapper } from "@/app/components/layout/scroll-behavior-wrapper";
import { QueryLink } from "@/app/components/marketing/callout-section/types";
import { HeaderWrapper } from "./header-wrapper";
import { LottiePlayer } from "@/app/components/lottie-player";
import { fetchLottieData } from "@/app/utils/server/fetch-lottie-data";

interface LinkData {
  text: string;
  linkType: string;
  href?: string;
  openInNewTab?: boolean;
  page?: string;
  post?: string;
}

interface DropdownSection {
  title: string;
  links: LinkData[];
}

interface NavigationItem {
  title: string;
  hasDropdown: boolean;
  link?: LinkData;
  columns?: number;
  dropdownSections?: DropdownSection[];
}

// CTA interface now imported from utils


interface BannerData {
  enabled: boolean;
  text: string;
  link?: LinkData;
  style: 'info' | 'warning' | 'success';
  dismissible: boolean;
}

interface HeaderCTA {
  buttonText: string;
  buttonLink: QueryLink | null;
  color: 'primary' | 'accent' | 'light';
  variant: 'solid' | 'outline' | 'transparent';
  priority: number;
}

interface HeaderData {
  logo?: {
    logoType?: 'image' | 'lottie';
    imageAsset?: {
      asset: any;
      alt: string;
    };
    lottieAsset?: {
      asset: any;
    };
    lottieLoop?: boolean;
    alt: string;
  };
  navigation?: NavigationItem[];
  ctaButtons?: HeaderCTA[];
  banner?: BannerData;
}

export async function Header() {
  const [{ data: settings }, { data: headerData }] = await Promise.all([
    sanityFetch({
      query: settingsQuery,
    }),
    sanityFetch({
      query: headerQuery,
    })
  ]);

  const header = (headerData || {}) as HeaderData;

  // Fetch Lottie data if logo type is lottie
  let lottieData = null;

  if (header.logo?.logoType === 'lottie' && header.logo?.lottieAsset?.asset?._ref) {
    lottieData = await fetchLottieData(header.logo.lottieAsset.asset._ref);
  }

  return (
    <HeaderWrapper>
      {/* Header Banner */}
      {header.banner && (
        <HeaderBanner banner={header.banner} />
      )}

      {/* Main Header */}
      <div className="backdrop-blur-lg bg-brand-tertiary/95">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 lg:relative">
            {/* Logo */}
            <div className="flex-shrink-0">
              <Link href="/" className="flex items-center">
                {header.logo ? (
                  header.logo.logoType === 'lottie' && lottieData ? (
                    <div className="h-13 w-auto -ml-1">
                      <LottiePlayer
                        animationData={lottieData}
                        className="h-full w-full"
                        loop={header.logo.lottieLoop === true}
                      />
                    </div>
                  ) : header.logo.logoType === 'image' && header.logo.imageAsset?.asset ? (
                    <Image
                      src={header.logo.imageAsset.asset}
                      alt={header.logo.alt || 'Bedrock Logo'}
                      width={32}
                      height={32}
                      className="h-8 w-auto"
                    />
                  ) : (
                    <Text as={TextTagTypes.SPAN} size={TextSizeTypes.LARGE_BODY} className="">
                      {header.logo.alt || settings?.title || "Bedrock"}
                    </Text>
                  )
                ) : (
                  <Text as={TextTagTypes.SPAN} size={TextSizeTypes.LARGE_BODY} className="">
                    {settings?.title || "Bedrock"}
                  </Text>
                )}
              </Link>
            </div>

            {/* Navigation */}
            {header.navigation && header.navigation.length > 0 && (
              <HeaderNav
                navigation={header.navigation}
                ctaButtons={header.ctaButtons}
                className="flex-1 lg:mx-8 lg:absolute lg:left-1/2 lg:transform lg:-translate-x-1/2"
              />
            )}

            {/* Right side: CTAs */}
            <div className="flex items-center space-x-4">
              {/* CTA Buttons */}
              <div className="hidden lg:flex items-center space-x-3">
                {header.ctaButtons
                  ?.sort((a, b) => a.priority - b.priority)
                  .map((cta, index) => (
                    <HeaderCTA
                      key={index}
                      enabled={true}
                      buttonText={cta.buttonText}
                      buttonLink={cta.buttonLink}
                      color={cta.color}
                      variant={cta.variant}
                    />
                  ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* AI Assistant with Scroll Behavior */}
      <ScrollBehaviorWrapper
        enableKeyboardToggle={true}
        keyboardShortcut="k"
        ariaLabel="AI Assistant Search"
        role="search"
        hideThreshold={0.15}
      >
        <AIAssistant placeholder="What can I help you with?" />
      </ScrollBehaviorWrapper>
    </HeaderWrapper>
  );
}