import { defineQuery } from 'next-sanity';

const linkReference = /* groq */ `
  "page": page->slug.current,
  "resource": resource->slug.current,
  "solution": solution->slug.current,
  "solutionCategory": coalesce(solutionCategory->slug.current, solution->category->slug.current),
  parameters,
  email
`;

export const settingsQuery = defineQuery(`*[_type == "settings"][0]{
  _id,
  _type,
  title,
  description,
  ogImage,
  header,
  footer,
  animationSettings,
  universalCallout {
    enabled,
    heading,
    buttonText,
    buttonLink {
      text,
      linkType,
      href,
      openInNewTab,
      ${linkReference}
    }
  },
  fallbackCoverImage {
    asset->{
      _id,
      url
    },
    alt
  },
  newsletterForm->{
    _id,
    title,
    slug,
    fields[]{
      name,
      label,
      placeholder,
      fieldType,
      required,
      requiredMessage,
      rows,
      options[]{
        label,
        value
      },
      defaultValue
    },
    enableConsent,
    consentField{
      content,
      required,
      hubspotFieldName
    },
    enableCaptcha,
    hubspotFormId,
    webhookUrl
  },
  googleAdsId,
  googleAnalyticsId,
  hubspotHubId,
  enableGoogleAds,
  enableGoogleAnalytics,
  enableHubspot
}`);

const resourceFields = /* groq */ `
  _id,
  _type,
  "status": select(_originalId in path("drafts.**") => "draft", "published"),
  "title": coalesce(title, "Untitled"),
  "slug": slug.current,
  excerpt,
  coverImage {
    asset->{
      _id,
      url
    },
    alt,
    hotspot,
    crop
  },
  heroImage {
    asset->{
      _id,
      url
    },
    alt,
    hotspot,
    crop
  },
  publishedAt,
  "author": author->{firstName, lastName, title, picture},
  isGated,
  gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},

  // Article-specific fields
  articleType,
  content,

  // Collateral-specific fields
  collateralType,
  downloadFile {
    asset->{
      _id,
      url,
      originalFilename
    }
  },

  // Case Study-specific fields
  customer,
  challenge,
  solution,
  results,
  metrics,
  testimonial,

  // Whitepaper-specific fields
  pageCount,
  readingTime,

  // Ebook-specific fields
  chapterOutline,

  // Webinar-specific fields (deprecated - use conditional fields instead)
  webinarType,
  scheduledAt,
  videoFile {
    asset->{
      _id,
      url,
      originalFilename
    }
  },
  "presenters": presenters[]->{
    firstName,
    lastName,
    title,
    company,
    bio,
    picture {
      asset->{
        _id,
        url
      },
      alt
    }
  },
  registrationUrl,

  // Event-specific fields (unified schema)
  eventStructure,
  eventType,
  multiEventCategory,
  enableSubEventPages,
  eventDate,
  endDate,
  location,
  registrationUrl,
  capacity,
  "speakers": speakers[]->{firstName, lastName, picture},
  agenda,
  sponsors,

  // Sub-events for multi events (nested objects, not references)
  subEvents[]{
    title,
    slug,
    excerpt,
    eventType,
    eventDate,
    endDate,
    location,
    registrationUrl,
    isGated,
    gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
    "speakers": speakers[]->{firstName, lastName, picture},
    agenda,
    coverImage {
      asset->{
        _id,
        url
      },
      alt
    }
  },

  // Common fields
  tags,
  metadata {
    title,
    description,
    ogImage {
      asset->{
        _id,
        url
      },
      alt
    },
    ogTitle,
    ogDescription,
    noIndex
  },
`;

const linkFields = /* groq */ `
  link {
      ...,
      ${linkReference}
      }
`;

