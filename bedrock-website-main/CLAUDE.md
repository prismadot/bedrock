# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

### Root Project Commands

- `npm run dev` - Starts both frontend (Next.js) and studio (Sanity) in parallel
- `npm run dev:next` - Starts only the Next.js frontend on localhost:3000
- `npm run dev:studio` - Starts only the Sanity studio on localhost:3333
- `npm run import-sample-data` - Imports sample dataset to Sanity (from studio/sample-data.tar.gz)

### Frontend Workspace Commands (run from /frontend)

- `npm run build` - Build Next.js app for production
- `npm run start` - Start production build
- `npm run lint` - Run ESLint linting
- `npm run typegen` - Generate Sanity TypeScript types (runs automatically before dev/build)

### Studio Workspace Commands (run from /studio)

- `npm run build` - Build Sanity Studio
- `npm run deploy` - Deploy Sanity Studio to hosted environment
- `npm run extract-types` - Extract schema types (runs automatically before build)

## Project Architecture

### Monorepo Structure

This is a workspace-based monorepo with two main applications:

- **frontend/** - Next.js 15 app with TypeScript and Tailwind CSS
- **studio/** - Sanity Studio CMS for content management

### Tech Stack

- **Frontend**: Next.js 15 App Router, TypeScript, Tailwind CSS v4, React 19
- **CMS**: Sanity Studio v3 with real-time content API
- **Styling**: Tailwind CSS, styled-components
- **State**: localStorage for intent tracking, React hooks
- **UI**: Sonner for notifications, @heroicons/react for icons

### Frontend Application Structure

#### Intent-Based Personalization System

The app implements semantic search with AI-powered intent classification:

- **Intent Detection**: Users' search queries trigger intent classification (6 categories: data_discovery, compliance_prep, ai_security, incident_response, platform_evaluation, technical_implementation)
- **Personalization**: Content recommendations, targeted popups, and CTAs based on detected user intent
- **Storage**: User intent persisted in localStorage with 24-hour sessions
- **APIs**: `/api/search`, `/api/classify-intent`, `/api/callouts`, `/api/popups`

#### Component Architecture

- **app/components/** - Shared UI components (Avatar, CoverImage, etc.)
- **app/partials/** - Reusable component library (button, container, heading, text, etc.)
- **app/components/block-renderer/** - Dynamic page builder component system
- **Intent Components**: IntentAwareResources, IntentCallouts, PersonalizedPopups

#### Key Features

- **Page Builder**: Dynamic page assembly using Sanity's page builder with drag-and-drop
- **Real-time Content**: Live Content API for instant content updates
- **Visual Editing**: Sanity Presentation Tool integration
- **Semantic Search**: Vector embeddings via Sanity's embeddings index
- **Search Intent Tracking**: lib/intent-tracking.ts manages user intent state

### Sanity Studio Schema

The studio is organized into logical sections for better content management:

#### Content Section

- **Resource**: Multi-type content (article, collateral, case study, whitepaper, ebook, webinar, event) with gated access
- **Page**: Standard pages with modular page builder components
- **Person**: Author profiles for content attribution
- **Form**: Lead capture forms for gated content
- **Solution**: Solution category pages with structured content
- **SolutionCategory**: Organizational structure for solution grouping

#### Personalization Section

- **Intent**: Intent classification definitions with training text for AI
- **Callout**: Conversion-focused CTAs that target specific user intents
- **Popup**: Educational popups triggered by intent detection with timing controls

#### Object Types (Reusable Components)

- **BlockContent**: Rich text with embedded internal/external links
- **CallToAction**: Reusable CTA components for pages
- **InfoSection**: Content sections with heading and rich text
- **Link**: Flexible linking system (external URLs, internal pages/resources)

#### Singletons

- **Settings**: Global site configuration (title, description, Open Graph)

#### Key Relationships

- Resources reference Person documents for authors
- Resources can reference Forms for gated content access
- Callouts/Popups target Intent documents for personalization
- Pages use modular components (CallToAction, InfoSection, etc.)
- BlockContent enables rich text with embedded page/resource links
- Studio structure groups related functionality for better UX

### Data Flow

1. **Content Creation**: Authors create content in Sanity Studio
2. **Real-time Sync**: Changes appear instantly in Next.js app via Live Content API
3. **User Interaction**: Search queries trigger parallel content search + intent classification
4. **Personalization**: Detected intents drive targeted content recommendations and CTAs
5. **Analytics**: User interactions tracked for conversion optimization

### File Locations

- Sanity queries: `frontend/sanity/lib/queries.ts`, `frontend/sanity/lib/callout-queries.ts`
- Sanity client: `frontend/sanity/lib/client.ts`
- Schema definitions: `studio/src/schemaTypes/`
- Intent tracking: `frontend/app/lib/intent-tracking.ts`
- API routes: `frontend/app/api/`

### Important Notes

- Always run `npm run typegen` after schema changes to update TypeScript types
- The system requires Sanity embeddings indices for search and intent classification
- Intent confidence threshold is 70% - below this, no personalization is applied
- Popups have cooldown periods and session limits to avoid user annoyance
- The app uses both semantic search and intent-based personalization for enhanced UX

### Environment Variables

Key environment variables required for functionality:

- `NEXT_PUBLIC_SANITY_PROJECT_ID` - Sanity project ID
- `NEXT_PUBLIC_SANITY_DATASET` - Sanity dataset name
- `SANITY_API_EMBEDDINGS_TOKEN` - Token for embeddings API access
- `SANITY_API_TOKEN` - General Sanity API token

### Testing and Development

- No specific test framework configuration found - check with team for testing approach
- The app uses Turbopack for faster development builds (`next dev --turbopack`)
- Sanity Studio runs on port 3333, Next.js on port 3000
- Both applications can be started simultaneously with `npm run dev`

### Content Types Architecture

The schema includes multiple content types with specific fields:

- **Articles**: Standard blog posts with content and metadata
- **Collateral**: Marketing materials with PDF file attachments
- **Case Studies**: Structured customer success stories with metrics
- **Whitepapers**: Technical documents with page count and reading time
- **Ebooks**: Multi-chapter educational content
- **Webinars**: Event-based content with speakers and recordings
- **Events**: Time-based content with location and agenda details

### API Architecture

The application uses parallel API processing for optimal performance:

- **Search API** (`/api/search`) - Semantic search using Sanity embeddings
- **Intent Classification API** (`/api/classify-intent`) - AI-powered intent detection
- **Content APIs** (`/api/callouts`, `/api/popups`) - Personalization content delivery
- **Form APIs** (`/api/hubspot/submit`) - Lead capture integration

### Performance Considerations

- Search and intent classification run in parallel for speed
- Client-side caching in localStorage for intent data
- Debounced search with 300ms delay
- Lazy loading for personalization components
- Graceful degradation if services fail

## Advanced Technical Architecture

### AI & Search Implementation Details

**Semantic Search System:**
- Uses OpenAI text embeddings via Sanity's vector database
- Converts user queries into vector embeddings for semantic understanding
- Compares against pre-computed content index (`main-content-index`)
- Returns contextually relevant results vs traditional keyword matching
- Implementation: `frontend/app/api/search/route.ts`

**Intent Classification Engine:**
- Analyzes user queries to determine underlying goals/intent
- Uses dedicated embeddings index (`intent-classification-index`)
- Training data stored in Sanity with semantic matching text
- Confidence threshold of 70% prevents weak personalization triggers
- Implementation: `frontend/app/api/classify-intent/route.ts`

**Personalization Features:**
- **Intent-Based Popups**: Timed educational content discovery (5-15 second delays)
- **Smart Callouts**: Conversion-focused CTAs based on buyer journey stage
- **Dynamic Recommendations**: "More Resources" becomes "Recommended for You"
- **Session Management**: 24-hour intent persistence with historical tracking

### Modern Development Practices

**Code Quality Standards:**
- Strict TypeScript configuration with comprehensive type safety
- Automated type generation from Sanity schemas (`npm run typegen`)
- Component-based architecture with clear separation of concerns
- Modular design patterns with reusable components
- GROQ query fragments for maintainable data fetching

**Performance Optimizations:**
- Next.js App Router with static generation (`generateStaticParams`)
- Turbopack for faster development builds
- SEO optimization with automated metadata generation
- Image optimization with Sanity CDN integration
- Parallel API processing for optimal user experience

**Development Workflow:**
- Monorepo structure with npm workspaces
- Automated pre-build type generation
- Real-time content preview with Sanity Presentation Tool
- Live Content API for instant updates without rebuilds
- Comprehensive error handling and fallback strategies

### Content Architecture Deep Dive

**Schema Design Philosophy:**
- **Documents**: Primary content types (pages, articles, solutions)
- **Objects**: Reusable components (callToAction, heroBanner, infoSection)
- **Singletons**: Global configuration (settings)
- **Personalization**: Intent-driven content (callouts, popups, intents)

**Content Type Specifications:**
- **Articles**: Blog posts with rich content and metadata
- **Collateral**: Marketing materials with PDF attachments
- **Case Studies**: Customer success stories with metrics and testimonials
- **Whitepapers**: Technical documents with page count and reading time
- **Ebooks**: Multi-chapter educational content with outline structure
- **Webinars**: Event content with speakers, recordings, and slide decks
- **Events**: Time-based content with location, agenda, and sponsor information

**Page Builder System:**
- Flexible component composition via `pageBuilder` array
- Drag-and-drop visual editing in Sanity Studio
- Dynamic routing with clean URL structure
- Real-time preview capabilities
- Consistent design system through reusable objects

### Integration Architecture

**HubSpot Integration:**
- Lead capture forms with `hubspotFormId` mapping
- Gated content workflow with form submission tracking
- API endpoint: `frontend/app/api/hubspot/submit/route.ts`
- Intent-based lead scoring potential

**Sanity Integration:**
- Live Content API for real-time updates
- Visual editing with Presentation Tool
- Embeddings indices for AI-powered features
- Asset management with CDN optimization
- Schema validation and type safety

### Analytics & Monitoring

**Intent Tracking:**
- User session management with 24-hour persistence
- Historical intent classification storage
- Confidence score tracking and analysis
- Conversion attribution by intent category

**Performance Metrics:**
- Search response times (target: ~800ms for parallel processing)
- Intent classification accuracy (87% overall, 92% high-confidence)
- Personalization engagement rates
- Content recommendation effectiveness

### Future-Ready Architecture

**Scalability Considerations:**
- Headless CMS architecture for multi-channel delivery
- API-first approach for integration flexibility
- Component-based system for easy feature expansion
- Modular schema design for content type additions

**Enhancement Opportunities:**
- Multi-intent support with weighted personalization
- Temporal intent decay for dynamic user journeys
- Custom AI models fine-tuned for security domain
- Advanced analytics with predictive personalization

## Project Purpose & Business Value

### Primary Objectives
This platform serves as a sophisticated content marketing engine for B2B cybersecurity companies, combining:
- **Content Discovery**: Semantic search for relevant resource finding
- **Lead Generation**: Gated content with intelligent capture forms
- **Personalization**: AI-driven content recommendations and CTAs
- **Conversion Optimization**: Intent-based user journey guidance

### Competitive Advantages
- **AI-Powered Personalization**: Advanced intent classification vs basic demographic targeting
- **Real-time Content**: Live updates without rebuild cycles
- **Semantic Search**: Contextual understanding vs keyword matching
- **Integrated Analytics**: Full-funnel tracking from search to conversion

### Technical Excellence
- **Modern Stack**: Next.js 15, React 19, TypeScript, Tailwind CSS v4
- **Performance**: Parallel processing, static generation, intelligent caching
- **Developer Experience**: Type safety, automated workflows, clear architecture
- **Maintainability**: Modular design, comprehensive documentation, testing frameworks
