// Migration script to populate header navigation data
// Run with: sanity exec migrations/populate-header-navigation.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Helper function to convert nested menu structure to header format
function createDropdownSections(submenu, columns = 2) {
  if (!submenu || submenu.length === 0) return []

  // Group submenu items into sections for dropdown
  const sections = []
  
  // For Platform menu - create structured sections
  if (submenu.some(item => item.label === 'Platform Overview')) {
    sections.push({
      _key: 'platform-overview',
      title: 'Platform Overview',
      links: submenu
        .filter(item => ['Platform Overview', 'Metadata Lake', 'Graph API', 'Use Cases', '3rd-party Integration'].includes(item.label))
        .map((item, index) => ({
          _key: `platform-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        }))
    })

    sections.push({
      _key: 'integrations',
      title: 'Integrations',
      links: submenu
        .filter(item => ['Integrations', 'Workflow', 'Event Management', 'Security'].includes(item.label))
        .map((item, index) => ({
          _key: `integration-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        }))
        .filter(link => link.text !== 'Integrations') // Remove parent item
        .concat([{
          _key: 'integrations-main',
          text: 'All Integrations',
          linkType: 'href',
          href: submenu.find(item => item.label === 'Integrations')?.url || 'https://bedrock.security/integrations/',
          openInNewTab: false,
        }])
    })
  }
  // For Solutions menu - create 4 column layout
  else if (submenu.some(item => item.label === 'By Technology')) {
    sections.push({
      _key: 'by-technology',
      title: 'By Technology',
      links: submenu
        .find(item => item.label === 'By Technology')?.submenu?.map((item, index) => ({
          _key: `tech-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        })) || []
    })

    sections.push({
      _key: 'by-use-case',
      title: 'By Use Case',
      links: submenu
        .find(item => item.label === 'By Use Case')?.submenu?.map((item, index) => ({
          _key: `usecase-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        })) || []
    })

    sections.push({
      _key: 'by-industry',
      title: 'By Industry',
      links: submenu
        .find(item => item.label === 'By Industry')?.submenu?.map((item, index) => ({
          _key: `industry-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        })) || []
    })

    sections.push({
      _key: 'by-initiative',
      title: 'By Initiative',
      links: submenu
        .find(item => item.label === 'By Inititiave')?.submenu?.map((item, index) => ({
          _key: `initiative-${index}`,
          text: item.label,
          linkType: 'href',
          href: item.url,
          openInNewTab: false,
        })) || []
    })
  }
  // For Insights menu - single column
  else {
    sections.push({
      _key: 'insights-main',
      title: submenu[0]?.label === 'Resources' ? 'Resources' : 'Insights',
      links: submenu.map((item, index) => ({
        _key: `insight-${index}`,
        text: item.label,
        linkType: 'href',
        href: item.url,
        openInNewTab: false,
      }))
    })
  }

  return sections.filter(section => section.links.length > 0)
}

// Define the header navigation structure based on provided JSON
const headerNavigationData = {
  navigation: [
    {
      _key: 'home',
      title: 'Home',
      hasDropdown: false,
      link: {
        _key: 'home-link',
        text: 'Home',
        linkType: 'href',
        href: 'https://bedrock.security/',
        openInNewTab: false,
      }
    },
    {
      _key: 'platform',
      title: 'Platform',
      hasDropdown: true,
      columns: 2,
      dropdownSections: [
        {
          _key: 'platform-overview',
          title: 'Platform Overview',
          links: [
            {
              _key: 'platform-main',
              text: 'Platform Overview',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-platform/',
              openInNewTab: false,
            },
            {
              _key: 'metadata-lake',
              text: 'Metadata Lake',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-platform/#metadata_lake',
              openInNewTab: false,
            },
            {
              _key: 'graph-api',
              text: 'Graph API',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-platform/#graph_api',
              openInNewTab: false,
            },
            {
              _key: 'use-cases',
              text: 'Use Cases',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-platform/#use_cases',
              openInNewTab: false,
            },
            {
              _key: '3rd-party-integration',
              text: '3rd-party Integration',
              linkType: 'href',
              href: 'https://bedrock.security/data-security-platform/#3rd_party',
              openInNewTab: false,
            },
          ]
        },
        {
          _key: 'integrations',
          title: 'Integrations',
          links: [
            {
              _key: 'integrations-main',
              text: 'All Integrations',
              linkType: 'href',
              href: 'https://bedrock.security/integrations/',
              openInNewTab: false,
            },
            {
              _key: 'workflow',
              text: 'Workflow',
              linkType: 'href',
              href: 'https://bedrock.security/integrations/#workflow',
              openInNewTab: false,
            },
            {
              _key: 'event-management',
              text: 'Event Management',
              linkType: 'href',
              href: 'https://bedrock.security/integrations/#event-management',
              openInNewTab: false,
            },
            {
              _key: 'security',
              text: 'Security',
              linkType: 'href',
              href: 'https://bedrock.security/integrations/#security',
              openInNewTab: false,
            },
          ]
        }
      ]
    },
    {
      _key: 'solutions',
      title: 'Solutions',
      hasDropdown: true,
      columns: 4,
      dropdownSections: [
        {
          _key: 'by-technology',
          title: 'By Technology',
          links: [
            {
              _key: 'saas',
              text: 'SaaS',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/technology/#saas',
              openInNewTab: false,
            },
            {
              _key: 'paas',
              text: 'PaaS',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/technology/#paas',
              openInNewTab: false,
            },
            {
              _key: 'iaas',
              text: 'IaaS',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/technology/#iaas',
              openInNewTab: false,
            },
          ]
        },
        {
          _key: 'by-use-case',
          title: 'By Use Case',
          links: [
            {
              _key: 'data-contextualization',
              text: 'Data Contextualization',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-contextualization/',
              openInNewTab: false,
            },
            {
              _key: 'data-discovery-classification',
              text: 'Data Discovery & Classification',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-discovery-classification/',
              openInNewTab: false,
            },
            {
              _key: 'data-entitlement-access-review',
              text: 'Data Entitlement Access Review',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-entitlement-access-review/',
              openInNewTab: false,
            },
            {
              _key: 'data-lineage',
              text: 'Data Lineage',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-lineage/',
              openInNewTab: false,
            },
            {
              _key: 'data-movement-access',
              text: 'Data Movement & Access',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-movement-access/',
              openInNewTab: false,
            },
            {
              _key: 'data-vulnerability-exposure-management',
              text: 'Data Vulnerability & Exposure Management',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/use-case/data-vulnerability-exposure-management/',
              openInNewTab: false,
            },
          ]
        },
        {
          _key: 'by-industry',
          title: 'By Industry',
          links: [
            {
              _key: 'biotech',
              text: 'Biotech',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/biotech/',
              openInNewTab: false,
            },
            {
              _key: 'finance',
              text: 'Finance',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/finance/',
              openInNewTab: false,
            },
            {
              _key: 'healthcare',
              text: 'Healthcare',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/healthcare/',
              openInNewTab: false,
            },
            {
              _key: 'media-entertainment',
              text: 'Media & Entertainment',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/media/',
              openInNewTab: false,
            },
            {
              _key: 'retail',
              text: 'Retail',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/retail/',
              openInNewTab: false,
            },
            {
              _key: 'technology',
              text: 'Technology',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/industry/tech/',
              openInNewTab: false,
            },
          ]
        },
        {
          _key: 'by-initiative',
          title: 'By Initiative',
          links: [
            {
              _key: 'data-access-governance',
              text: 'Data Access & Governance',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/data-access-and-governance/',
              openInNewTab: false,
            },
            {
              _key: 'data-compliance',
              text: 'Data Compliance',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/data-compliance/',
              openInNewTab: false,
            },
            {
              _key: 'dspm',
              text: 'DSPM',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/dspm/',
              openInNewTab: false,
            },
            {
              _key: 'genai-llm-data-control',
              text: 'GenAI LLM Data Control',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/genai/',
              openInNewTab: false,
            },
            {
              _key: 'ip-tracking',
              text: 'IP Tracking',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/ip-tracking/',
              openInNewTab: false,
            },
            {
              _key: 'post-breach-forensics',
              text: 'Post Breach Forensics',
              linkType: 'href',
              href: 'https://bedrock.security/solutions/initiatives/post-breach-forensics/',
              openInNewTab: false,
            },
          ]
        }
      ]
    },
    {
      _key: 'insights',
      title: 'Insights',
      hasDropdown: true,
      columns: 1,
      dropdownSections: [
        {
          _key: 'insights-main',
          title: 'Resources',
          links: [
            {
              _key: 'insights-main-page',
              text: 'All Insights',
              linkType: 'href',
              href: 'https://bedrock.security/insights/',
              openInNewTab: false,
            },
            {
              _key: 'resources',
              text: 'Resources',
              linkType: 'href',
              href: 'https://bedrock.security/insights/#resources',
              openInNewTab: false,
            },
            {
              _key: 'events',
              text: 'Events',
              linkType: 'href',
              href: 'https://bedrock.security/insights/#events',
              openInNewTab: false,
            },
            {
              _key: 'webinars',
              text: 'Webinars',
              linkType: 'href',
              href: 'https://bedrock.security/insights/#webinars',
              openInNewTab: false,
            },
            {
              _key: 'blogs',
              text: 'Blogs',
              linkType: 'href',
              href: 'https://bedrock.security/insights/#blogs',
              openInNewTab: false,
            },
            {
              _key: 'news',
              text: 'News',
              linkType: 'href',
              href: 'https://bedrock.security/insights/#news',
              openInNewTab: false,
            },
          ]
        }
      ]
    },
    {
      _key: 'who-we-are',
      title: 'Who We Are',
      hasDropdown: false,
      link: {
        _key: 'who-we-are-link',
        text: 'Who We Are',
        linkType: 'href',
        href: 'https://bedrock.security/who-we-are/',
        openInNewTab: false,
      }
    },
    {
      _key: 'data-security-101',
      title: 'Data Security 101',
      hasDropdown: false,
      link: {
        _key: 'data-security-101-link',
        text: 'Data Security 101',
        linkType: 'href',
        href: 'https://bedrock.security/data-security-101/',
        openInNewTab: false,
      }
    }
  ],
  cta: {
    enabled: true,
    text: 'Get a Demo',
    link: {
      _key: 'demo-cta',
      text: 'Get a Demo',
      linkType: 'href',
      href: 'https://bedrock.security/contact/',
      openInNewTab: false,
    },
    style: 'primary'
  },
  search: {
    enabled: true,
    placeholder: 'Search...'
  }
}

async function populateHeaderNavigation() {
  try {
    console.log('🚀 Starting header navigation population...')

    // Check if settings document exists
    const settings = await client.fetch(`*[_type == "settings"][0]`)

    if (!settings) {
      console.error('❌ Settings document not found. Please create a settings document first.')
      return
    }

    console.log('📄 Settings document found:', settings._id)

    // Patch the settings document with header navigation data
    const result = await client
      .patch(settings._id)
      .setIfMissing({header: {}})
      .set({
        'header.navigation': headerNavigationData.navigation,
        'header.cta': headerNavigationData.cta,
        'header.search': headerNavigationData.search,
      })
      .commit()

    console.log('✅ Header navigation populated successfully!')
    console.log('📊 Updated document:', result._id)
    console.log('🔗 Navigation items:', headerNavigationData.navigation.length)
    console.log('📱 CTA enabled:', headerNavigationData.cta.enabled)
    console.log('🔍 Search enabled:', headerNavigationData.search.enabled)
    
    // Log dropdown details
    const dropdownItems = headerNavigationData.navigation.filter(item => item.hasDropdown)
    console.log('📋 Dropdown items:', dropdownItems.length)
    dropdownItems.forEach(item => {
      console.log(`   └── ${item.title}: ${item.columns} columns, ${item.dropdownSections?.length || 0} sections`)
    })
    
  } catch (error) {
    console.error('❌ Error populating header navigation:', error)
    throw error
  }
}

// Run the migration
populateHeaderNavigation()
  .then(() => {
    console.log('🎉 Migration completed successfully!')
    console.log('💡 You can now configure your header navigation in Sanity Studio under Settings → Header')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })