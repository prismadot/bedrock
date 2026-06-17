import './globals.css';

import { SpeedInsights } from '@vercel/speed-insights/next';
import { Analytics } from '@vercel/analytics/next';
import { GoogleAnalytics } from '@next/third-parties/google';
import { Inter } from 'next/font/google';
import { draftMode } from 'next/headers';
import { VisualEditing } from 'next-sanity';
import { Toaster } from 'sonner';
import Script from 'next/script';

import { DraftModeToast } from '@/app/components/admin/draft-mode-toast';
import { Footer } from '@/app/components/layout/footer';
import { Header } from '@/app/components/layout/header';
import { PersonalizationErrorBoundary } from '@/app/components/error-boundary';
import { PersonalizedPopups } from '@/app/components/personalization/personalized-popups';
import { OrganizationStructuredData } from '@/app/components/seo';
import { ConsoleBranding } from '@/app/components/ui/console-branding';
import { ReCaptchaProvider } from '@/app/components/providers/recaptcha-provider';
import { dataset } from '@/sanity/lib/api';
import { sanityFetch, SanityLive } from '@/sanity/lib/live';
import { settingsQuery } from '@/sanity/lib/queries';

import { handleError } from './client-utils';
import { isDevelopment, isPreview, isProduction } from './lib/env-utils';
import { AnimationProvider, getAnimationSettingsFromSanity } from '@/app/lib/animations';


const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isEnabled: isDraftMode } = await draftMode();

  // Fetch settings for analytics configuration
  const { data: settings } = await sanityFetch({
    query: settingsQuery,
    stega: false,
  });

  // Get animation settings from Sanity
  const animationSettings = getAnimationSettingsFromSanity(settings);

  return (
    <html
      data-env={process.env.VERCEL_ENV}
      data-dataset={dataset}
      data-is-development={isDevelopment()}
      data-is-production={isProduction()}
      data-is-preview={isPreview()}
      lang='en' className={`${inter.variable} scroll-pt-32`}>
      <head>
        {/* Preload critical fonts */}
        <link
          rel="preload"
          href="/fonts/Parafina-Medium.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        /> 
        <link
          rel="preload"
          href="/fonts/FoundersGrotesk-Regular.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />

        {/* Organization Structured Data */}
        <OrganizationStructuredData />
        {!isDraftMode && (
          <Script
            id="semaphore-script"
            dangerouslySetInnerHTML={{
              __html: `
                !function(){window.semaphore=window.semaphore||[],window.ketch=function(){window.semaphore.push(arguments)};var e=document.createElement("script");e.type="text/javascript",e.src="https://global.ketchcdn.com/web/v3/config/bedrock_data/website_smart_tag/boot.js",e.defer=e.async=!0,document.getElementsByTagName("head")[0].appendChild(e)}();
              `,
            }}
          />
        )}
      </head>
      <body>
        {/* Google Ads Conversion Tracking - only in production and when enabled */}
        {!isDraftMode && settings?.enableGoogleAds && settings?.googleAdsId && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${settings.googleAdsId}`}
              strategy="lazyOnload"
            />
            <Script id="google-ads-init" strategy="lazyOnload">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${settings.googleAdsId}');
              `}
            </Script>
          </>
        )}

        {/* Google Analytics - only in production and when enabled */}
        {!isDraftMode && settings?.enableGoogleAnalytics && settings?.googleAnalyticsId && (
          <GoogleAnalytics gaId={settings.googleAnalyticsId} />
        )}

        {/* HubSpot Tracking Script - only in production and when enabled */}
        {!isDraftMode && settings?.enableHubspot && settings?.hubspotHubId && (
          <Script
            id="hs-script-loader"
            src={`https://js.hs-scripts.com/${settings.hubspotHubId}.js`}
            strategy="lazyOnload"
          />
        )}

        {/* ZoomInfo Tracking Script - only in production */}
        {!isDraftMode && (
          <Script
            id="zoominfo-tracking"
            strategy="lazyOnload"
            dangerouslySetInnerHTML={{
              __html: `
                window.ZIProjectKey = 'ebdcacb1d61760195843';
                var zi = document.createElement('script');
                zi.type = 'text/javascript';
                zi.async = true;
                zi.src = 'https://js.zi-scripts.com/zi-tag.js';
                if (document.readyState === 'complete') {
                  document.body.appendChild(zi);
                } else {
                  window.addEventListener('load', function(){
                    document.body.appendChild(zi);
                  });
                }
              `,
            }}
          />
        )}

        <ReCaptchaProvider>
          <AnimationProvider settings={animationSettings}>
            <section className='min-h-screen'>
              {/* Console branding for developer recruitment */}
              <ConsoleBranding />
              {/* The <Toaster> component is responsible for rendering toast notifications used in /app/client-utils.ts and /app/components/DraftModeToast.tsx */}
              <Toaster />
              <PersonalizationErrorBoundary>
                <PersonalizedPopups />
              </PersonalizationErrorBoundary>
              {isDraftMode && (
                <>
                  <DraftModeToast />
                  {/*  Enable Visual Editing, only to be rendered when Draft Mode is enabled */}
                  <VisualEditing />
                </>
              )}
              {/* The <SanityLive> component is responsible for making all sanityFetch calls in your application live, so should always be rendered. */}
              <SanityLive onError={handleError} />
              <Header />
              <main className='pt-32'>{children}</main>
              <Footer />
            </section>
          </AnimationProvider>
        </ReCaptchaProvider>
        <SpeedInsights />
        <Analytics />
      </body>
    </html>
  );
}