export const headerQuery = defineQuery(`
  *[_type == "settings"][0].header {
    logo {
      logoType,
      alt,
      imageAsset {
        asset,
        alt
      },
      lottieAsset {
        asset
      },
      lottieLoop
    },
    navigation[] {
      title,
      hasTitleLink,
      titleLink {
        text,
        linkType,
        href,
        openInNewTab,
        ${linkReference}
      },
      hasDropdown,
      link {
        text,
        linkType,
        href,
        openInNewTab,
        ${linkReference}
      },
      columns,
      dropdownSections[] {
        title,
        hasTitleLink,
        titleLink {
          text,
          linkType,
          href,
          openInNewTab,
          ${linkReference}
        },
        links[] {
          text,
          linkType,
          href,
          openInNewTab,
          ${linkReference}
        }
      }
    },
    ctaButtons[] {
      buttonText,
      buttonLink {
        text,
        linkType,
        href,
        openInNewTab,
        ${linkReference}
      },
      color,
      variant,
      priority
    },
    search {
      enabled,
      placeholder
    },
    banner {
      enabled,
      text,
      link {
        text,
        linkType,
        href,
        openInNewTab,
        ${linkReference}
      },
      style,
      dismissible
    }
  }
`);

export const footerQuery = defineQuery(`
  *[_type == "settings"][0].footer {
    logo {
      asset,
      alt
    },
    navigation[] {
      title,
      subcategories[] {
        title,
        links[] {
          text,
          linkType,
          href,
          openInNewTab,
          ${linkReference}
        }
      }
    },
    social[] {
      platform,
      url,
      customLabel
    },
    awards {
      enabled,
      title,
      logos[] {
        name,
        link,
        image {
          asset->{
            _id,
            url
          },
          alt
        }
      }
    },
    legal[] {
      text,
      linkType,
      href,
      openInNewTab,
      ${linkReference}
    },
    form-> {
      _id,
      title,
      slug,
      fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
      consentField{ content, required, hubspotFieldName },
      hubspotFormId,
      webhookUrl
    },
    copyright
  }
`);

export const getPageQuery = defineQuery(`
  *[_type == 'page' && slug.current == $slug][0]{
    _id,
    _type,
    name,
    slug,
    breadcrumbTitle,
    metadata {
      title,
      description,
      ogImage {
        asset->{
          _id,
          url
        },
        alt
      },
      ogTitle,
      ogDescription,
      noIndex
    },
    "pageBuilder": pageBuilder[]{
      ...,
      _type == "callToAction" => {
        ${linkFields},
      },
      _type == "heroBanner" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
      },
      _type == "heroPanels" => {
        ...,
        backgroundImage{
          asset->{_ref, url},
          alt
        },
        mobileBackgroundImage{
          asset->{_ref, url},
          alt
        },
        brandGlyph{
          asset->{_ref, url},
          alt
        },
        panels[]{
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "featureBreakdown" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          ...,
          asset->{_ref, url}
        },
        mobileImage{
          ...,
          asset->{_ref, url}
        }
      },
      _type == "mediaShowcase" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          asset->{url},
          alt
        },
        mobileImage{
          asset->{url},
          alt
        },
        video{
          asset->{url}
        },
        lottieAsset{
          asset->{"_ref": _id, url}
        }
      },
      _type == "heroMedia" => {
        ...,
        eyebrow,
        textLink {
          ...,
          ${linkReference}
        },
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        footerLinks[]{
          ...,
          ${linkReference}
        },
        mobileImage{
          asset->{url},
          alt
        },
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
      _type == "platformFeatures" => {
        ...,
        sections[] {
          ...,
          platformFeatureCta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          },
          features[] {
            ...,
            cta {
              ...,
              link {
                ...,
                ${linkReference}
              }
            }
          }
        }
      },
      _type == "calloutSection" => {
        ...,
        eyebrow,
        subheading,
        backgroundColor,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "tableCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "percentageCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "resourceCards" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "solutionsGrid" => {
        ...,
        solutions[] {
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "dataJourney" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "scrollLock" => {
        ...,
        sections[]{
          ...,
          image{
            asset->{url},
            alt
          },
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "benefitsSection" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "infoSection" => {
        content[]{
          ...,
          markDefs[]{
            ...,
            ${linkReference}
          }
        }
      },
      _type == "formComponent" => {
        ...,
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
      _type == "testimonial" => {
        ...,
        testimonials[]{
          _key,
          ...@->{
            _id,
            quote,
            label,
            authorName,
            authorTitle,
            authorCompany,
            authorImage{
              asset->{
                url
              },
              alt
            }
          }
        }
      },
      _type == "personCards" => {
        ...,
        people[]->{
          _id,
          firstName,
          lastName,
          title,
          picture{
            asset->{
              _id,
              url
            },
            alt
          }
        }
      },
      _type == "comparisonTable" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        footnote[]{
          ...,
          markDefs[]{
            ...,
            _type == "link" => {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "iconGrid" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "resourceCards" => {
        ...,
        selectedResources[]->{
          _id,
          _type,
          title,
          "slug": slug.current,
          excerpt,
          publishedAt,
          author->{
            _id,
            firstName,
            lastName,
            picture{
              asset->{
                _id,
                url
              },
              alt
            }
          },
          isGated,
          coverImage{
            asset->{
              _id,
              url,
              metadata {
                dimensions {
                  width,
                  height
                }
              }
            },
            alt,
            hotspot,
            crop
          },
          // Type-specific fields
          articleType,
          collateralType,
          webinarType,
          eventType,
          eventStructure,
          multiEventCategory,
          subEvents[]{
            title,
            "slug": slug.current
          }
        }
      }
    }
  }
`);

