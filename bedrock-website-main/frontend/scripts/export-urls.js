#!/usr/bin/env node

/**
 * URL Export Script
 *
 * Exports all available pages with full URL paths from the Next.js application.
 * Fetches dynamic content from Sanity CMS and combines with static routes.
 *
 * Outputs:
 * - urls.txt - Simple text list of URLs
 * - urls.json - Structured JSON with metadata
 * - sitemap.xml - SEO-compliant XML sitemap
 *
 * Usage: npm run export-urls
 */

const { createClient } = require("next-sanity");
const fs = require("fs");
const path = require("path");

// Load environment variables from .env.local
require("dotenv").config({ path: path.join(__dirname, "../.env.local") });

// Configuration
const OUTPUT_DIR = path.join(__dirname, "../../output");
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL || "https://bedrockdata.a";

// Sanity configuration
const SANITY_CONFIG = {
  projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
  dataset: process.env.NEXT_PUBLIC_SANITY_DATASET || "production",
  apiVersion: process.env.NEXT_PUBLIC_SANITY_API_VERSION || "2024-10-28",
  useCdn: true,
  perspective: "published",
  token: process.env.SANITY_API_READ_TOKEN,
};

// Initialize Sanity client
const client = createClient(SANITY_CONFIG);

// Static routes configuration
const STATIC_ROUTES = [
  {
    path: "/",
    priority: "1.0",
    changefreq: "weekly",
    title: "Homepage",
  },
  {
    path: "/blog",
    priority: "0.8",
    changefreq: "daily",
    title: "Blog",
  },
  {
    path: "/case-studies",
    priority: "0.8",
    changefreq: "weekly",
    title: "Case Studies",
  },
  {
    path: "/events",
    priority: "0.7",
    changefreq: "weekly",
    title: "Events",
  },
  {
    path: "/news",
    priority: "0.7",
    changefreq: "daily",
    title: "News",
  },
  {
    path: "/resources",
    priority: "0.8",
    changefreq: "weekly",
    title: "Resources",
  },
  {
    path: "/webinars",
    priority: "0.7",
    changefreq: "weekly",
    title: "Webinars",
  },
];

// GROQ queries for dynamic content
const QUERIES = {
  pages: `*[_type == "page" && defined(slug.current)] {
    "slug": slug.current,
    "title": name,
    "lastModified": _updatedAt
  }`,

  blogPosts: `*[_type == "article" && articleType == "blog" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt
  }`,

  news: `*[_type == "article" && articleType == "news" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt
  }`,

  caseStudies: `*[_type == "caseStudy" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt
  }`,

  events: `*[_type == "event" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt,
    "eventStructure": eventStructure,
    "subEvents": subEvents[defined(slug.current)] {
      "slug": slug.current,
      "title": title
    }
  }`,

  webinars: `*[_type == "webinar" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt
  }`,

  resources: `*[_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt,
    "_type": _type
  }`,

  solutions: `*[_type == "solution" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "categorySlug": category->slug.current,
    "lastModified": _updatedAt
  }`,

  solutionCategories: `*[_type == "solutionCategory" && defined(slug.current)] {
    "slug": slug.current,
    "title": title,
    "lastModified": _updatedAt
  }`,
};

/**
 * Fetch all dynamic content from Sanity
 */
async function fetchDynamicContent() {
  console.log("Fetching dynamic content from Sanity...");

  try {
    const results = await Promise.all([
      client.fetch(QUERIES.pages),
      client.fetch(QUERIES.blogPosts),
      client.fetch(QUERIES.news),
      client.fetch(QUERIES.caseStudies),
      client.fetch(QUERIES.events),
      client.fetch(QUERIES.webinars),
      client.fetch(QUERIES.resources),
      client.fetch(QUERIES.solutions),
      client.fetch(QUERIES.solutionCategories),
    ]);

    const [
      pages,
      blogPosts,
      news,
      caseStudies,
      events,
      webinars,
      resources,
      solutions,
      solutionCategories,
    ] = results;

    return {
      pages,
      blogPosts,
      news,
      caseStudies,
      events,
      webinars,
      resources,
      solutions,
      solutionCategories,
    };
  } catch (error) {
    console.error("Error fetching dynamic content:", error);
    throw error;
  }
}

/**
 * Build URL object with metadata
 */
function buildUrl(
  path,
  title,
  lastModified = null,
  priority = "0.5",
  changefreq = "monthly"
) {
  return {
    url: `${BASE_URL}${path}`,
    path,
    title,
    lastModified: lastModified || new Date().toISOString(),
    priority,
    changefreq,
  };
}

/**
 * Generate all URLs from static and dynamic content
 */
