# Resource Types System Documentation

## Overview

This document provides a comprehensive guide to the resource types system in the Bedrock platform, detailing the seven distinct content types, their schemas, user flows, and technical implementation.

## Table of Contents

1. [Resource Types Overview](#resource-types-overview)
2. [Schema Definitions](#schema-definitions)
3. [Frontend Routing Architecture](#frontend-routing-architecture)
4. [User Flow Diagrams](#user-flow-diagrams)
5. [Gated Content System](#gated-content-system)
6. [Component Architecture](#component-architecture)
7. [Technical Implementation](#technical-implementation)

## Resource Types Overview

The platform supports seven distinct resource types, each with specific use cases and user flows:

| Resource Type | Primary Use Case | Default Gating | Key Features |
|---------------|------------------|----------------|--------------|
| **Article** | Blog posts, news content | Optional | Rich text content, author attribution |
| **Collateral** | Marketing materials | Optional | File downloads, multiple subtypes |
| **Case Study** | Customer success stories | Optional | Structured challenge/solution/results |
| **Whitepaper** | Technical documents | Default enabled | PDF downloads, metadata |
| **Ebook** | Educational content | Default enabled | Multi-chapter structure |
| **Webinar** | Video content | Optional | Live/on-demand, presenter info |
| **Event** | Conferences, workshops | Optional | Complex multi-event support |

## Schema Definitions

### Article Schema
```typescript
interface Article {
  _type: 'article'
  title: string
  slug: Slug
  articleType: 'blog' | 'news'
  excerpt?: string
  content: PortableText
  coverImage?: ImageAsset
  author?: Reference<Person>
  publishedAt: string
  tags?: string[]
  isGated?: boolean
  gatedForm?: Reference<Form>
}
```

**Subtypes:**
- `blog`: Standard blog posts
- `news`: News articles and announcements

### Collateral Schema
```typescript
interface Collateral {
  _type: 'collateral'
  title: string
  slug: Slug
  collateralType: 'datasheet' | 'infographic' | 'one-pager'
  excerpt?: string
  downloadFile: FileAsset
  coverImage?: ImageAsset
  publishedAt: string
  tags?: string[]
  isGated?: boolean
  gatedForm?: Reference<Form>
}
```

**Subtypes:**
- `datasheet`: Product information sheets
- `infographic`: Visual data presentations
- `one-pager`: Condensed marketing materials

**Supported File Types:** PDF, DOC, DOCX, PPT, PPTX, XLS, XLSX, PNG, JPG, JPEG

### Case Study Schema
```typescript
interface CaseStudy {
  _type: 'caseStudy'
  title: string
  slug: Slug
  excerpt?: string
  coverImage?: ImageAsset
  customerName: string
  customerIndustry?: string
  customerSize?: string
  customerLogo?: ImageAsset
  challenge: PortableText
  solution: PortableText
  results: PortableText
  keyMetrics?: Array<{
    metric: string
    value: string
    description?: string
  }>
  testimonial?: {
    quote: string
    author: string
    title?: string
    company?: string
  }
  publishedAt: string
  tags?: string[]
  isGated?: boolean
  gatedForm?: Reference<Form>
}
```

### Whitepaper Schema
```typescript
interface Whitepaper {
  _type: 'whitepaper'
  title: string
  slug: Slug
  excerpt?: string
  downloadFile: FileAsset
  coverImage?: ImageAsset
  pageCount?: number
  readingTime?: number
  author?: Reference<Person>
  publishedAt: string
  tags?: string[]
  isGated: boolean // Default: true
  gatedForm?: Reference<Form>
}
```

### Ebook Schema
```typescript
interface Ebook {
  _type: 'ebook'
  title: string
  slug: Slug
  excerpt?: string
  downloadFile: FileAsset
  coverImage?: ImageAsset
  chapters?: Array<{
    title: string
    description?: string
    pageNumber?: number
  }>
  pageCount?: number
  readingTime?: number
  author?: Reference<Person>
  publishedAt: string
  tags?: string[]
  isGated: boolean // Default: true
  gatedForm?: Reference<Form>
}
```

### Webinar Schema
```typescript
interface Webinar {
  _type: 'webinar'
  title: string
  slug: Slug
  webinarType: 'upcoming' | 'on-demand'
  excerpt?: string
  coverImage?: ImageAsset
  videoFile?: FileAsset
  externalVideoUrl?: string
  scheduledAt?: string
  presenters?: Reference<Person>[]
  registrationUrl?: string
  publishedAt: string
  tags?: string[]
  isGated?: boolean
  gatedForm?: Reference<Form>
}
```

**Subtypes:**
- `upcoming`: Future webinars with registration
- `on-demand`: Recorded webinars available for viewing

### Event Schema
```typescript
interface Event {
  _type: 'event'
  title: string
  slug: Slug
  eventType: 'single' | 'multi-event'
  excerpt?: string
  coverImage?: ImageAsset
  
  // Single Event Fields
  scheduledAt?: string
  endDate?: string
  location?: EventLocation
  speakers?: Reference<Person>[]
  agenda?: Array<{
    time: string
    title: string
    description?: string
    speaker?: Reference<Person>
  }>
  registrationUrl?: string
  
  // Multi-Event Fields
  subEvents?: Array<{
    title: string
    slug: Slug
    excerpt?: string
    scheduledAt: string
    endDate?: string
    location?: EventLocation
    speakers?: Reference<Person>[]
    isGated?: boolean
    gatedForm?: Reference<Form>
    registrationUrl?: string
  }>
  
  // Shared Fields
  sponsors?: Array<{
    name: string
    logo: ImageAsset
    tier: 'platinum' | 'gold' | 'silver' | 'bronze'
    website?: string
  }>
  
  publishedAt: string
  tags?: string[]
  isGated?: boolean
  gatedForm?: Reference<Form>
}
```

**Event Types:**
- `single`: Traditional standalone events
- `multi-event`: Conferences with multiple sessions/talks

**Location Support:**
```typescript
interface EventLocation {
  type: 'in-person' | 'virtual' | 'hybrid'
  venueName?: string
  address?: string
  city?: string
  state?: string
  country?: string
  virtualPlatform?: string
  virtualUrl?: string
}
```

## Frontend Routing Architecture

### Current URL Structure
```
/resources/[slug]           # Main resource pages
/resources/[slug]/[subSlug] # Sub-event pages (events only)
```

### Potential Future URL Categories
Based on the note that "URLs might be subject to change so every type might have their own URL categories," the system could evolve to:

```
/articles/[slug]        # Article-specific URLs
/collateral/[slug]      # Marketing materials
/case-studies/[slug]    # Customer stories
/whitepapers/[slug]     # Technical documents
/ebooks/[slug]          # Educational content
/webinars/[slug]        # Video content
/events/[slug]          # Events and conferences
/events/[slug]/[subSlug] # Sub-events
```

### Route Handlers

**Main Resource Routes:**
- `app/resources/page.tsx` - Resource listing with filtering
- `app/resources/[slug]/page.tsx` - Individual resource display
- `app/resources/[slug]/[subSlug]/page.tsx` - Sub-event specific display

**Static Generation:**
```typescript
// Generate static paths for all resources
export async function generateStaticParams() {
  const resources = await sanityClient.fetch(resourcePagesSlugs)
  
  return resources.map((resource) => ({
    slug: resource.slug.current,
  }))
}

// Generate static paths for sub-events
export async function generateStaticParams() {
  const events = await sanityClient.fetch(eventSubPagesSlugs)
  
  return events.flatMap((event) =>
    event.subEvents?.map((subEvent) => ({
      slug: event.slug.current,
      subSlug: subEvent.slug.current,
    })) || []
  )
}
```

## User Flow Diagrams

### Main Resource Discovery Flow

```mermaid
graph TD
    A[User visits /resources] --> B[Resource Listing Page]
    B --> C{Filter by Type?}
    C -->|Yes| D[Apply Resource Type Filter]
    C -->|No| E[Browse All Resources]
    D --> F[Filtered Resource List]
    E --> F
    F --> G[Click on Resource]
    G --> H{Resource Type?}
    
    H -->|Article| I[Article Detail Page]
    H -->|Collateral| J[Collateral Download Page]
    H -->|Case Study| K[Case Study Detail Page]
    H -->|Whitepaper| L[Whitepaper Download Page]
    H -->|Ebook| M[Ebook Download Page]
    H -->|Webinar| N[Webinar Video Page]
    H -->|Event| O{Event Type?}
    
    O -->|Single Event| P[Event Detail Page]
    O -->|Multi-Event| Q[Event with Sub-Events Grid]
    Q --> R[Click Sub-Event]
    R --> S[Sub-Event Detail Page]
```

### Gated Content Flow

```mermaid
graph TD
    A[User clicks gated resource] --> B{User has access?}
    B -->|Yes| C[Show full content]
    B -->|No| D[Show content preview]
    D --> E[Display lead capture form]
    E --> F[User fills form]
    F --> G{Form submission successful?}
    G -->|Yes| H[Grant access to content]
    G -->|No| I[Show error message]
    I --> E
    H --> J[Store access in session]
    J --> K[Redirect to full content]
    K --> L[User downloads/views content]
```

### Multi-Event System Flow

```mermaid
graph TD
    A[User visits event page] --> B{Event Type?}
    B -->|Single Event| C[Display event details]
    B -->|Multi-Event| D[Display parent event info]
    D --> E[Show sub-events grid]
    E --> F[User clicks sub-event]
    F --> G{Sub-event gated?}
    G -->|Yes| H[Show gated content flow]
    G -->|No| I[Show sub-event details]
    H --> J[Form submission]
    J --> K[Access granted]
    K --> I
    I --> L[Display registration/access info]
```

### Resource Type Specific Flows

#### Article Flow
```mermaid
graph TD
    A[Article page] --> B[Display title & metadata]
    B --> C[Show author info]
    C --> D[Render rich text content]
    D --> E[Show related articles]
    E --> F[Display CTA sections]
```

#### Collateral Flow
```mermaid
graph TD
    A[Collateral page] --> B{Is gated?}
    B -->|Yes| C[Show gated form]
    B -->|No| D[Display download button]
    C --> E[Form submission]
    E --> F[Access granted]
    F --> D
    D --> G[File download starts]
    G --> H[Track download event]
```

#### Webinar Flow
```mermaid
graph TD
    A[Webinar page] --> B{Webinar Type?}
    B -->|Upcoming| C[Show registration info]
    B -->|On-Demand| D{Is gated?}
    C --> E[Display event details]
    E --> F[Show registration CTA]
    D -->|Yes| G[Show gated form]
    D -->|No| H[Show video player]
    G --> I[Form submission]
    I --> J[Access granted]
    J --> H
    H --> K[Display presenter info]
```

## Gated Content System

### Implementation Overview

The gated content system provides lead capture functionality for high-value resources:

**Default Gating Strategy:**
- **Whitepapers**: Always gated (high-value technical content)
- **Ebooks**: Always gated (comprehensive educational materials)
- **Other Types**: Optional gating (configurable per resource)

### Form Integration

**HubSpot Integration:**
```typescript
interface GatedForm {
  _type: 'form'
  title: string
  hubspotFormId: string
  description?: string
  successMessage?: string
  fields: FormField[]
}
```

**Form Submission Flow:**
1. User encounters gated content
2. Lead capture form displays
3. Form submits to HubSpot API
4. Success triggers content access
5. User session stores access token
6. Full content becomes available

### Access Control

**Session Management:**
```typescript
// Store access in browser session
const grantAccess = (resourceId: string) => {
  const accessKey = `resource_access_${resourceId}`
  sessionStorage.setItem(accessKey, 'true')
}

// Check access status
const hasAccess = (resourceId: string) => {
  const accessKey = `resource_access_${resourceId}`
  return sessionStorage.getItem(accessKey) === 'true'
}
```

## Component Architecture

### Resource Display Components

**Main Resource Renderer:**
```typescript
// app/resources/[slug]/page.tsx
const ResourcePage = ({ resource }) => {
  switch (resource._type) {
    case 'article':
      return <ArticleContent resource={resource} />
    case 'collateral':
      return <CollateralContent resource={resource} />
    case 'caseStudy':
      return <CaseStudyContent resource={resource} />
    case 'whitepaper':
      return <WhitepaperContent resource={resource} />
    case 'ebook':
      return <EbookContent resource={resource} />
    case 'webinar':
      return <WebinarContent resource={resource} />
    case 'event':
      return <EventContent resource={resource} />
    default:
      return <GenericResourceContent resource={resource} />
  }
}
```

**Type-Specific Components:**

1. **ArticleContent** - Rich text rendering with author info
2. **CollateralContent** - File download with preview
3. **CaseStudyContent** - Structured challenge/solution/results layout
4. **WhitepaperContent** - PDF download with metadata
5. **EbookContent** - Chapter outline with download
6. **WebinarContent** - Video player with presenter details
7. **EventContent** - Event details with sub-event grid for multi-events

### Filtering and Navigation

**Resource Type Filter:**
```typescript
const ResourceTypeFilter = ({ 
  currentFilter, 
  onFilterChange, 
  resourceCounts 
}) => {
  const resourceTypes = [
    { key: 'all', label: 'All Resources' },
    { key: 'article', label: 'Articles' },
    { key: 'collateral', label: 'Collateral' },
    { key: 'caseStudy', label: 'Case Studies' },
    { key: 'whitepaper', label: 'Whitepapers' },
    { key: 'ebook', label: 'Ebooks' },
    { key: 'webinar', label: 'Webinars' },
    { key: 'event', label: 'Events' }
  ]
  
  return (
    <div className="filter-buttons">
      {resourceTypes.map(type => (
        <button 
          key={type.key}
          onClick={() => onFilterChange(type.key)}
          className={currentFilter === type.key ? 'active' : ''}
        >
          {type.label} ({resourceCounts[type.key] || 0})
        </button>
      ))}
    </div>
  )
}
```

### Sub-Event Components

**SubEventCard:**
```typescript
const SubEventCard = ({ subEvent, parentSlug }) => (
  <div className="sub-event-card">
    <h3>{subEvent.title}</h3>
    <p>{subEvent.excerpt}</p>
    <div className="event-meta">
      <time>{formatDate(subEvent.scheduledAt)}</time>
      {subEvent.location && (
        <span>{subEvent.location.venueName}</span>
      )}
    </div>
    {subEvent.speakers && (
      <div className="speakers">
        {subEvent.speakers.map(speaker => (
          <span key={speaker._id}>{speaker.name}</span>
        ))}
      </div>
    )}
    <Link href={`/resources/${parentSlug}/${subEvent.slug.current}`}>
      View Details
    </Link>
  </div>
)
```

## Technical Implementation

### Data Fetching

**Unified Resource Query:**
```groq
*[_type in ['article', 'collateral', 'caseStudy', 'whitepaper', 'ebook', 'webinar', 'event']] {
  _id,
  _type,
  title,
  slug,
  excerpt,
  coverImage,
  publishedAt,
  tags,
  isGated,
  gatedForm->,
  
  // Type-specific fields
  _type == 'article' => {
    articleType,
    content,
    author->
  },
  _type == 'collateral' => {
    collateralType,
    downloadFile
  },
  _type == 'caseStudy' => {
    customerName,
    customerLogo,
    keyMetrics,
    testimonial
  },
  _type == 'whitepaper' => {
    downloadFile,
    pageCount,
    readingTime,
    author->
  },
  _type == 'ebook' => {
    downloadFile,
    chapters,
    pageCount,
    readingTime,
    author->
  },
  _type == 'webinar' => {
    webinarType,
    videoFile,
    externalVideoUrl,
    scheduledAt,
    presenters[]->
  },
  _type == 'event' => {
    eventType,
    scheduledAt,
    endDate,
    location,
    speakers[]-> {
      name,
      title,
      bio,
      avatar
    },
    subEvents[] {
      title,
      slug,
      excerpt,
      scheduledAt,
      location,
      speakers[]-> {
        name,
        title
      },
      isGated,
      gatedForm->
    },
    sponsors
  }
}
```

### Type Safety

**Generated Types:**
```typescript
// Auto-generated from Sanity schema
import type { 
  Article, 
  Collateral, 
  CaseStudy, 
  Whitepaper, 
  Ebook, 
  Webinar, 
  Event 
} from '@/sanity.types'

type Resource = Article | Collateral | CaseStudy | Whitepaper | Ebook | Webinar | Event

const isArticle = (resource: Resource): resource is Article => 
  resource._type === 'article'

const isEvent = (resource: Resource): resource is Event => 
  resource._type === 'event'

const isMultiEvent = (event: Event): boolean => 
  event.eventType === 'multi-event' && !!event.subEvents?.length
```

### SEO and Metadata

**Dynamic Metadata Generation:**
```typescript
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resource = await sanityClient.fetch(resourceQuery, params)
  
  if (!resource) {
    return { title: 'Resource Not Found' }
  }
  
  return {
    title: resource.title,
    description: resource.excerpt,
    openGraph: {
      title: resource.title,
      description: resource.excerpt,
      images: resource.coverImage ? [
        {
          url: urlForImage(resource.coverImage),
          width: 1200,
          height: 630,
          alt: resource.title,
        }
      ] : [],
      type: 'article',
      publishedTime: resource.publishedAt,
    },
    twitter: {
      card: 'summary_large_image',
      title: resource.title,
      description: resource.excerpt,
      images: resource.coverImage ? [urlForImage(resource.coverImage)] : [],
    },
  }
}
```

### Performance Optimizations

**Static Generation:**
- All resource pages pre-built at build time
- Incremental Static Regeneration for content updates
- Optimized image delivery via Sanity CDN

**Component Optimizations:**
- Lazy loading for non-critical components
- Memoized calculations for filter counts
- Efficient re-rendering with React keys

**Caching Strategy:**
- Browser caching for static assets
- Session storage for access tokens
- Query result caching in development

---

## Summary

The resource types system provides a flexible, scalable architecture for managing diverse content types while maintaining consistency in user experience. The modular design allows for easy extension of new resource types and the potential migration to type-specific URL structures as the platform evolves.

Key strengths:
- **Unified Schema**: Consistent base fields across all types
- **Type-Specific Extensions**: Flexible schema for unique requirements
- **Sophisticated Event System**: Multi-event support for conferences
- **Intelligent Gating**: Strategic lead capture on high-value content
- **Performance Optimized**: Static generation with incremental updates
- **Developer Friendly**: Full TypeScript support with auto-generated types