// Sub-event queries
export const subEventQuery = defineQuery(`
  *[_type == "event" && slug.current == $slug][0] {
    _id,
    title,
    slug,
    breadcrumbTitle,
    enableSubEventPages,
    "subEvents": subEvents[slug.current == $subSlug] {
      _id,
      title,
      "slug": slug.current,
      excerpt,
      eventType,
      eventDate,
      endDate,
      location,
      registrationUrl,
      isGated,
      gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
      content,
      "speakers": speakers[]->{
        firstName, 
        lastName, 
        title,
        company,
        bio,
        picture {
          asset->{
            _id,
            url
          },
          alt
        }
      },
      agenda,
      capacity,
      coverImage {
        asset->{
          _id,
          url
        },
        alt
      },
      metadata {
        title,
        description,
        ogImage {
          asset->{
            _id,
            url
          },
          alt
        },
        ogTitle,
        ogDescription,
        noIndex
      },
    }
  }
`);

export const subEventSlugs = defineQuery(`
  *[_type == "event" && defined(slug.current) && eventStructure == "multi"] {
    "slug": slug.current,
    subEvents[defined(slug.current)] {
      "subSlug": slug.current
    }
  }
`);

export const sitemapData = defineQuery(`
  *[_type == "page" || _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event", "glossaryItem"] && defined(slug.current)] | order(_type asc) {
    "slug": slug.current,
    _type,
    _updatedAt,
    articleType
  }
`);

export const allContentQuery = defineQuery(`
  *[_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && defined(slug.current)] | order(publishedAt desc, _updatedAt desc) {
    ${resourceFields}
  }
`);

export const moreContentQuery = defineQuery(`
  *[_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && _id != $skip && defined(slug.current)] | order(publishedAt desc, _updatedAt desc) [0...$limit] {
    ${resourceFields}
  }
`);

// Type-specific queries for dedicated pages
export const allBlogPostsQuery = defineQuery(`
  *[_type == "article" && articleType == "blog" && defined(slug.current)] | order(publishedAt desc) {
    ${resourceFields}
  }
`);

export const allNewsQuery = defineQuery(`
  *[_type == "article" && articleType == "news" && defined(slug.current)] | order(publishedAt desc) {
    ${resourceFields}
  }
`);

export const allWebinarsQuery = defineQuery(`
  *[_type == "webinar" && defined(slug.current)] | order(scheduledAt desc, publishedAt desc) {
    ${resourceFields}
  }
`);

export const allEventsQuery = defineQuery(`
  *[_type == "event" && defined(slug.current)] | order(eventDate desc, publishedAt desc) {
    ${resourceFields}
  }
`);

export const allCaseStudiesQuery = defineQuery(`
  *[_type == "caseStudy" && defined(slug.current)] | order(publishedAt desc) {
    ${resourceFields}
  }
`);

