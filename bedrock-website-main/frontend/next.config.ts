import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  env: {
    // Matches the behavior of `sanity dev` which sets styled-components to use the fastest way of inserting CSS rules in both dev and production. It's default behavior is to disable it in dev mode.
    SC_DISABLE_SPEEDY: "false",
  },
  // OpenTelemetry instrumentation is enabled by default via instrumentation.ts
  images: {
    dangerouslyAllowSVG: true,
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
      },
    ],
  },
  async redirects() {
    return [
      // Fix duplicate path issue: /bedrockdata.ai/* -> /*
      {
        source: "/bedrockdata.ai/:path*",
        destination: "/:path*",
        permanent: true,
      },
      {
        source: "/bedrock-blog/:path*",
        destination: "/blog",
        permanent: true,
      },
      {
        source: "/news-articles/:path*",
        destination: "/news/:path*",
        permanent: true,
      },
      {
        source: "/bedrock-cure-your-data-hangover-blackhat-august-2025-event",
        destination:
          "/events/black-hat-2025/happy-ai-hour-edge-delta-black-hat-2025",
        permanent: true,
      },
      {
        source: "/bedrock-cure-your-data-hangover-blackhat-august-2025-event",
        destination:
          "/events/black-hat-2025/cure-your-data-hangover-black-hat-2025",
        permanent: true,
      },
      {
        source: "/integrations",
        destination: "/platform-integrations",
        permanent: true,
      },
      {
        source: "/data-security-platform",
        destination: "/platform-overview",
        permanent: true,
      },
      {
        source: "/insights/:path*",
        destination: "/resources/:path*",
        permanent: true,
      },
      {
        source: "/insights",
        destination: "/resources",
        permanent: true,
      },
      {
        source: "/solutions/initiatives",
        destination: "/solutions/initiative",
        permanent: true,
      },
      {
        source: "/solutions/initiatives/:path*",
        destination: "/solutions/initiative/:path*",
        permanent: true,
      },
      {
        source: "/solutions/initiative/genai",
        destination: "/solutions/initiative/genai-llm-data-control",
        permanent: true,
      },
      {
        source: "/bedrock-free-for-snowflake",
        destination: "/snowflake",
        permanent: true,
      },
      {
        source: "/2025-enterprise-data-security-confidence-index",
        destination:
          "/resources/2025-enterprise-data-security-confidence-index",
        permanent: true,
      },
      {
        source: "/blog/how-bedrock-security-protects-your-most-important-data",
        destination: "/blog/how-bedrock-data-protects-your-most-important-data",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          {
            key: "Content-Security-Policy",
            value: [
              "default-src 'self'",
              "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://*.hsforms.net https://*.hs-scripts.com https://*.hs-analytics.net https://*.hubspot.com https://*.hsadspixel.net https://*.hs-banner.com https://*.hscollectedforms.net https://*.hsforms.com https://www.youtube.com https://player.vimeo.com https://cdn.sanity.io https://noembed.com/ https://va.vercel-scripts.com https://*.vercel-scripts.com https://vercel.live https://*.vercel.live https://www.googletagmanager.com https://www.google-analytics.com https://*.googletagmanager.com https://tagmanager.google.com https://*.googleadservices.com https://googleads.g.doubleclick.net https://www.google.com https://www.gstatic.com https://*.zi-scripts.com https://*.zoominfo.com https://global.ketchcdn.com https://cdn.ketchjs.com",
              "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
              "font-src 'self' https://fonts.gstatic.com",
              "img-src 'self' data: https: blob:",
              "connect-src 'self' https://*.api.sanity.io https://api.hsforms.com https://forms.hsforms.com https://*.hs-analytics.net https://*.hs-scripts.com https://*.hubspot.com https://*.hubapi.com https://*.hsforms.com https://*.hsforms.net https://*.hsadspixel.net https://*.hs-banner.com https://*.hscollectedforms.net https://forms.hscollectedforms.net https://vitals.vercel-insights.com https://*.vercel-insights.com https://vercel.live https://*.vercel.live https://www.google-analytics.com https://analytics.google.com https://*.google-analytics.com https://*.analytics.google.com https://*.googletagmanager.com https://*.g.doubleclick.net https://stats.g.doubleclick.net https://www.google.com https://*.zi-scripts.com https://*.zoominfo.com https://global.ketchcdn.com https://zzkvzl5tie.execute-api.us-west-2.amazonaws.com",
              "frame-src https://app.hubspot.com https://*.hsforms.com https://*.hsforms.net https://www.youtube.com https://player.vimeo.com https://cdn.sanity.io https://noembed.com/ https://www.google.com https://www.gstatic.com https://demo.bedrock.engineering/",
              "media-src 'self' https://cdn.sanity.io",
              "object-src 'none'",
              "base-uri 'self'",
              "form-action 'self' https://forms.hsforms.com https://api.hsforms.com",
              "frame-ancestors 'self' http://localhost:3000 http://localhost:3333 https://www.sanity.io https://*.sanity.studio https://bedrock-staging.sanity.studio https://bedrock-production.sanity.studio https://bedrockdata.ai",
              "upgrade-insecure-requests",
            ].join("; "),
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff", // cspell:disable-line
          },
          {
            key: "Referrer-Policy",
            value: "strict-origin-when-cross-origin",
          },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
