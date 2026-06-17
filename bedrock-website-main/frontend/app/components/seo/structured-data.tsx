import Script from 'next/script';

interface Person {
  name?: string;
  firstName?: string;
  lastName?: string;
}


interface StructuredDataProps {
  article: any; // Accept any resource type from Sanity
  baseUrl?: string;
}

export function StructuredData({ article, baseUrl = 'https://example.com' }: StructuredDataProps) {
  const getSchemaType = (type: string) => {
    const typeMap: Record<string, string> = {
      article: 'Article',
      collateral: 'Report',
      caseStudy: 'Report',
      whitepaper: 'Report',
      ebook: 'Book',
      webinar: 'VideoObject',
      event: 'Event',
    };
    return typeMap[type] || 'Article';
  };

  const generateAuthor = (author?: Person) => {
    if (!author) return undefined;

    const name = author.firstName && author.lastName
      ? `${author.firstName} ${author.lastName}`
      : author.name;

    return name ? {
      '@type': 'Person',
      name: name,
    } : undefined;
  };

  const generateOrganization = () => ({
    '@type': 'Organization',
    name: 'Bedrock Data', // Replace with actual company name
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/logo.png` // Replace with actual logo URL
    }
  });

  const generateArticleSchema = () => {
    const url = `${baseUrl}/resources/${article.slug}`;
    const imageUrl = article.coverImage?.asset?.url;

    const schema: any = {
      '@context': 'https://schema.org',
      '@type': getSchemaType(article._type),
      headline: article.title,
      description: article.excerpt,
      url: url,
      datePublished: article.date,
      dateModified: article.date,
      author: generateAuthor(article.author),
      publisher: generateOrganization(),
      mainEntityOfPage: {
        '@type': 'WebPage',
        '@id': url,
      },
    };

    // Add image if available
    if (imageUrl) {
      schema.image = {
        '@type': 'ImageObject',
        url: imageUrl,
        alt: article.coverImage?.alt || article.title,
      };
    }

    // Add specific properties based on content type
    if (article._type === 'caseStudy') {
      schema['@type'] = 'Report';
      schema.reportType = 'Case Study';
    } else if (article._type === 'whitepaper') {
      schema['@type'] = 'Report';
      schema.reportType = 'Whitepaper';
    } else if (article._type === 'ebook') {
      schema['@type'] = 'Book';
      schema.bookFormat = 'EBook';
    } else if (article._type === 'webinar') {
      schema['@type'] = 'VideoObject';
      schema.uploadDate = article.date;
    }

    return schema;
  };

  const generateBreadcrumbSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      {
        '@type': 'ListItem',
        position: 1,
        name: 'Home',
        item: baseUrl,
      },
      {
        '@type': 'ListItem',
        position: 2,
        name: 'Resources',
        item: `${baseUrl}/resources`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: article.title,
        item: `${baseUrl}/resources/${article.slug}`,
      },
    ],
  });

  const articleSchema = generateArticleSchema();
  const breadcrumbSchema = generateBreadcrumbSchema();

  return (
    <>
      <Script
        id="article-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(articleSchema),
        }}
      />
      <Script
        id="breadcrumb-structured-data"
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbSchema),
        }}
      />
    </>
  );
}

// Organization schema for the main site
export function OrganizationStructuredData({ baseUrl = 'https://example.com' }: { baseUrl?: string }) {
  const organizationSchema = {
    '@context': 'https://schema.org',
    '@type': 'Organization',
    name: 'Bedrock Data', // Replace with actual company name
    url: baseUrl,
    logo: {
      '@type': 'ImageObject',
      url: `${baseUrl}/logo.png`, // Replace with actual logo URL
    },
    description: 'Your company description', // Replace with actual description
    foundingDate: '2020', // Replace with actual founding date
    industry: 'Cybersecurity', // Adjust as needed
    sameAs: [
      'https://twitter.com/yourcompany', // Replace with actual social links
      'https://linkedin.com/company/yourcompany',
      'https://github.com/yourcompany',
    ],
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+1-555-555-5555', // Replace with actual phone
      contactType: 'Customer Service',
      availableLanguage: 'English',
    },
  };

  return (
    <Script
      id="organization-structured-data"
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(organizationSchema),
      }}
    />
  );
}