export const resourceQuery = defineQuery(`
  *[_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && slug.current == $slug] [0] {
    content[]{
      ...,
      markDefs[]{
        ...,
        ${linkReference}
      }
    },
    _id,
    _type,
    "status": select(_originalId in path("drafts.**") => "draft", "published"),
    "title": coalesce(title, "Untitled"),
    "slug": slug.current,
    breadcrumbTitle,
    excerpt,
    coverImage {
      asset->{
        _id,
        url
      },
      alt,
      hotspot,
      crop
    },
    publishedAt,
    "author": author->{firstName, lastName, title, picture},
    isGated,
    gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
    tags,
    metadata {
      title,
      description,
      ogTitle,
      ogDescription,
      ogImage {
        asset->{
          _id,
          url
        },
        alt
      },
      noIndex
    },

    // Article fields
    _type == "article" => {
      articleType,
      content
    },

    // Collateral fields
    _type == "collateral" => {
      collateralType,
      downloadFile {
        asset->{
          _id,
          url,
          originalFilename
        }
      }
    },

    // Case Study fields
    _type == "caseStudy" => {
      customer,
      challenge,
      solution,
      results,
      metrics,
      testimonial
    },

    // Whitepaper fields
    _type == "whitepaper" => {
      pageCount,
      readingTime,
      downloadFile {
        asset->{
          _id,
          url,
          originalFilename
        }
      }
    },

    // Ebook fields
    _type == "ebook" => {
      pageCount,
      chapterOutline,
      downloadFile {
        asset->{
          _id,
          url,
          originalFilename
        }
      }
    },

    // Webinar fields
    _type == "webinar" => {
      webinarType,
      scheduledAt,
      videoFile {
        asset->{
          _id,
          url,
          originalFilename
        }
      },
      registrationUrl,
      "presenters": presenters[]->{
        firstName,
        lastName,
        title,
        company,
        bio,
        picture {
          asset->{
            _id,
            url
          },
          alt
        }
      }
    },

    // Event fields (unified schema)
    _type == "event" => {
      eventStructure,
      eventType,
      multiEventCategory,
      enableSubEventPages,
      eventDate,
      endDate,
      location,
      registrationUrl,
      capacity,
      agenda,
      sponsors,
      "speakers": speakers[]->{
        firstName,
        lastName,
        title,
        company,
        bio,
        picture {
          asset->{
            _id,
            url
          },
          alt
        }
      },
      // Sub-events for multi events (nested objects)
      subEvents[]{
        title,
        slug,
        excerpt,
        eventType,
        eventDate,
        endDate,
        location,
        registrationUrl,
        isGated,
        gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
        "speakers": speakers[]->{
          firstName,
          lastName,
          title,
          company,
          bio,
          picture {
            asset->{
              _id,
              url
            },
            alt
          }
        },
        agenda,
        coverImage {
          asset->{
            _id,
            url
          },
          alt
        }
      }
    }
  }
`);

export const resourcePagesSlugs = defineQuery(`
  *[_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && defined(slug.current)]
  {"slug": slug.current}
`);

// Type-specific slug queries for static generation
export const blogPostSlugs = defineQuery(`
  *[_type == "article" && articleType == "blog" && defined(slug.current)]
  {"slug": slug.current}
`);

export const newsSlugs = defineQuery(`
  *[_type == "article" && articleType == "news" && defined(slug.current)]
  {"slug": slug.current}
`);

export const webinarSlugs = defineQuery(`
  *[_type == "webinar" && defined(slug.current)]
  {"slug": slug.current}
`);

export const eventSlugs = defineQuery(`
  *[_type == "event" && defined(slug.current)]
  {"slug": slug.current}
`);

export const caseStudySlugs = defineQuery(`
  *[_type == "caseStudy" && defined(slug.current)]
  {"slug": slug.current}
`);

export const resourcesPageComponentsQuery = `
  *[_type == 'page' && slug.current == 'resources'][0]{
  resourcesPageComponents[]{
    ...,
  }
}
`;


export const pagesSlugs = defineQuery(`
  *[_type == "page" && defined(slug.current)]
  {"slug": slug.current}
`);

// Solution Category queries
export const allSolutionCategoriesQuery = defineQuery(`
  *[_type == "solutionCategory"] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description,
    excerpt,
    "solutionCount": count(*[_type == "solution" && references(^._id)])
  }
`);

