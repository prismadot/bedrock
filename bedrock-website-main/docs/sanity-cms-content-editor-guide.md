# Sanity CMS Content Editor Guide

**A comprehensive guide for content editors working with the Bedrock CMS**

---

## Table of Contents

1. [Getting Started](#1-getting-started)
2. [Content Management Basics](#2-content-management-basics)
3. [Core Content Types](#3-core-content-types)
4. [Advanced Content Features](#4-advanced-content-features)
5. [AI-Powered Personalization System](#5-ai-powered-personalization-system)
6. [Page Builder Deep Dive](#6-page-builder-deep-dive)
7. [Site Management](#7-site-management)
8. [Workflow and Best Practices](#8-workflow-and-best-practices)
9. [Analytics and Optimization](#9-analytics-and-optimization)
10. [Troubleshooting and Support](#10-troubleshooting-and-support)

---

## 1. Getting Started

### Overview of the CMS

The Bedrock CMS is built on Sanity Studio, a modern headless content management system that powers your website with real-time content delivery and AI-driven personalization features.

**Key Features:**

- 📝 **24+ Page Builder Components** for flexible page creation
- 🤖 **AI-Powered Intent Classification** with personalized content delivery
- 🔒 **Gated Content System** integrated with HubSpot
- 🎨 **Real-time Visual Editing** with live preview
- 🔍 **Semantic Search** for enhanced content discovery
- 📊 **Multi-format Content Support** (articles, PDFs, media, events)

### System Architecture

```mermaid
graph TD
    A[Content Editor] --> B[Sanity Studio]
    B --> C[Content API]
    C --> D[Next.js Frontend]
    D --> E[Website Visitors]

    F[AI Intent Engine] --> G[Personalization System]
    G --> D

    H[HubSpot Forms] --> I[Lead Generation]
    D --> H

    J[Semantic Search] --> K[Content Discovery]
    K --> D

    style B fill:#e1f5fe
    style F fill:#f3e5f5
    style H fill:#e8f5e8
```

### Logging In and Navigation

1. **Access the Studio**: Navigate to your Sanity Studio URL (typically `[domain]/studio`)
2. **Login**: Use your provided credentials to access the CMS
3. **Main Navigation**: The sidebar contains three main sections:

```mermaid
graph LR
    A[Studio Navigation] --> B[Content]
    A --> C[Personalization]
    A --> D[Site Settings]

    B --> B1[Pages]
    B --> B2[Articles]
    B --> B3[Marketing Materials]
    B --> B4[Case Studies]
    B --> B5[Events & Learning]

    C --> C1[Intents]
    C --> C2[Callouts]
    C --> C3[Popups]

    D --> D1[Global Settings]
```

**📸 Screenshot Placeholder: Studio login screen and main navigation**
**🎥 Video Suggestion: "Studio Navigation Overview" (2-3 minutes)**

---

## 2. Content Management Basics

### Understanding Content States

Content in the CMS has different states throughout its lifecycle:

```mermaid
stateDiagram-v2
    [*] --> Draft: Create Content
    Draft --> Published: Publish
    Published --> Draft: Make Changes
    Draft --> Archived: Archive
    Published --> Archived: Archive
    Archived --> Draft: Restore
```

### Creating Content

1. **Navigate** to the appropriate content section
2. **Click** the "Create" or "+" button
3. **Fill in required fields** (marked with red asterisks)
4. **Save** frequently using `Ctrl+S` (Windows) or `Cmd+S` (Mac)
5. **Publish** when ready to make content live

### Rich Text Editor (Block Content)

The rich text editor supports:

- **Basic formatting**: Bold, italic, underline
- **Headings**: H2, H3, H4 for structure
- **Lists**: Bulleted and numbered lists
- **Links**: Internal (to other pages/content) and external
- **Embedded content**: Images, videos, and other media

**Best Practices:**

- Use headings hierarchically (H2 → H3 → H4)
- Keep paragraphs concise (3-4 sentences max)
- Use internal links to connect related content
- Always provide alt text for images

**📸 Screenshot Placeholder: Rich text editor interface with formatting options**

### Working with Media

#### Image Upload Process

1. **Click** the image field or drag & drop
2. **Select** your image file (recommended: JPG/PNG, max 5MB)
3. **Add alt text** (required for accessibility and SEO)
4. **Set hotspot** if needed for responsive cropping
5. **Save** the document

#### Image Guidelines

- **Recommended sizes**: 1200x630px for hero images, 600x400px for thumbnails
- **File formats**: JPG for photos, PNG for graphics with transparency
- **Alt text**: Describe the image content, not the appearance
- **File naming**: Use descriptive names before uploading

**📸 Screenshot Placeholder: Image upload dialog with alt text field and hotspot selector**

---

## 3. Core Content Types

### Content Type Hierarchy

```mermaid
graph TD
    A[All Content] --> B[Pages]
    A --> C[Resources]
    A --> D[People & Social Proof]
    A --> E[Site Components]

    B --> B1[Standard Pages]
    B --> B2[Resource Category Pages]

    C --> C1[Articles]
    C --> C2[Collateral]
    C --> C3[Whitepapers]
    C --> C4[Ebooks]
    C --> C5[Case Studies]
    C --> C6[Webinars]
    C --> C7[Events]

    D --> D1[People]
    D --> D2[Testimonials]

    E --> E1[Forms]
    E --> E2[Solutions]
```

### 3.1 Pages

Pages are the foundation of your website structure, created using a flexible page builder system. They serve as landing pages, product pages, solution overviews, and other static content areas.

#### Page Types Overview

```mermaid
graph TD
    A[Page Types] --> B[Standard Pages]
    A --> C[Resource Category Pages]
    A --> D[Solution Pages]
    A --> E[Landing Pages]

    B --> B1[About Us]
    B --> B2[Contact]
    B --> B3[Privacy Policy]

    C --> C1[Blog Index]
    C --> C2[Whitepaper Library]
    C --> C3[Case Study Collection]

    D --> D1[Product Overview]
    D --> D2[Feature Comparison]
    D --> D3[Pricing]

    E --> E1[Campaign Landing]
    E --> E2[Webinar Registration]
    E --> E3[Demo Request]
```

#### Standard Pages

Standard pages are flexible containers for any type of content using the page builder system.

**Core Fields:**

- **Name**: Internal reference (not visible to users) - use descriptive names like "About Us - Company Overview"
- **Slug**: URL path (auto-generated from name, can be customized)
- **Page Builder**: Array of modular components for flexible content creation
- **SEO Metadata**: Title, description, and Open Graph settings

**Page Creation Workflow:**

1. **Navigate** to Content > Pages
2. **Click** "Create Page"
3. **Enter name** (descriptive, internal use only)
4. **Review slug** (auto-generated, customize if needed)
5. **Build content** using page builder components
6. **Configure SEO** metadata for search optimization
7. **Preview** on different devices
8. **Save and publish**

#### Page Builder Best Practices

**Content Structure Guidelines:**

1. **Start with hero**: Use Hero Banner or Hero Split for page introduction
2. **Add context**: Follow with Info Section explaining page purpose
3. **Build hierarchy**: Use Section Headings to organize content
4. **Include visuals**: Balance text with Feature Sections and graphics
5. **Drive action**: End with clear Call to Action components
6. **Consider flow**: Logical progression from awareness to action

**Component Selection Strategy:**

```mermaid
flowchart TD
    A[Page Goal] --> B{Primary Purpose}
    B -->|Inform| C[Info Sections + Graphics]
    B -->|Convert| D[Hero + Features + CTA]
    B -->|Compare| E[Comparison Tables + Benefits]
    B -->|Demonstrate| F[Hero Media + Case Studies]

    C --> G[Educational Content]
    D --> H[Sales/Marketing Pages]
    E --> I[Product Comparison]
    F --> J[Demo/Proof Pages]
```

#### Content Category Pages

Content Category Pages are the main landing pages that automatically list specific types of content, such as blog posts, news articles, or case studies. They serve as the primary navigation hubs for users to discover content.

**URL Structure Overview:**

The website uses a specific URL structure to organize content, which is important to understand when creating pages and links:

- **Blog**: The main blog listing page is at `/blog`. Individual articles are at `/blog/{article-slug}`.
- **News**: The main news listing page is at `/news`. Individual articles are at `/news/{article-slug}`.
- **Case Studies**: The main listing page is at `/case-studies`. Individual studies are at `/case-studies/{study-slug}`.
- **Webinars**: The main listing page is at `/webinars`. Individual webinar pages are at `/webinars/{webinar-slug}`.
- **Events**: The main listing page is at `/events`. Individual event pages are at `/events/{event-slug}`.
- **Resources**: This is a special category for downloadable assets like Whitepapers, Ebooks, and Datasheets. The main listing page is at `/resources`. Individual resource pages are at `/resources/{resource-slug}`.

**How Category Pages Work:**

These pages are generally managed by the system automatically. For example, when you publish a new "Blog Post", it will automatically appear on the `/blog` page.

However, you can often add introductory or concluding content to these main listing pages to provide context for the user. This is typically done by editing the Page document associated with that slug (e.g., the Page with the slug `blog`).

**Editing a Category Page (e.g., the Blog page):**

1.  **Navigate** to Content > Pages in the Sanity Studio.
2.  **Find the page** with the slug that matches the category you want to edit (e.g., `blog`).
3.  **Build the page layout** using the Page Builder. The order of components you add determines the structure of the page.
4.  To display the list of content (e.g., blog posts), you will add a specific component to the page builder, likely named something like "Content Listing" or "Resource Grid".
5.  You can place other components, like a "Hero Banner" or "Info Section", before this listing component to create an introduction.
6.  Similarly, you can place components like a "Call to Action" after the listing component to add a conclusion or a sign-up form. The layout is fully controlled by the order of components in the page builder.

#### Landing Pages

Focused pages designed for specific campaigns or conversion goals.

**Landing Page Characteristics:**

- **Single objective**: Clear, focused conversion goal
- **Minimal navigation**: Reduce distractions and exit points
- **Strong value proposition**: Clear benefit communication
- **Social proof**: Testimonials, logos, case studies
- **Clear CTA**: Prominent, action-oriented buttons

**Landing Page Template:**

1. **Hero Banner** - Headline, value proposition, primary CTA
2. **Benefits Section** - 3-4 key benefits with icons
3. **Social Proof** - Customer logos or testimonial
4. **Feature Details** - Expanded benefit explanations
5. **Final CTA** - Reinforcement of primary action
6. **Trust Signals** - Security badges, guarantees

#### Page SEO Optimization

**Essential SEO Elements:**

- **Title Tag**: 50-60 characters, includes primary keyword
- **Meta Description**: 150-160 characters, compelling summary with CTA
- **URL Slug**: Clean, descriptive, keyword-focused (e.g., `/data-security-solutions`)
- **Header Structure**: Proper H1 (one per page), logical H2/H3 hierarchy
- **Internal Linking**: Links to related pages and resources
- **Image Alt Text**: Descriptive text for all images and graphics

**SEO Best Practices:**

- Use target keywords naturally in headings and content
- Include location-based keywords for local SEO (if applicable)
- Link to high-authority external sources when relevant
- Optimize for featured snippets with clear, structured answers
- Ensure mobile responsiveness and fast loading times

**📸 Screenshot Placeholder: Page creation form with page builder interface showing component selection**
**📸 Screenshot Placeholder: Resource page example showing before/after content with auto-generated resource listings**
**🎥 Video Suggestion: "Building Effective Landing Pages" (8-10 minutes)**

### 3.2 Articles (Blog & News Content)

Articles are the primary content type for thought leadership, industry insights, product updates, and educational content. They encompass both blog posts and news articles with robust SEO and personalization features. Mastering article creation is key to driving organic traffic and engaging your audience.

#### Understanding Article Types

```mermaid
graph TD
    A[Article Types] --> B[Blog Posts]
    A --> C[News Articles]
    A --> D[Thought Leadership]
    A --> E[Product Updates]

    B --> B1[Educational Guides]
    B --> B2[How-to Content]
    B --> B3[Industry Analysis]
    B --> B4[Best Practices]

    C --> C1[Company News]
    C --> C2[Product Announcements]
    C --> C3[Partnership News]
    C --> C4[Industry Updates]

    D --> D1[Expert Insights]
    D --> D2[Trend Analysis]
    D --> D3[Opinion Pieces]
    D --> D4[Research Findings]

    E --> E1[Feature Releases]
    E --> E2[Product Roadmap]
    E --> E3[Enhancement Announcements]
    E --> E4[Integration Updates]
```

#### Article Fields Deep Dive

**Core Content Fields:**

- **Title**: Main headline (50-60 characters ideal for SEO)
  - Should include target keywords naturally.
  - Must be compelling and click-worthy.
  - **Good Example**: "5 Critical Steps for GDPR Compliance in 2025"
  - **Bad Example**: "New Blog Post"

- **Slug**: URL-friendly version of title.
  - Auto-generated but customizable. Keep it concise and keyword-focused.
  - **Example**: `/gdpr-compliance-steps-2025`

- **Article Type**: Classification for organization.
  - **Blog Post**: Evergreen, educational content.
  - **News Article**: Timely, newsworthy content.
  - This affects how content is displayed, categorized, and filtered on the website.

- **Content**: The main body of the article, created using the Rich Text Editor. See detailed guidelines below for best practices.

- **Excerpt**: A short summary for listings and SEO (150-200 characters).
  - This is your "ad" on search engine results pages and social media.
  - Should entice readers to click by stating the key benefit or takeaway.
  - **Good Example**: "Struggling with GDPR? Our 5-step guide breaks down the complexities of compliance, helping you avoid fines and build customer trust. Read more."

**Visual Content:**

- **Cover Image**: Thumbnail for cards and listings (600x400px recommended).
  - Used in blog indexes, related content sections, and for social sharing.
  - Must be visually compelling and relevant. Always provide descriptive alt text.

- **Hero Image**: Large banner for the article detail page (1200x630px recommended).
  - Optional but highly recommended for important articles to create a strong visual impact.
  - Can be the same as the cover image or a more detailed version.

**Metadata and Organization:**

- **Author**: Reference to a `Person` document.
  - Builds authority and creates a personal connection with the reader.
  - Links to an author bio page with their other content.
  - Multiple authors can be added for collaborative pieces.

- **Tags**: For categorization, filtering, and connecting related content.
  - Use existing tags whenever possible to maintain consistency.
  - Aim for 3-5 relevant tags per article.
  - **Examples**: "cybersecurity", "compliance", "data-protection", "AI"

- **Publishing Date**: When the content goes live.
  - Can be scheduled for future publication.
  - All dates use the America/Los_Angeles timezone.
  - The publication date is a key signal for content freshness in SEO.

#### Editing and Formatting in the Rich Text Editor

The Rich Text Editor is a powerful tool for creating engaging, readable long-form content.

**Best Practices for Article Formatting:**

- **Structure is Key**: Use headings hierarchically (H2 for main sections, H3 for sub-sections). Never skip heading levels (e.g., H2 to H4). This is crucial for both readability and accessibility.
- **Keep Paragraphs Short**: Aim for 2-4 sentences per paragraph to improve readability, especially on mobile devices.
- **Use Lists**: Use bulleted or numbered lists to break up dense text and make information easier to scan and digest.
- **Emphasize Text Sparingly**: Use **bold** for strong emphasis (e.g., key takeaways) and _italics_ for subtle emphasis or foreign words. Avoid underlining text that isn't a link.
- **Use Blockquotes**: When quoting an expert, customer, or source, use the blockquote feature to make it stand out visually.
- **Internal Linking**: Link key terms or concepts to other relevant articles, resource pages, or solution pages on the site. This helps users discover more content and improves SEO.
- **External Linking**: When citing sources or data, link out to the original, authoritative source. Set these links to open in a new tab to keep visitors on your site.
- **Embedding Media**: You can often embed other assets directly into the text editor, such as Forms, Callouts, or even videos. Use these to make your content more interactive and to drive conversions.

**📸 Screenshot Placeholder: Rich text editor showing an example of well-structured article content with headings, lists, and an embedded element.**

#### Comprehensive Article Writing Guide

**Content Structure Best Practices:**

1.  **The Hook (Introduction, 100-150 words)**
    - Start with a compelling statistic, a relatable problem, or a provocative question.
    - Clearly state the problem you're solving or the topic you're exploring.
    - Briefly preview what the reader will learn.
    - **Example Hook**: "Did you know that over 60% of businesses that suffer a data breach go out of business within six months? For small businesses, the threat is existential. In this guide, we'll walk you through five practical, low-cost security measures you can implement this week to protect your business and your customers."

2.  **The Body (Main Content)**
    - Use H2 headings for each main section.
    - Use H3 headings for sub-points within a section.
    - Incorporate bullet points, numbered lists, and bolded text to improve scannability.
    - Include relevant, high-quality images, charts, or infographics to illustrate your points.
    - Add internal links to other content where it provides additional value.

3.  **The Conclusion (50-100 words)**
    - Summarize the key takeaways from the article.
    - Provide a clear, compelling call-to-action (CTA). What should the reader do next?
    - **Example Conclusion**: "As you can see, securing your business doesn't have to be complicated. By implementing access control, regular backups, and employee training, you can significantly reduce your risk. Ready to take the next step? Download our free Small Business Security Checklist to get started."

**Content Quality Checklist:**

- [ ] **Originality**: Does this content offer a unique perspective or new information?
- [ ] **Accuracy**: Are all facts, figures, and statistics verified and cited?
- [ ] **Readability**: Is the content easy to scan and understand? (Aim for a Grade 8 reading level).
- [ ] **Value**: Does it provide actionable insights or solve a real problem for the reader?
- [ ] **Completeness**: Does it thoroughly cover the topic?
- [ ] **Brand Voice**: Is the tone consistent with our brand guidelines?
- [ ] **SEO**: Is the primary keyword used naturally in the title, intro, and headings?

#### Gated Articles Strategy

Gated content requires a form submission for full access, making it a powerful tool for lead generation.

**When to Gate an Article:**

- **High-Value Content**: Comprehensive guides, original research, or data-heavy analysis.
- **Targeted Lead Generation**: When the content is highly relevant to a specific, valuable audience segment.
- **Premium Resources**: Content that required significant investment to create.

**Gating Best Practices:**

- **Provide a "Teaser"**: Show the introduction and an outline of the content to demonstrate its value before showing the gate.
- **Optimize the Form**: Only ask for the information you absolutely need. A shorter form typically has a higher conversion rate.
- **Clear Value Proposition**: The text around the form should clearly state the benefit of filling it out.
- **Follow-up Nurture**: Have an automated email nurture sequence in place to engage the new lead.

**Gating Configuration:**

1.  **Toggle** "Gated Content" to enabled on the article document.
2.  **Select** the appropriate HubSpot form for lead capture.
3.  **Configure** the preview length (e.g., show the first 25% of the content).
4.  **Test** the user experience on both desktop and mobile devices.

#### Article SEO Optimization

**Keyword Research and Integration:**

- Research target keywords using tools or competitor analysis
- Include primary keyword in title, first paragraph, and at least one H2
- Use related keywords and synonyms naturally throughout
- Optimize for long-tail keywords with lower competition
- Consider voice search queries and conversational keywords

**Technical SEO Elements:**

- **Meta Title**: Include target keyword, stay under 60 characters
- **Meta Description**: Compelling summary with target keyword, 150-160 characters
- **URL Structure**: Clean, descriptive slug with keywords
- **Header Tags**: Proper H1, H2, H3 hierarchy
- **Internal Linking**: Link to 3-5 related articles or pages
- **External Links**: Link to authoritative sources when relevant
- **Image Optimization**: Descriptive file names and alt text

**Content Freshness Strategy:**

- Update statistics and data points annually
- Add new sections when relevant developments occur
- Refresh examples and case studies
- Update publication date when significant changes are made
- Monitor performance and optimize underperforming content

#### Advanced Article Features

**Series and Multi-Part Content:**

- Use consistent tagging for article series
- Include navigation between series parts
- Create dedicated series landing pages
- Cross-link related articles in the series

**Interactive Elements:**

- Embed relevant forms for lead capture
- Include downloadable resources (checklists, templates)
- Add social sharing buttons for amplification
- Encourage comments and engagement

**Performance Tracking:**

- Monitor page views, time on page, and bounce rate
- Track social shares and backlinks
- Measure lead generation from gated content
- Analyze search ranking improvements
- Review and optimize based on user feedback

#### Article Creation Workflow & Pre-Publish Checklist

The workflow provides a structured process from idea to analysis. The final checklist ensures quality and completeness before the article goes live.

```mermaid
flowchart TD
    A[Content Planning] --> B[Keyword Research]
    B --> C[Outline Creation]
    C --> D[Draft Writing]
    D --> E[Content Review]
    E --> F[SEO Optimization]
    F --> G[Image Creation/Selection]
    G --> H{Final Pre-Publish Check}
    H --> I[Publishing]
    I --> J[Promotion]
    J --> K[Performance Monitoring]
    K --> L[Content Updates]
```

**Final Pre-Publish Checklist:**

**Content & Readability:**

- [ ] **Proofread**: No spelling or grammar errors. (Tip: Use a tool like Grammarly and then read it aloud).
- [ ] **Clarity**: The main point is clear and easy to understand.
- [ ] **Formatting**: Proper use of headings, lists, bolding, and white space.
- [ ] **Links**: All internal and external links work and open in a new tab where appropriate.
- [ ] **CTA**: A clear call-to-action is present.

**Technical & SEO:**

- [ ] **Title**: Compelling and under 60 characters.
- [ ] **Slug**: Short, descriptive, and contains the keyword.
- [ ] **Excerpt/Meta Description**: Engaging and between 150-160 characters.
- [ ] **Images**: Cover and Hero images are uploaded, optimized, and have descriptive alt text.
- [ ] **Author & Tags**: Correct author is assigned and 3-5 relevant tags are added.
- [ ] **Gating**: If gated, the form and preview settings are configured correctly.
- [ ] **Mobile Preview**: The article looks good on a mobile device.

**📸 Screenshot Placeholder: Article editing interface showing rich text editor with formatting options**
**📸 Screenshot Placeholder: Article SEO metadata fields with character counters**
**📸 Screenshot Placeholder: Gated content configuration showing form selection and preview settings**
**🎥 Video Suggestion: "Writing High-Converting Blog Articles" (12-15 minutes)**
**🎥 Video Suggestion: "SEO Optimization for Articles" (8-10 minutes)**

### 3.3 Resources & Social Proof

This section covers content types that serve as valuable marketing assets and proof of your company's expertise and success. These are often downloadable, gated, and used to generate leads or support the sales process.

#### Whitepapers & Ebooks

These are long-form, in-depth content pieces designed for lead generation and thought leadership.

**Purpose and Strategy:**

- **Whitepapers**: Typically focus on a specific problem and present a new solution or methodology, often backed by research and data. They are aimed at a technical or business-savvy audience.
- **Ebooks**: Broader in scope, often serving as a comprehensive guide to a complex topic. They are more educational and instructional in nature.
- **Strategy**: Both are premium, high-value assets. They should be gated behind a form to capture leads and promoted across multiple channels (blog, social media, email).

**Key Fields Explained:**

- **Title**: Should be benefit-oriented (e.g., "The Definitive Guide to Zero-Trust Security").
- **Cover Image**: A professional, book-like cover is essential for perceived value.
- **Gated Form**: Select the HubSpot form to use for lead capture.
- **Downloadable File**: The final, designed PDF of the whitepaper or ebook.
- **Excerpt/Summary**: A compelling description used on the landing page to convince users to download.
- **Chapter Outline** (for Ebooks): A field to list the chapters, which can be displayed on the landing page to show the depth of the content.

**Content Best Practices:**

- **Structure**: Start with an executive summary, followed by chapters that logically build on each other, and end with a concluding chapter that points towards your solution.
- **Design**: Invest in professional design. A well-designed PDF is more likely to be read and shared. Use visuals, charts, and callout boxes to break up text.
- **Originality**: The most valuable resources contain original research, data, or a unique strategic framework.

**📸 Screenshot Placeholder: Whitepaper/Ebook creation form showing file upload, gating options, and chapter outline fields.**

#### Case Studies

Case studies are powerful tools for social proof, demonstrating how you've helped real customers solve their problems.

**Purpose and Strategy:**

- To build trust and credibility by showcasing real-world success.
- To help potential customers in a similar situation see themselves in the story and understand the potential value of your solution.
- To provide the sales team with effective collateral to share with prospects.

**Key Fields Explained:**

- **Customer**: The name of the customer company.
- **Customer Logo**: A high-resolution logo file.
- **Industry & Size**: Helps prospects find relevant stories.
- **Challenge**: A concise description of the problem the customer was facing before they used your solution.
- **Solution**: A description of how your product/service was implemented to solve the challenge.
- **Results**: The most important section. Use quantifiable metrics to demonstrate the impact. (e.g., "Reduced security incidents by 40%", "Achieved 99% compliance score").
- **Testimonial**: A powerful quote from the customer that summarizes the value they received.

**Content Best Practices:**

- **Storytelling**: Frame the case study as a story with a clear beginning (Challenge), middle (Solution), and end (Results).
- **Focus on the Customer**: Make the customer the hero of the story, not your company.
- **Use Numbers**: Quantifiable results are far more persuasive than vague statements.
- **Get Approval**: Always get final approval from the customer before publishing.

**📸 Screenshot Placeholder: Case study creation form showing structured fields for Challenge, Solution, and Results.**

#### Webinars & Events

Webinars and events are used for live engagement, lead generation, and establishing thought leadership.

**Purpose and Strategy:**

- **Webinars**: To educate a large audience on a specific topic, often featuring a product demo or expert Q&A. Excellent for generating high-quality leads.
- **Events**: Can be virtual or in-person. Used for major announcements, user conferences, or networking.

**Key Fields Explained:**

- **Title**: Should be engaging and clearly state the topic.
- **Event Type**: Webinar, Virtual Event, In-Person Event.
- **Date & Time**: Including timezone.
- **Speakers**: References to `Person` documents for all presenters.
- **Registration Form/Link**: The form used to capture sign-ups.
- **Post-Event Content**: Fields for the **Video Recording**, **Presentation Slides**, and related resources to be displayed on the page after the event is over.

**Content Best Practices:**

- **Promotion is Key**: Start promoting the event at least 2-3 weeks in advance.
- **Engage the Audience**: Plan for interactive elements like polls, Q&A sessions, and chat.
- **Follow Up**: Have a plan to follow up with attendees and no-shows with the recording and related content.
- **Repurpose Content**: A one-hour webinar can be turned into multiple assets: a blog post summary, video clips for social media, a new gated resource, etc.

#### Collateral (Datasheets, Infographics)

These are typically one-page documents used for sales enablement or as supplementary marketing materials.

**Purpose and Strategy:**

- **Datasheets**: Provide technical specifications and key features of a specific product or service.
- **Infographics**: Visually represent data or a complex process in an easy-to-digest format.
- **Strategy**: Often used as downloadable content on solution pages or as handouts for the sales team. They can be gated or ungated depending on the goal.

**Key Fields Explained:**

- **Title**: A clear, descriptive name (e.g., "Product X Datasheet").
- **Downloadable File**: The PDF or image file.
- **Cover Image**: A thumbnail preview of the document.
- **Related Solution**: Link it to the relevant product or service page.

**Content Best Practices:**

- **Be Concise**: These are meant to be scanned quickly. Use bullet points and visuals heavily.
- **Stay On-Brand**: Ensure the design and messaging are consistent with your brand guidelines.

---

## 4. Advanced Content Features

### Gated Content System

The gated content system captures leads by requiring form submission before content access.

```mermaid
sequenceDiagram
    participant V as Visitor
    participant W as Website
    participant F as Form
    participant H as HubSpot
    participant C as Content

    V->>W: Views Gated Content
    W->>V: Shows Form Gate
    V->>F: Completes Form
    F->>H: Submits Lead Data
    H->>F: Confirms Submission
    F->>C: Grants Access
    C->>V: Shows Full Content
```

#### Setting Up Gated Content

1. **Create or edit** any content type
2. **Toggle** "Gated Content" to enabled
3. **Select** an existing form or create new one
4. **Configure** form fields and HubSpot integration
5. **Test** the gating flow before publishing

#### Form Configuration

**Form Fields Available:**

- Text input (first name, last name, company)
- Email (with validation)
- Phone (with formatting)
- Dropdown select (company size, industry)
- Textarea (comments, additional info)
- Checkboxes (interests, preferences)
- Consent checkbox (GDPR compliance)

**Required Setup:**

- **HubSpot Form ID**: Links to your HubSpot account
- **Field validation**: Ensure data quality
- **Consent checkbox**: Legal compliance for data collection
- **Footer content**: Additional terms or privacy links

**📸 Screenshot Placeholder: Form builder interface with field types and validation options**
**🎥 Video Suggestion: "Setting Up Gated Content" (5-7 minutes)**

### Content Relationships

The CMS uses references to connect related content:

```mermaid
graph TD
    A[Article] --> B[Author Person]
    A --> C[Gated Form]
    C --> D[HubSpot]

    E[Case Study] --> F[Customer Person]
    E --> G[Related Solutions]

    H[Webinar] --> I[Speaker Persons]
    H --> J[Registration Form]

    K[Page] --> L[Hero Components]
    K --> M[CTA Components]
```

#### Managing References

- **Author assignment**: Select from existing people or create new
- **Form selection**: Choose appropriate lead capture form
- **Related content**: Link to relevant articles, case studies
- **Solution connections**: Associate with product/service areas

### Publishing Controls

#### Publishing Workflow

1. **Draft creation**: Content starts in draft state
2. **Review process**: Internal review and approval
3. **Scheduling**: Set future publish dates if needed
4. **Publication**: Content goes live on website
5. **Updates**: Changes to published content

#### Content Scheduling

- Set **publish dates** for future content release
- **Timezone**: All dates use America/Los_Angeles timezone
- **Bulk publishing**: Schedule multiple pieces of content
- **Editorial calendar**: View upcoming publications

**📸 Screenshot Placeholder: Publishing controls with date/time picker and timezone display**

---

## 5. AI-Powered Personalization System

The personalization system uses AI to understand user intent and deliver targeted content experiences.

### System Overview

```mermaid
graph TD
    A[User Search Query] --> B[AI Intent Classification]
    B --> C{Intent Detected?}
    C -->|Yes| D[Confidence > 70%]
    C -->|No| E[Show Default Content]
    D -->|Yes| F[Trigger Personalization]
    D -->|No| E
    F --> G[Smart Callouts]
    F --> H[Educational Popups]
    F --> I[Targeted Recommendations]

    style B fill:#f3e5f5
    style F fill:#e8f5e8
```

### 5.1 Understanding User Intents

Intent categories represent different user goals and needs:

#### Default Intent Categories

1. **Data Discovery**: Finding specific information and data
2. **Compliance Prep**: Regulatory and compliance requirements
3. **AI Security**: Artificial intelligence security concerns
4. **Incident Response**: Security incident management
5. **Platform Evaluation**: Comparing and evaluating solutions
6. **Technical Implementation**: How-to guides and technical setup

#### Creating Intent Categories

**Steps to Create a New Intent:**

1. Navigate to **Personalization > Intents**
2. Click **"Create Intent"**
3. **Intent ID**: Short identifier (e.g., "data_discovery")
4. **Intent Name**: Human-readable name
5. **Description**: What this intent represents
6. **Training Text**: Keywords and phrases that match this intent

**Training Text Best Practices:**

- Include variations of key terms
- Add synonyms and related phrases
- Consider user language patterns
- Test with actual search queries
- Update based on analytics data

**Example Training Text for "Data Discovery":**

```
data mapping data classification data inventory data catalog data discovery
find my data where is data located data location data sources data assets
data lineage data governance data audit data assessment data visibility
sensitive data personal data PII PHI financial data customer data
```

**📸 Screenshot Placeholder: Intent creation form with training text field and examples**

### 5.2 Smart Callouts

Callouts are conversion-focused CTAs that appear based on user intent.

#### Callout Components

- **Title**: Attention-grabbing headline
- **Description**: Value proposition (max 200 characters)
- **Primary CTA**: Main action button
- **Secondary CTA**: Optional alternative action
- **Design settings**: Style, size, color scheme
- **Priority**: Display order when multiple match
- **Analytics**: Tracking and conversion goals

#### Callout Design Options

**Styles Available:**

- **Info (Blue)**: General information and updates
- **Success (Green)**: Positive outcomes and achievements
- **Warning (Orange)**: Urgent actions and deadlines
- **Premium (Purple)**: High-value offers and premium content

**Sizes Available:**

- **Compact**: Subtle integration with content
- **Standard**: Balanced visibility and content
- **Large**: Maximum attention and prominence

#### Creating Effective Callouts

1. **Target Specific Intent**: Choose one intent category
2. **Clear Value Proposition**: Explain the benefit
3. **Strong CTA**: Use action verbs ("Download", "Learn", "Start")
4. **Relevant Timing**: Consider user journey stage
5. **Test Performance**: Monitor clicks and conversions

**Example Callout for "Compliance Prep" Intent:**

- **Title**: "Compliance Made Simple"
- **Description**: "Get our comprehensive GDPR compliance checklist and avoid costly violations."
- **Primary CTA**: "Download Checklist"
- **Secondary CTA**: "Schedule Consultation"
- **Style**: Warning (Orange)
- **Priority**: 8

**📸 Screenshot Placeholder: Callout creation interface with design options and preview**

### 5.3 Educational Popups

Popups provide timely educational content without being disruptive.

#### Popup Control Systems

- **Timing**: 5-15 second delays after page load
- **Frequency**: Maximum once per session
- **Cooldown**: 24-hour minimum between showings
- **Intent targeting**: Specific user intent categories
- **Session management**: Tracks user interaction history

#### Popup Content Strategy

- **Educational focus**: Provide value, not just promotion
- **Clear dismissal**: Easy to close without frustration
- **Mobile friendly**: Responsive design for all devices
- **Performance impact**: Lightweight and fast loading

**Best Practices for Popups:**

- Keep text concise (under 100 words)
- Use relevant imagery or icons
- Provide clear value proposition
- Include easy dismissal option
- Test timing for user experience
- Monitor engagement metrics

**📸 Screenshot Placeholder: Popup configuration with timing controls and preview**

### 5.4 AI Content Summaries

AI-generated summaries enhance search results and content discovery.

#### Summary System Components

- **Templates**: Predefined summary formats
- **Triggers**: Conditions that activate summaries
- **Response Types**: Different summary styles and lengths
- **Content Enhancement**: Improved search result snippets

#### Summary Templates

Templates define how AI summaries are formatted:

- **Executive Summary**: High-level overview
- **Key Points**: Bulleted main takeaways
- **Technical Brief**: Focused on implementation details
- **Compliance Focus**: Regulatory and compliance aspects

**📸 Screenshot Placeholder: Summary template configuration and preview**

---

## 6. Page Builder Deep Dive

The page builder system provides 24+ modular components for flexible page creation.

### Component Categories

```mermaid
mindmap
  root((Page Builder Components))
    Hero Components
      Hero Banner
      Hero Split
      Hero Media
    Content Sections
      Info Section
      Feature Section
      Benefits Section
      Content Split
    Interactive Elements
      Call to Action
      Form Component
      FAQ Section
      Testimonial
    Data & Comparison
      Comparison Table
      Icon Grid
      Platform Features
      Table CTA
    Engagement Tools
      Resource Cards
      Solution Grid
      Person Cards
      Integration Showcase
    Layout & Design
      Section Heading
      Divider
      Text Callout
      Graphic Section
```

### 6.1 Hero Components

Hero components create impactful page introductions.

#### Hero Banner

- **Purpose**: Full-width page header with image/video background
- **Elements**: Headline, subheading, CTA buttons, background media
- **Use cases**: Landing pages, product pages, major announcements

#### Hero Split

- **Purpose**: Two-column layout with content and visual
- **Elements**: Left/right content placement, image/video support
- **Use cases**: Feature introductions, balanced content presentation

#### Hero Media

- **Purpose**: Media-focused hero with video or image gallery
- **Elements**: Fullscreen media, overlay text, play controls
- **Use cases**: Video presentations, visual storytelling

**Configuration Options:**

- Background: Image, video, or solid color
- Text alignment: Left, center, right
- CTA buttons: Primary and secondary actions
- Mobile responsiveness: Automatic optimization

**📸 Screenshot Placeholder: Hero component configuration panel with background and text options**

### 6.2 Content Sections

#### Info Section

Most versatile component for general content:

- **Heading**: Section title with customizable styling
- **Rich text content**: Full editor capabilities
- **Optional CTA**: Link to related actions
- **Layout options**: Single or multi-column

#### Feature Section

Highlight key features or benefits:

- **Grid layout**: 2, 3, or 4 column options
- **Icons**: Visual representation of features
- **Descriptions**: Concise benefit explanations
- **Linking**: Optional links to detailed pages

#### Benefits Section

Structured presentation of value propositions:

- **Benefit cards**: Individual value points
- **Visual support**: Icons or images
- **Progressive disclosure**: Expand for more details
- **CTA integration**: Drive action from benefits

### 6.3 Interactive Elements

#### Call to Action (CTA)

Focused conversion elements:

- **Button styles**: Primary, secondary, outline
- **Text customization**: Button text and descriptions
- **Link destinations**: Internal pages, external URLs, downloads
- **Analytics tracking**: Conversion measurement

#### Form Component

Embedded lead capture:

- **Form selection**: Choose from available forms
- **Styling options**: Match page design
- **Success messaging**: Post-submission experience
- **HubSpot integration**: Automatic lead processing

#### FAQ Section

Expandable question and answer format:

- **Question categories**: Organize by topic
- **Search functionality**: Find specific questions
- **Rich text answers**: Full formatting support
- **Link integration**: Reference related content

**📸 Screenshot Placeholder: Component library showing thumbnails and descriptions**
**🎥 Video Suggestion: "Building Your First Page" (10-12 minutes)**

### 6.4 Component Configuration Best Practices

#### Layout Principles

1. **Visual hierarchy**: Use components to guide user attention
2. **Content flow**: Logical progression from introduction to action
3. **White space**: Allow content to breathe
4. **Mobile first**: Ensure all components work on small screens

#### Performance Considerations

- **Image optimization**: Use appropriate file sizes
- **Component limits**: Avoid excessive components per page
- **Loading order**: Critical content first
- **Caching**: Leverage built-in optimization

#### Accessibility Standards

- **Alt text**: All images need descriptive text
- **Heading structure**: Maintain hierarchical order
- **Color contrast**: Ensure readability
- **Keyboard navigation**: Support all interaction methods

---

## 7. Site Management

### 7.1 People Management

The People system manages author profiles and team member information.

#### Person Fields

- **Basic info**: First name, last name, title, company
- **Professional details**: Bio, expertise areas, contact info
- **Profile image**: Professional headshot with alt text
- **Social links**: LinkedIn, Twitter, other professional profiles
- **Content attribution**: Links to authored articles and content

#### Creating Person Profiles

1. Navigate to **Content > People**
2. Click **"Create Person"**
3. Fill in required information
4. Upload professional headshot
5. Write compelling bio (100-200 words)
6. Add social media links
7. Save and publish

**Bio Writing Tips:**

- Focus on expertise and credibility
- Include relevant experience
- Mention key accomplishments
- Keep tone professional but approachable
- Update regularly with new achievements

**📸 Screenshot Placeholder: Person profile creation form with bio editor and image upload**

### 7.2 Form Builder

Create custom forms for lead capture and user engagement.

#### Form Field Types

```mermaid
graph TD
    A[Form Fields] --> B[Text Input]
    A --> C[Email Input]
    A --> D[Select Dropdown]
    A --> E[Textarea]
    A --> F[Checkbox]
    A --> G[Consent Field]

    B --> B1[First Name]
    B --> B2[Last Name]
    B --> B3[Company]

    C --> C1[Email Validation]

    D --> D1[Company Size]
    D --> D2[Industry]
    D --> D3[Role/Title]

    E --> E1[Comments]
    E --> E2[Questions]

    F --> F1[Interests]
    F --> F2[Preferences]

    G --> G1[GDPR Consent]
    G --> G2[Marketing Opt-in]
```

#### Form Configuration Steps

1. **Form basics**: Title, slug, internal description
2. **Field setup**: Add and configure form fields
3. **Validation rules**: Required fields, format validation
4. **HubSpot integration**: Connect to HubSpot form ID
5. **Consent management**: GDPR and privacy compliance
6. **Success messaging**: Post-submission experience
7. **Footer content**: Additional links and information

#### HubSpot Integration

**Setup Requirements:**

- HubSpot Form ID from your HubSpot account
- Field mapping between CMS and HubSpot
- Lead routing and notification setup
- Analytics and conversion tracking

**Field Mapping Best Practices:**

- Use consistent field names
- Map all required HubSpot fields
- Include lead source tracking
- Set up progressive profiling for returning users

**📸 Screenshot Placeholder: Form builder with field configuration and HubSpot integration settings**

### 7.3 Solutions Management

#### Solution Categories

Organize your products and services:

- **Category name**: Clear, descriptive title
- **Description**: What this category encompasses
- **Icon or image**: Visual representation
- **Related solutions**: Products in this category
- **Content filtering**: Automatically show related content

#### Individual Solutions

Detailed product/service pages:

- **Solution name**: Product or service title
- **Category assignment**: Link to parent category
- **Description**: Comprehensive overview
- **Key features**: Bulleted benefit list
- **Use cases**: When to use this solution
- **Related content**: Articles, case studies, whitepapers

### 7.4 Global Settings

#### Site Configuration

- **Site title**: Overall website name
- **Description**: Default site description for SEO
- **Logo upload**: Site logo for headers and branding
- **Contact information**: General company details
- **Social media**: Company social media profiles

#### SEO Defaults

- **Meta title template**: Default title structure
- **Meta description**: Fallback description
- **Open Graph settings**: Social media sharing
- **Schema markup**: Structured data configuration

**📸 Screenshot Placeholder: Global settings panel with site configuration options**

---

## 8. Workflow and Best Practices

### 8.1 Content Planning and Editorial Calendar

#### Editorial Planning Process

```mermaid
gantt
    title Editorial Calendar Example
    dateFormat  YYYY-MM-DD
    section Content Planning
    Research Phase           :2024-01-01, 7d
    Content Creation        :2024-01-08, 14d
    Review & Editing        :2024-01-15, 7d
    section Production
    Asset Creation          :2024-01-10, 10d
    SEO Optimization        :2024-01-20, 5d
    Final Review           :2024-01-22, 3d
    section Publishing
    Content Publishing      :2024-01-25, 1d
    Social Promotion       :2024-01-25, 7d
    Performance Analysis   :2024-02-01, 7d
```

#### Content Types by Business Goals

**Lead Generation Focus:**

- Whitepapers (gated)
- Ebooks (gated)
- Webinar registrations
- Solution demos

**Thought Leadership:**

- In-depth articles
- Industry analysis
- Expert interviews
- Case studies

**Product Education:**

- How-to guides
- Feature explanations
- Implementation tutorials
- Best practices

**SEO and Discovery:**

- Blog posts
- FAQ content
- Resource libraries
- Comparison guides

### 8.2 SEO Optimization Checklist

#### On-Page SEO Elements

- [ ] **Title tag**: 50-60 characters, includes target keyword
- [ ] **Meta description**: 150-160 characters, compelling summary
- [ ] **Header structure**: Proper H1, H2, H3 hierarchy
- [ ] **URL slug**: Clean, descriptive, includes keyword
- [ ] **Internal linking**: Links to related content
- [ ] **Alt text**: Descriptive text for all images
- [ ] **Content length**: Sufficient depth for topic coverage
- [ ] **Keyword usage**: Natural integration, not keyword stuffing

#### Technical SEO

- [ ] **Mobile responsiveness**: Works on all device sizes
- [ ] **Page speed**: Optimized images and content
- [ ] **Schema markup**: Structured data for search engines
- [ ] **Canonical URLs**: Prevent duplicate content issues

#### Content SEO Strategy

- **Keyword research**: Use tools to find target terms
- **Search intent**: Match content to user goals
- **Content gaps**: Fill missing information in your industry
- **Competitor analysis**: Identify content opportunities
- **Long-tail keywords**: Target specific, less competitive terms

**📸 Screenshot Placeholder: SEO metadata fields with character counters and optimization suggestions**

### 8.3 Image Guidelines and Accessibility

#### Image Specifications

**File Formats:**

- **JPG**: Photographs and complex images
- **PNG**: Graphics with transparency, simple illustrations
- **WebP**: Modern format for better compression (when supported)
- **SVG**: Icons and simple graphics (scalable)

**Size Recommendations:**

- **Hero images**: 1920x1080px (16:9 ratio)
- **Cover images**: 1200x630px (1.91:1 ratio)
- **Thumbnails**: 600x400px (3:2 ratio)
- **Profile photos**: 400x400px (1:1 ratio)

**File Size Limits:**

- **Maximum**: 5MB per image
- **Recommended**: Under 1MB for faster loading
- **Optimization**: Use compression tools before upload

#### Accessibility Standards

**Alt Text Best Practices:**

- Describe the image content and context
- Keep under 125 characters
- Don't use "image of" or "picture of"
- Include relevant keywords naturally
- For decorative images, use empty alt text

**Example Alt Text:**

- ❌ "Image of a graph"
- ✅ "Bar chart showing 40% increase in website traffic after SEO optimization"

### 8.4 Content Review and Approval Process

#### Review Workflow

```mermaid
stateDiagram-v2
    [*] --> Draft: Content Created
    Draft --> Review: Submit for Review
    Review --> Approved: Content Approved
    Review --> Revisions: Changes Needed
    Revisions --> Review: Resubmit
    Approved --> Published: Publish Content
    Published --> Archive: Content Outdated
    Archive --> Draft: Update Content
```

#### Quality Assurance Checklist

**Content Quality:**

- [ ] **Accuracy**: Facts and data verified
- [ ] **Clarity**: Easy to understand and follow
- [ ] **Completeness**: Covers topic thoroughly
- [ ] **Relevance**: Matches target audience needs
- [ ] **Voice**: Consistent with brand tone

**Technical Quality:**

- [ ] **Links**: All internal and external links work
- [ ] **Images**: Properly sized and optimized
- [ ] **Formatting**: Consistent styling and layout
- [ ] **Mobile**: Displays correctly on mobile devices
- [ ] **SEO**: Metadata and optimization complete

**Legal and Compliance:**

- [ ] **Copyright**: Proper attribution for images and content
- [ ] **Privacy**: GDPR compliance for data collection
- [ ] **Accuracy**: Claims and statistics verified
- [ ] **Permissions**: Rights to use all content and media

**📸 Screenshot Placeholder: Content review interface with approval workflow and comments**

---

## 9. Analytics and Optimization

### 9.1 Understanding Content Performance

#### Key Performance Metrics

**Engagement Metrics:**

- **Page views**: How many people visit your content
- **Time on page**: How long users spend reading
- **Bounce rate**: Percentage who leave immediately
- **Scroll depth**: How far users scroll down the page

**Conversion Metrics:**

- **Form submissions**: Lead generation effectiveness
- **Download rates**: Gated content performance
- **Click-through rates**: CTA and link engagement
- **Email signups**: Newsletter and communication opt-ins

**SEO Metrics:**

- **Search rankings**: Position in search results
- **Organic traffic**: Visitors from search engines
- **Click-through rate**: Search result clicks
- **Featured snippets**: Enhanced search result appearances

### 9.2 Intent-Based Personalization Analytics

#### Personalization Performance

```mermaid
pie title Intent Classification Accuracy
    "High Confidence (>90%)" : 45
    "Medium Confidence (70-90%)" : 35
    "Low Confidence (50-70%)" : 15
    "No Classification (<50%)" : 5
```

**Intent Classification Metrics:**

- **Overall accuracy**: 87% classification success rate
- **High confidence rate**: 92% accuracy for >70% confidence scores
- **Intent distribution**: Most common user intents
- **Personalization engagement**: CTR for targeted content

**Callout Performance:**

- **Impression rate**: How often callouts are shown
- **Click-through rate**: Engagement with callouts
- **Conversion rate**: Actions taken after callout clicks
- **Intent matching**: Effectiveness of intent targeting

**Popup Analytics:**

- **Display frequency**: How often popups appear
- **Dismissal rate**: Users who close without engaging
- **Engagement rate**: Users who interact with content
- **Session impact**: Effect on overall user experience

### 9.3 Content Recommendations and Insights

#### Content Gap Analysis

- **Search queries**: What users are looking for but not finding
- **Low-performing content**: Pages with high bounce rates
- **Missing topics**: Subjects covered by competitors but not you
- **Optimization opportunities**: Content that could rank higher

#### Content Performance Optimization

**High-Performing Content:**

- **Amplify**: Promote successful content more broadly
- **Replicate**: Create similar content on related topics
- **Update**: Refresh with new information and data
- **Cross-link**: Connect to other relevant content

**Low-Performing Content:**

- **Analyze**: Understand why content isn't performing
- **Improve**: Enhance SEO, readability, or value proposition
- **Promote**: Increase visibility through other channels
- **Retire**: Remove or redirect outdated content

**Content Refresh Strategy:**

- **Quarterly reviews**: Regular performance analysis
- **Seasonal updates**: Timely and relevant information
- **Data updates**: Refresh statistics and examples
- **SEO improvements**: Optimize for new keyword opportunities

**📸 Screenshot Placeholder: Analytics dashboard showing content performance metrics and trends**

---

## 10. Troubleshooting and Support

### 10.1 Common Issues and Solutions

#### Content Publishing Issues

**Problem**: Content not appearing on website
**Solutions:**

1. Check if content is published (not just saved)
2. Verify slug doesn't conflict with existing pages
3. Ensure all required fields are completed
4. Check if content is scheduled for future publication
5. Clear browser cache and refresh

**Problem**: Images not displaying correctly
**Solutions:**

1. Verify image file size is under 5MB
2. Check that alt text is provided
3. Ensure image format is supported (JPG, PNG, WebP)
4. Re-upload image if file appears corrupted
5. Check image permissions and access

**Problem**: Forms not submitting to HubSpot
**Solutions:**

1. Verify HubSpot Form ID is correct
2. Check field mapping between form and HubSpot
3. Ensure all required fields are included
4. Test form submission in incognito/private browser
5. Contact technical support for API connection issues

#### Performance and Loading Issues

**Problem**: Studio running slowly
**Solutions:**

1. Clear browser cache and cookies
2. Disable browser extensions temporarily
3. Use Chrome or Firefox for best compatibility
4. Check internet connection stability
5. Close unnecessary browser tabs

**Problem**: Images taking too long to upload
**Solutions:**

1. Compress images before uploading
2. Check file size (keep under 1MB when possible)
3. Use JPG format for photographs
4. Verify stable internet connection
5. Try uploading one image at a time

#### Personalization and Intent Issues

**Problem**: Personalization not working correctly
**Solutions:**

1. Check intent training text for accuracy
2. Verify callouts are active and properly configured
3. Test with different search queries
4. Clear localStorage and cookies
5. Check confidence threshold settings (70% minimum)

### 10.2 Browser Compatibility and Technical Requirements

#### Supported Browsers

- **Chrome**: Version 90+ (recommended)
- **Firefox**: Version 88+
- **Safari**: Version 14+
- **Edge**: Version 90+

#### System Requirements

- **Internet connection**: Stable broadband recommended
- **RAM**: 4GB minimum, 8GB recommended
- **Screen resolution**: 1280x720 minimum
- **JavaScript**: Must be enabled

#### Browser Settings

- **Cookies**: Must be enabled for login and content saving
- **Local storage**: Required for draft saving and preferences
- **Pop-up blocker**: Disable for studio domain
- **Ad blockers**: May interfere with preview functionality

### 10.3 Keyboard Shortcuts and Productivity Tips

#### Essential Shortcuts

- **Save**: `Ctrl+S` (Windows) / `Cmd+S` (Mac)
- **Publish**: `Ctrl+Alt+P` (Windows) / `Cmd+Option+P` (Mac)
- **Undo**: `Ctrl+Z` (Windows) / `Cmd+Z` (Mac)
- **Redo**: `Ctrl+Y` (Windows) / `Cmd+Shift+Z` (Mac)
- **Find**: `Ctrl+F` (Windows) / `Cmd+F` (Mac)

#### Rich Text Editor Shortcuts

- **Bold**: `Ctrl+B` (Windows) / `Cmd+B` (Mac)
- **Italic**: `Ctrl+I` (Windows) / `Cmd+I` (Mac)
- **Link**: `Ctrl+K` (Windows) / `Cmd+K` (Mac)
- **Heading 2**: `Ctrl+Alt+2` (Windows) / `Cmd+Option+2` (Mac)
- **Bullet list**: `Ctrl+Shift+8` (Windows) / `Cmd+Shift+8` (Mac)

#### Productivity Tips

1. **Save frequently**: Use auto-save but manually save important changes
2. **Use templates**: Create content templates for consistent formatting
3. **Batch similar tasks**: Upload all images at once, write all copy together
4. **Preview regularly**: Check how content looks on the actual website
5. **Organize workspace**: Keep related tabs open, close unnecessary windows

### 10.4 Getting Help and Support

#### Documentation Resources

- **This guide**: Comprehensive content editor documentation
- **Sanity documentation**: Official Sanity Studio help
- **Video tutorials**: Step-by-step walkthroughs
- **FAQ section**: Common questions and answers

#### Technical Support Contacts

- **Primary contact**: [Insert support email/phone]
- **Emergency contact**: [Insert emergency contact info]
- **Business hours**: [Insert support hours and timezone]
- **Response time**: [Insert typical response time]

#### Self-Service Options

- **Status page**: Check for system-wide issues
- **Community forums**: User community discussions
- **Knowledge base**: Searchable help articles
- **Video library**: Tutorial and training videos

#### Escalation Process

1. **Try self-service**: Check this guide and knowledge base
2. **Document issue**: Screenshot problem and note steps taken
3. **Contact support**: Provide detailed description and screenshots
4. **Follow up**: Check on ticket status if no response within expected time
5. **Escalate**: Request manager involvement for urgent issues

**Support Ticket Template:**

```
Subject: [Brief description of issue]

Issue Description:
[Detailed explanation of what's happening]

Steps to Reproduce:
1. [Step one]
2. [Step two]
3. [Step three]

Expected Behavior:
[What should happen]

Actual Behavior:
[What is actually happening]

Browser/System Info:
[Browser version, operating system]

Screenshots:
[Attach relevant screenshots]

Urgency Level:
[Low/Medium/High/Critical]
```

---

## Appendix: Quick Reference

### Content Type Cheat Sheet

| Content Type   | Primary Use             | Required Fields                        | Optional Features |
| -------------- | ----------------------- | -------------------------------------- | ----------------- |
| **Page**       | Website structure       | Name, slug, components                 | SEO metadata      |
| **Article**    | Blog posts, news        | Title, content, author, image          | Gating, tags      |
| **Collateral** | Marketing PDFs          | Title, description, file, image        | Gating            |
| **Whitepaper** | Thought leadership      | Title, content, file, image            | Page count        |
| **Ebook**      | Educational guides      | Title, chapters, file, image           | Reading time      |
| **Case Study** | Success stories         | Customer, challenge, solution, results | Metrics           |
| **Webinar**    | Educational events      | Title, date, speakers, registration    | Recording         |
| **Event**      | Physical/virtual events | Title, date, location, agenda          | Speakers          |

### Personalization Quick Reference

| Element     | Purpose                  | Key Settings                        |
| ----------- | ------------------------ | ----------------------------------- |
| **Intent**  | User goal classification | Training text, confidence threshold |
| **Callout** | Conversion-focused CTA   | Intent targeting, priority, design  |
| **Popup**   | Educational content      | Timing, frequency, intent matching  |
| **Summary** | Enhanced search results  | Templates, triggers, response types |

### SEO Checklist

- [ ] Title tag (50-60 characters)
- [ ] Meta description (150-160 characters)
- [ ] H1 headline (one per page)
- [ ] H2/H3 structure (hierarchical)
- [ ] Alt text for images
- [ ] Internal links (3-5 per page)
- [ ] URL slug (clean, descriptive)
- [ ] Mobile responsiveness

---

**Document Version**: 1.0
**Last Updated**: [Current Date]
**Next Review**: [Date + 3 months]

For questions about this documentation or the CMS system, please contact the support team using the information provided in Section 10.4.