async function generateUrls() {
  const urls = [];

  // Add static routes
  STATIC_ROUTES.forEach((route) => {
    urls.push(
      buildUrl(route.path, route.title, null, route.priority, route.changefreq)
    );
  });

  // Fetch dynamic content
  const dynamicContent = await fetchDynamicContent();

  // Add dynamic pages
  dynamicContent.pages.forEach((page) => {
    urls.push(
      buildUrl(`/${page.slug}`, page.title, page.lastModified, "0.6", "monthly")
    );
  });

  // Add blog posts
  dynamicContent.blogPosts.forEach((post) => {
    urls.push(
      buildUrl(
        `/blog/${post.slug}`,
        post.title,
        post.lastModified,
        "0.7",
        "monthly"
      )
    );
  });

  // Add news articles
  dynamicContent.news.forEach((article) => {
    urls.push(
      buildUrl(
        `/news/${article.slug}`,
        article.title,
        article.lastModified,
        "0.6",
        "monthly"
      )
    );
  });

  // Add case studies
  dynamicContent.caseStudies.forEach((study) => {
    urls.push(
      buildUrl(
        `/case-studies/${study.slug}`,
        study.title,
        study.lastModified,
        "0.7",
        "monthly"
      )
    );
  });

  // Add events (including sub-events)
  dynamicContent.events.forEach((event) => {
    urls.push(
      buildUrl(
        `/events/${event.slug}`,
        event.title,
        event.lastModified,
        "0.6",
        "weekly"
      )
    );

    // Add sub-events for multi-structure events
    if (event.eventStructure === "multi" && event.subEvents) {
      event.subEvents.forEach((subEvent) => {
        urls.push(
          buildUrl(
            `/events/${event.slug}/${subEvent.slug}`,
            subEvent.title,
            event.lastModified,
            "0.5",
            "weekly"
          )
        );
      });
    }
  });

  // Add webinars
  dynamicContent.webinars.forEach((webinar) => {
    urls.push(
      buildUrl(
        `/webinars/${webinar.slug}`,
        webinar.title,
        webinar.lastModified,
        "0.6",
        "monthly"
      )
    );
  });

  // Add resources (filter out duplicates already added above)
  const addedSlugs = new Set();
  dynamicContent.resources.forEach((resource) => {
    const resourceSlug = `/resources/${resource.slug}`;
    if (!addedSlugs.has(resourceSlug)) {
      urls.push(
        buildUrl(
          resourceSlug,
          resource.title,
          resource.lastModified,
          "0.6",
          "monthly"
        )
      );
      addedSlugs.add(resourceSlug);
    }
  });

  // Add solution categories
  dynamicContent.solutionCategories.forEach((category) => {
    urls.push(
      buildUrl(
        `/solutions/${category.slug}`,
        category.title,
        category.lastModified,
        "0.7",
        "monthly"
      )
    );
  });

  // Add individual solutions
  dynamicContent.solutions.forEach((solution) => {
    if (solution.categorySlug) {
      urls.push(
        buildUrl(
          `/solutions/${solution.categorySlug}/${solution.slug}`,
          solution.title,
          solution.lastModified,
          "0.6",
          "monthly"
        )
      );
    }
  });

  return urls.sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * Export URLs to text file
 */
function exportToText(urls) {
  const content = urls.map((url) => url.url).join("\n");
  const filePath = path.join(OUTPUT_DIR, "urls.txt");
  fs.writeFileSync(filePath, content);
  console.log(`✅ Exported ${urls.length} URLs to ${filePath}`);
}

/**
 * Export URLs to JSON file
 */
function exportToJson(urls) {
  const content = JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      baseUrl: BASE_URL,
      totalUrls: urls.length,
      urls: urls,
    },
    null,
    2
  );

  const filePath = path.join(OUTPUT_DIR, "urls.json");
  fs.writeFileSync(filePath, content);
  console.log(`✅ Exported ${urls.length} URLs with metadata to ${filePath}`);
}

/**
 * Export URLs to XML sitemap
 */
function exportToXml(urls) {
  const xmlUrls = urls
    .map(
      (url) => `
  <url>
    <loc>${url.url}</loc>
    <lastmod>${url.lastModified.split("T")[0]}</lastmod>
    <changefreq>${url.changefreq}</changefreq>
    <priority>${url.priority}</priority>
  </url>`
    )
    .join("");

  const content = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${xmlUrls}
</urlset>`;

  const filePath = path.join(OUTPUT_DIR, "sitemap.xml");
  fs.writeFileSync(filePath, content);
  console.log(`✅ Exported ${urls.length} URLs to XML sitemap at ${filePath}`);
}

/**
 * Main execution function
 */
async function main() {
  try {
    console.log("🚀 Starting URL export process...");
    console.log(`Base URL: ${BASE_URL}`);

    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
      fs.mkdirSync(OUTPUT_DIR, { recursive: true });
    }

    // Generate all URLs
    const urls = await generateUrls();

    console.log(`\n📊 Generated ${urls.length} total URLs:`);
    console.log(`   - Static routes: ${STATIC_ROUTES.length}`);
    console.log(`   - Dynamic pages: ${urls.length - STATIC_ROUTES.length}`);

    // Export to all formats
    exportToText(urls);
    exportToJson(urls);
    exportToXml(urls);

    console.log("\n✨ URL export completed successfully!");
    console.log(`\nFiles generated in: ${OUTPUT_DIR}`);
    console.log("   - urls.txt (simple list)");
    console.log("   - urls.json (with metadata)");
    console.log("   - sitemap.xml (SEO sitemap)");
  } catch (error) {
    console.error("❌ Error during URL export:", error);
    process.exit(1);
  }
}

// Run the script
if (require.main === module) {
  main();
}

module.exports = { generateUrls, buildUrl };