export const solutionCategoryPageComponentsQuery = `
  *[_type == "solutionCategory" && slug.current == $slug][0]{
    solutionCategoryPageComponents[]{
      ...,
    }
  }
`;

export const getSolutionCategoryQuery = defineQuery(`
  *[_type == "solutionCategory" && slug.current == $slug][0] {
    _id,
    title,
    "slug": slug.current,
    subHeading,
    description,
    excerpt,
    backgroundImage,
    demoLink,
    calloutHeading,
    calloutButtonText,
    calloutButtonLink,
    "pageBuilder": pageBuilder[]{
      ...,
      _type == "callToAction" => {
        ${linkFields},
      },
      _type == "heroBanner" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
      },
      _type == "heroPanels" => {
        ...,
        backgroundImage{
          asset->{_ref, url},
          alt
        },
        mobileBackgroundImage{
          asset->{_ref, url},
          alt
        },
        brandGlyph{
          asset->{_ref, url},
          alt
        },
        panels[]{
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "featureBreakdown" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          ...,
          asset->{_ref, url}
        },
        mobileImage{
          ...,
          asset->{_ref, url}
        }
      },
      _type == "mediaShowcase" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          asset->{url},
          alt
        },
        mobileImage{
          asset->{url},
          alt
        },
        video{
          asset->{url}
        },
        lottieAsset{
          asset->{"_ref": _id, url}
        }
      },
      _type == "heroMedia" => {
        ...,
        eyebrow,
        textLink {
          ...,
          ${linkReference}
        },
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        footerLinks[]{
          ...,
          ${linkReference}
        },
        mobileImage{
          asset->{url},
          alt
        },
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
      _type == "platformFeatures" => {
        ...,
        sections[] {
          ...,
          platformFeatureCta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          },
          features[] {
            ...,
            cta {
              ...,
              link {
                ...,
                ${linkReference}
              }
            }
          }
        }
      },
      _type == "calloutSection" => {
        ...,
        eyebrow,
        subheading,
        backgroundColor,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "tableCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "percentageCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "resourceCards" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "solutionsGrid" => {
        ...,
        solutions[] {
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "dataJourney" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "scrollLock" => {
        ...,
        sections[]{
          ...,
          image{
            asset->{url},
            alt
          },
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "benefitsSection" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "infoSection" => {
        content[]{
          ...,
          markDefs[]{
            ...,
            ${linkReference}
          }
        }
      },
      _type == "formComponent" => {
        ...,
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
    },
  }
`);

export const solutionCategorySlugs = defineQuery(`
  *[_type == "solutionCategory" && defined(slug.current)]
  {"slug": slug.current}
`);

// Solution queries
export const getSolutionsByCategoryQuery = defineQuery(`
  *[_type == "solution" && category->slug.current == $categorySlug] | order(title asc) {
    _id,
    title,
    "slug": slug.current,
    description,
    cardIcon,
    "category": category->{
      _id,
      title,
      "slug": slug.current
    }
  }
`);

