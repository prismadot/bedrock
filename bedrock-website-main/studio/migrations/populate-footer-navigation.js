// Migration script to populate footer navigation data
// Run with: sanity exec migrations/populate-footer-navigation.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Define the footer navigation structure
const footerNavigationData = {
  navigation: [
    {
      _key: 'platform',
      title: 'Platform',
      subcategories: [
        {
          _key: 'main',
          title: 'Main',
          links: [
            {
              _key: 'platform-overview',
              text: 'Platform Overview',
              linkType: 'href',
              href: 'https://bedrock.security/platform-overview',
              openInNewTab: false,
            },
            {
              _key: 'metadata-lake',
              text: 'Metadata Lake',
              linkType: 'href',
              href: 'https://bedrock.security/metadata-lake',
              openInNewTab: false,
            },
            {
              _key: 'graph-api',
              text: 'Graph API',
              linkType: 'href',
              href: 'https://bedrock.security/graph-api',
              openInNewTab: false,
            },
            {
              _key: 'use-cases',
              text: 'Use Cases',
              linkType: 'href',
              href: 'https://bedrock.security/use-cases',
              openInNewTab: false,
            },
            {
              _key: '3rd-party-integration',
              text: '3rd-party Integration',
              linkType: 'href',
              href: 'https://bedrock.security/3rd-party-integration',
              openInNewTab: false,
            },
          ],
        },
        {
          _key: 'features',
          title: 'Features',
          links: [
            {
              _key: 'integrations',
              text: 'Integrations',
              linkType: 'href',
              href: 'https://bedrock.security/integrations',
              openInNewTab: false,
            },
            {
              _key: 'workflow',
              text: 'Workflow',
              linkType: 'href',
              href: 'https://bedrock.security/workflow',
              openInNewTab: false,
            },
            {
              _key: 'event-management',
              text: 'Event Management',
              linkType: 'href',
              href: 'https://bedrock.security/event-management',
              openInNewTab: false,
            },
            {
              _key: 'security',
              text: 'Security',
              linkType: 'href',
              href: 'https://bedrock.security/security',
              openInNewTab: false,
            },
          ],
        },
      ],
    },
    {
      _key: 'solutions',
      title: 'Solutions',
      subcategories: [
        {
          _key: 'by-technology',
          title: 'By Technology',
          links: [
            {
              _key: 'saas',
              text: 'SaaS',
              linkType: 'href',
              href: 'https://bedrock.security/saas',
              openInNewTab: false,
            },
            {
              _key: 'paas',
              text: 'PaaS',
              linkType: 'href',
              href: 'https://bedrock.security/paas',
              openInNewTab: false,
            },
            {
              _key: 'iaas',
              text: 'IaaS',
              linkType: 'href',
              href: 'https://bedrock.security/iaas',
              openInNewTab: false,
            },
          ],
        },
        {
          _key: 'by-industry',
          title: 'By Industry',
          links: [
            {
              _key: 'biotech',
              text: 'Biotech',
              linkType: 'href',
              href: 'https://bedrock.security/biotech',
              openInNewTab: false,
            },
            {
              _key: 'finance',
              text: 'Finance',
              linkType: 'href',
              href: 'https://bedrock.security/finance',
              openInNewTab: false,
            },
            {
              _key: 'healthcare',
              text: 'Healthcare',
              linkType: 'href',
              href: 'https://bedrock.security/healthcare',
              openInNewTab: false,
            },
            {
              _key: 'media-entertainment',
              text: 'Media & Entertainment',
              linkType: 'href',
              href: 'https://bedrock.security/media-entertainment',
              openInNewTab: false,
            },
            {
              _key: 'retail',
              text: 'Retail',
              linkType: 'href',
              href: 'https://bedrock.security/retail',
              openInNewTab: false,
            },
            {
              _key: 'technology',
              text: 'Technology',
              linkType: 'href',
              href: 'https://bedrock.security/technology',
              openInNewTab: false,
            },
          ],
        },
        {
          _key: 'by-use-case',
          title: 'By Use Case',
          links: [
            {
              _key: 'data-contextualization',
              text: 'Data Contextualization',
              linkType: 'href',
              href: 'https://bedrock.security/data-contextualization',
              openInNewTab: false,
            },
            {
              _key: 'data-discovery-classification',
              text: 'Data Discovery & Classification',
              linkType: 'href',
              href: 'https://bedrock.security/data-discovery-classification',
              openInNewTab: false,
            },
            {
              _key: 'data-entitlement-access-review',
              text: 'Data Entitlement Access Review',
              linkType: 'href',
              href: 'https://bedrock.security/data-entitlement-access-review',
              openInNewTab: false,
            },
            {
              _key: 'data-lineage',
              text: 'Data Lineage',
              linkType: 'href',
              href: 'https://bedrock.security/data-lineage',
              openInNewTab: false,
            },
            {
              _key: 'data-movement-access',
              text: 'Data Movement & Access',
              linkType: 'href',
              href: 'https://bedrock.security/data-movement-access',
              openInNewTab: false,
            },
            {
              _key: 'data-vulnerability-exposure-management',
              text: 'Data Vulnerability & Exposure Management',
              linkType: 'href',
              href: 'https://bedrock.security/data-vulnerability-exposure-management',
              openInNewTab: false,
            },
          ],
        },
        {
          _key: 'by-initiative',
          title: 'By Initiative',
          links: [
            {
              _key: 'data-access-governance',
              text: 'Data Access & Governance',
              linkType: 'href',
              href: 'https://bedrock.security/data-access-governance',
              openInNewTab: false,
            },
            {
              _key: 'data-compliance',
              text: 'Data Compliance',
              linkType: 'href',
              href: 'https://bedrock.security/data-compliance',
              openInNewTab: false,
            },
            {
              _key: 'dspm',
              text: 'DSPM',
              linkType: 'href',
              href: 'https://bedrock.security/dspm',
              openInNewTab: false,
            },
            {
              _key: 'ip-tracking',
              text: 'IP Tracking',
              linkType: 'href',
              href: 'https://bedrock.security/ip-tracking',
              openInNewTab: false,
            },
            {
              _key: 'genai-llm-data-control',
              text: 'GenAI LLM Data Control',
              linkType: 'href',
              href: 'https://bedrock.security/genai-llm-data-control',
              openInNewTab: false,
            },
            {
              _key: 'post-breach-forensics',
              text: 'Post Breach Forensics',
              linkType: 'href',
              href: 'https://bedrock.security/post-breach-forensics',
              openInNewTab: false,
            },
          ],
        },
      ],
    },
    {
      _key: 'resources',
      title: 'Resources',
      subcategories: [
        {
          _key: 'content',
          title: 'Content',
          links: [
            {
              _key: 'resources-library',
              text: 'Resources Library',
              linkType: 'href',
              href: 'https://bedrock.security/resources-library',
              openInNewTab: false,
            },
            {
              _key: 'events',
              text: 'Events',
              linkType: 'href',
              href: 'https://bedrock.security/events',
              openInNewTab: false,
            },
            {
              _key: 'webinars',
              text: 'Webinars',
              linkType: 'href',
              href: 'https://bedrock.security/webinars',
              openInNewTab: false,
            },
            {
              _key: 'blogs',
              text: 'Blogs',
              linkType: 'href',
              href: 'https://bedrock.security/blogs',
              openInNewTab: false,
            },
            {
              _key: 'news',
              text: 'News',
              linkType: 'href',
              href: 'https://bedrock.security/news',
              openInNewTab: false,
            },
          ],
        },
        {
          _key: 'company',
          title: 'Company',
          links: [
            {
              _key: 'who-we-are',
              text: 'Who We Are',
              linkType: 'href',
              href: 'https://bedrock.security/who-we-are',
              openInNewTab: false,
            },
            {
              _key: 'data-security-101',
              text: 'Data Security 101',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-101',
              openInNewTab: false,
            },
            {
              _key: 'bedrock-free-for-snowflake',
              text: 'Bedrock Free for Snowflake',
              linkType: 'href',
              href: 'https://bedrock.security/bedrock-free-for-snowflake',
              openInNewTab: false,
            },
            {
              _key: 'metadata-lake-resources',
              text: 'Metadata Lake Resources',
              linkType: 'href',
              href: 'https://bedrock.security/metadata-lake-resources',
              openInNewTab: false,
            },
            {
              _key: 'contact',
              text: 'Contact',
              linkType: 'href',
              href: 'https://bedrock.security/contact',
              openInNewTab: false,
            },
          ],
        },
      ],
    },
  ],
  social: [
    {
      _key: 'twitter',
      platform: 'twitter',
      url: 'https://twitter.com/bedrockSecIO',
    },
    {
      _key: 'linkedin',
      platform: 'linkedin',
      url: 'https://linkedin.com/company/bedrock-security',
    },
    {
      _key: 'github',
      platform: 'github',
      url: 'https://github.com/bedrock-security',
    },
  ],
  legal: [
    {
      _key: 'privacy',
      text: 'Privacy Policy',
      linkType: 'href',
      href: 'https://bedrock.security/privacy',
      openInNewTab: false,
    },
    {
      _key: 'terms',
      text: 'Terms of Service',
      linkType: 'href',
      href: 'https://bedrock.security/terms',
      openInNewTab: false,
    },
  ],
}

async function populateFooterNavigation() {
  try {
    console.log('🚀 Starting footer navigation population...')

    // Check if settings document exists
    const settings = await client.fetch(`*[_type == "settings"][0]`)

    if (!settings) {
      console.error('❌ Settings document not found. Please create a settings document first.')
      return
    }

    console.log('📄 Settings document found:', settings._id)

    // Patch the settings document with footer navigation data
    const result = await client
      .patch(settings._id)
      .setIfMissing({footer: {}})
      .set({
        'footer.navigation': footerNavigationData.navigation,
        'footer.social': footerNavigationData.social,
        'footer.legal': footerNavigationData.legal,
      })
      .commit()

    console.log('✅ Footer navigation populated successfully!')
    console.log('📊 Updated document:', result._id)
    console.log('🔗 Navigation sections:', footerNavigationData.navigation.length)
    console.log('📱 Social links:', footerNavigationData.social.length)
    console.log('⚖️ Legal links:', footerNavigationData.legal.length)
  } catch (error) {
    console.error('❌ Error populating footer navigation:', error)
    throw error
  }
}

// Run the migration
populateFooterNavigation()
  .then(() => {
    console.log('🎉 Migration completed successfully!')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