export const getSolutionQuery = defineQuery(`
  *[_type == "solution" && slug.current == $slug && category->slug.current == $categorySlug][0] {
    _id,
    title,
    "slug": slug.current,
    description,
    excerpt,
    "category": category->{
      _id,
      title,
      "slug": slug.current
    },
    "pageBuilder": pageBuilder[]{
      ...,
      _type == "callToAction" => {
        ${linkFields},
      },
      _type == "heroBanner" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
      },
      _type == "heroPanels" => {
        ...,
        backgroundImage{
          asset->{_ref, url},
          alt
        },
        mobileBackgroundImage{
          asset->{_ref, url},
          alt
        },
        brandGlyph{
          asset->{_ref, url},
          alt
        },
        panels[]{
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "featureBreakdown" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          ...,
          asset->{_ref, url}
        },
        mobileImage{
          ...,
          asset->{_ref, url}
        }
      },
      _type == "mediaShowcase" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        image{
          asset->{url},
          alt
        },
        mobileImage{
          asset->{url},
          alt
        },
        video{
          asset->{url}
        },
        lottieAsset{
          asset->{"_ref": _id, url}
        }
      },
      _type == "heroMedia" => {
        ...,
        eyebrow,
        textLink {
          ...,
          ${linkReference}
        },
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        footerLinks[]{
          ...,
          ${linkReference}
        },
        mobileImage{
          asset->{url},
          alt
        },
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
      _type == "platformFeatures" => {
        ...,
        sections[] {
          ...,
          platformFeatureCta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          },
          features[] {
            ...,
            cta {
              ...,
              link {
                ...,
                ${linkReference}
              }
            }
          }
        }
      },
      _type == "calloutSection" => {
        ...,
        eyebrow,
        subheading,
        backgroundColor,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        },
        secondaryCta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "tableCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "personCards" => {
        ...,
        people[]->{
          _id,
          firstName,
          lastName,
          title,
          picture{
            asset->{
              _id,
              url
            },
            alt
          }
        }
      },
      _type == "percentageCta" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "resourceCards" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "solutionsGrid" => {
        ...,
        solutions[] {
          ...,
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "dataJourney" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "scrollLock" => {
        ...,
        sections[]{
          ...,
          image{
            asset->{url},
            alt
          },
          cta {
            ...,
            link {
              ...,
              ${linkReference}
            }
          }
        }
      },
      _type == "benefitsSection" => {
        ...,
        cta {
          ...,
          link {
            ...,
            ${linkReference}
          }
        }
      },
      _type == "infoSection" => {
        content[]{
          ...,
          markDefs[]{
            ...,
            ${linkReference}
          }
        }
      },
      _type == "formComponent" => {
        ...,
        formReference->{
          _id,
          title,
          slug,
          fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue },
          footer[]{
            ...,
            markDefs[]{
              ...,
              _type == "link" => {
                ...,
                ${linkReference}
              }
            }
          },
          enableConsent,
          consentField{ content, required, hubspotFieldName },
          enableCaptcha,
          hubspotFormId,
          webhookUrl
        }
      },
      _type == "testimonial" => {
        ...,
        testimonials[]{
          _key,
          ...@->{
            _id,
            quote,
            label,
            authorName,
            authorTitle,
            authorCompany,
            authorImage{
              asset->{
                url
              },
              alt
            }
          }
        }
      },
      _type == "resourceCards" => {
        ...,
        selectedResources[]->{
          _id,
          _type,
          title,
          "slug": slug.current,
          excerpt,
          publishedAt,
          author->{
            _id,
            firstName,
            lastName,
            picture{
              asset->{
                _id,
                url
              },
              alt
            }
          },
          isGated,
          coverImage{
            asset->{
              _id,
              url,
              metadata {
                dimensions {
                  width,
                  height
                }
              }
            },
            alt,
            hotspot,
            crop
          },
          // Type-specific fields
          articleType,
          collateralType,
          webinarType,
          eventType,
          eventStructure,
          multiEventCategory,
          subEvents[]{
            title,
            "slug": slug.current
          }
        }
      }
    },
    metadata {
      title,
      description,
      ogImage {
        asset->{
          _id,
          url
        },
        alt
      },
      ogTitle,
      ogDescription,
      noIndex
    },
  }
`);

export const allSolutionSlugs = defineQuery(`
  *[_type == "solution" && defined(slug.current)] {
    "slug": slug.current,
    "categorySlug": category->slug.current
  }
`);

// New content type queries
const contentFields = /* groq */ `
  _id,
  _type,
  "status": select(_originalId in path("drafts.**") => "draft", "published"),
  "title": coalesce(title, "Untitled"),
  "slug": slug.current,
  excerpt,
  coverImage {
    asset->{
      _id,
      url
    },
    alt,
    hotspot,
    crop
  },
  heroImage {
    asset->{
      _id,
      url
    },
    alt,
    hotspot,
    crop
  },
  "publishedAt": coalesce(publishedAt, _updatedAt),
  isGated,
  gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
  tags,
  metadata {
    title,
    description,
    ogImage {
      asset->{
        _id,
        url
      },
      alt
    },
    ogTitle,
    ogDescription,
    noIndex
  },
`;

// Article specific fields
const articleFields = /* groq */ `
  ${contentFields}
  articleType,
  "author": author->{firstName, lastName, title, picture},
  content,
`;

// Collateral specific fields
const collateralFields = /* groq */ `
  ${contentFields}
  collateralType,
  content,
  downloadFile {
    asset->{
      _id,
      url
    }
  },
`;

// Case Study specific fields
const caseStudyFields = /* groq */ `
  ${contentFields}
  challenge,
  solution,
  results,
  customerName,
  customerIndustry,
  customerSize,
  customerLogo {
    asset->{
      _id,
      url
    },
    alt
  },
  keyMetrics,
  testimonial,
`;

// Whitepaper specific fields
const whitepaperFields = /* groq */ `
  ${contentFields}
  content,
  "author": author->{firstName, lastName, title, picture},
  downloadFile {
    asset->{
      _id,
      url
    }
  },
  pageCount,
  readingTime,
`;

// Ebook specific fields
const ebookFields = /* groq */ `
  ${contentFields}
  content,
  "author": author->{firstName, lastName, title, picture},
  downloadFile {
    asset->{
      _id,
      url
    }
  },
  pageCount,
  readingTime,
  chapters,
`;

// Webinar specific fields
const webinarFields = /* groq */ `
  ${contentFields}
  content,
  webinarType,
  scheduledAt,
  videoFile {
    asset->{
      _id,
      url,
      originalFilename
    }
  },
  registrationUrl,
  "presenters": presenters[]->{
    firstName,
    lastName,
    title,
    company,
    bio,
    picture {
      asset->{
        _id,
        url
      },
      alt
    }
  },
`;

// Event specific fields (unified schema)
const eventFields = /* groq */ `
  ${contentFields}
  content,
  eventStructure,
  eventType,
  multiEventCategory,
  enableSubEventPages,
  "eventDate": eventDate,
  endDate,
  location,
  registrationUrl,
  capacity,
  "speakers": speakers[]->{firstName, lastName, picture},
  sponsors,
  agenda,
  // Sub-events for multi events
  subEvents[]{
    title,
    slug,
    excerpt,
    eventType,
    eventDate,
    endDate,
    location,
    registrationUrl,
    isGated,
    gatedForm->{_id, title, slug, fields[]{ name, label, placeholder, fieldType, required, requiredMessage, rows, options[]{ label, value }, defaultValue }, enableConsent, consentField{ content, required, hubspotFieldName }, enableCaptcha, hubspotFormId, webhookUrl},
    content,
    "speakers": speakers[]->{firstName, lastName, picture},
    agenda,
    coverImage {
      asset->{
        _id,
        url
      },
      alt
    }
  },
`;

// Query for specific content types
export const contentByTypeQuery = defineQuery(`
  *[
    _type == $contentType &&
    defined(slug.current)
  ] | order(publishedAt desc, _updatedAt desc) {
    _type == "article" => { ${articleFields} },
    _type == "collateral" => { ${collateralFields} },
    _type == "caseStudy" => { ${caseStudyFields} },
    _type == "whitepaper" => { ${whitepaperFields} },
    _type == "ebook" => { ${ebookFields} },
    _type == "webinar" => { ${webinarFields} },
    _type == "event" => { ${eventFields} },
  }
`);

// =============================================================================
// GLOSSARY QUERIES
// =============================================================================

// Glossary fields for querying glossary items
const glossaryFields = /* groq */ `
  _id,
  _type,
  term,
  "slug": slug.current,
  definition,
  metadata,
`;

// Get all glossary items
export const allGlossaryItemsQuery = defineQuery(`
  *[_type == "glossaryItem" && defined(slug.current)] | order(term asc) {
    ${glossaryFields}
  }
`);

// Get glossary items by letter
export const glossaryItemsByLetterQuery = defineQuery(`
  *[_type == "glossaryItem" && defined(slug.current) && term match $letter + "*"] | order(term asc) {
    ${glossaryFields}
  }
`);


// Get single glossary item
export const glossaryItemQuery = defineQuery(`
  *[_type == "glossaryItem" && slug.current == $slug][0] {
    ${glossaryFields}
  }
`);

// Get glossary item slugs for static generation
export const glossaryItemSlugs = defineQuery(`
  *[_type == "glossaryItem" && defined(slug.current)]
  {"slug": slug.current}
`);

