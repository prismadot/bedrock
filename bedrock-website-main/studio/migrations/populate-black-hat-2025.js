// Migration script to populate Black Hat 2025 multi-event using unified event schema
// Run with: sanity exec migrations/populate-black-hat-2025.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Black Hat 2025 Unified Event Data
const blackHatEventData = {
  _type: 'event',
  
  // Basic Content
  title: 'Black Hat 2025',
  slug: {
    _type: 'slug',
    current: 'black-hat-2025'
  },
  excerpt: 'Bedrock Security is breaking all the rules at Black Hat 2025. Meet with our executive team and find out how our platform can help you accelerate your security transformation while minimizing risk.',
  
  // Event Structure - Multi Event
  eventStructure: 'multi',
  multiEventCategory: 'conference',
  
  // Event Details
  eventDate: '2025-08-06T08:00:00Z',
  endDate: '2025-08-09T18:00:00Z',
  location: {
    type: 'in-person',
    venue: 'Mandalay Bay Convention Center',
    address: '3950 S Las Vegas Blvd',
    city: 'Las Vegas',
    country: 'United States'
  },
  
  // Publishing
  publishedAt: new Date().toISOString(),
  tags: ['conference', 'cybersecurity', 'black hat', 'las vegas', '2025'],
  
  // Sub-Events (nested objects in unified schema)
  subEvents: [
    {
      title: 'Rethink Data Governance in an AI World with George Gerchow',
      slug: 'rethink-data-governance-ai-world-george-gerchow',
      excerpt: 'Data governance is experiencing a massive paradigm shift, with far-reaching legal and business implications. This session with George Gerchow, Chief Security Officer at Bedrock Security is a call to rethink data governance, not as mere documentation, but as a dynamic control surface for AI.',
      eventType: 'talk',
      eventDate: '2025-08-06T19:00:00Z', // Wednesday, August 6, 2025 from 12:00-1:30PM PDT
      endDate: '2025-08-06T20:30:00Z',
      location: {
        type: 'in-person',
        venue: 'The W Las Vegas',
        address: 'Las Vegas, NV',
        city: 'Las Vegas',
        country: 'United States'
      },
      isGated: true,
      agenda: [
        {
          time: '12:00 PM',
          title: 'Welcome & Introduction',
          description: 'Opening remarks and session overview'
        },
        {
          time: '12:15 PM',
          title: 'Rethinking Data Governance in the AI Era',
          description: 'Main presentation by George Gerchow on modern data governance approaches'
        },
        {
          time: '1:00 PM',
          title: 'Q&A Session',
          description: 'Interactive discussion and audience questions'
        },
        {
          time: '1:30 PM',
          title: 'Networking & Wrap-up',
          description: 'Closing remarks and networking opportunity'
        }
      ]
    },
    {
      title: 'Greylock / Bedrock CXO Networking Event at Black Hat 2025',
      slug: 'greylock-bedrock-cxo-networking-black-hat-2025',
      excerpt: 'Join Greylock, the industry leading investor in cybersecurity and Bedrock Security, the industry leader in data security, along with other innovators for an evening of executive networking.',
      eventType: 'networking',
      eventDate: '2025-08-06T23:30:00Z', // Wednesday, August 6, 2025 from 4:30-7:00PM PDT
      endDate: '2025-08-07T02:00:00Z',
      location: {
        type: 'in-person',
        venue: 'Four Seasons Hotel Las Vegas',
        address: '3960 S Las Vegas Blvd',
        city: 'Las Vegas',
        country: 'United States'
      },
      isGated: true,
      agenda: [
        {
          time: '4:30 PM',
          title: 'Registration & Welcome Reception',
          description: 'Check-in and welcome drinks'
        },
        {
          time: '5:00 PM',
          title: 'Executive Networking',
          description: 'Structured networking session with industry leaders'
        },
        {
          time: '6:00 PM',
          title: 'Panel Discussion',
          description: 'CXO insights on cybersecurity trends and challenges'
        },
        {
          time: '6:30 PM',
          title: 'Open Networking & Dinner',
          description: 'Continued networking with refreshments and dinner'
        },
        {
          time: '7:00 PM',
          title: 'Event Conclusion',
          description: 'Closing remarks and farewell'
        }
      ]
    },
    {
      title: 'Happy AI Hour (co-sponsored with Edge Delta)',
      slug: 'happy-ai-hour-edge-delta-black-hat-2025',
      excerpt: 'Join Bedrock Security and Edge Delta for this invite-only event',
      eventType: 'social',
      eventDate: '2025-08-07T01:00:00Z', // Wednesday, August 6, 2025 from 6:00-8:00PM PDT
      endDate: '2025-08-07T03:00:00Z',
      location: {
        type: 'in-person',
        venue: 'Blue Ribbon Private Dining Room Cosmopolitan',
        address: '3708 S Las Vegas Blvd',
        city: 'Las Vegas',
        country: 'United States'
      },
      isGated: true,
      agenda: [
        {
          time: '6:00 PM',
          title: 'Welcome & Registration',
          description: 'Check-in and welcome cocktails'
        },
        {
          time: '6:30 PM',
          title: 'AI in Cybersecurity Discussion',
          description: 'Informal discussion on AI trends and applications'
        },
        {
          time: '7:00 PM',
          title: 'Networking & Refreshments',
          description: 'Open networking with appetizers and drinks'
        },
        {
          time: '8:00 PM',
          title: 'Event Wrap-up',
          description: 'Final networking and farewell'
        }
      ]
    },
    {
      title: 'Cure Your Data Hangover',
      slug: 'cure-your-data-hangover-black-hat-2025',
      excerpt: 'While other data security companies throw parties to help you forget about your security headlines, we want to discuss security experience designed to help you think clearly. Because real security today demands more than distractions. It calls for hydration, clarity, and cutting-edge protection.',
      eventType: 'workshop',
      eventDate: '2025-08-07T17:00:00Z', // Thursday, August 7, 2025 from 10:00AM-Noon PDT
      endDate: '2025-08-07T19:00:00Z',
      location: {
        type: 'in-person',
        venue: 'Mandalay Bay Convention Center',
        address: '3950 S Las Vegas Blvd',
        city: 'Las Vegas',
        country: 'United States'
      },
      isGated: true,
      agenda: [
        {
          time: '10:00 AM',
          title: 'Welcome & Coffee',
          description: 'Registration and morning refreshments'
        },
        {
          time: '10:15 AM',
          title: 'Data Security Reality Check',
          description: 'Understanding the current state of data security challenges'
        },
        {
          time: '10:45 AM',
          title: 'Hands-on Demo: Bedrock Platform',
          description: 'Interactive demonstration of data security capabilities'
        },
        {
          time: '11:15 AM',
          title: 'Q&A and Discussion',
          description: 'Open discussion on data security best practices'
        },
        {
          time: '11:45 AM',
          title: 'Networking & Closing',
          description: 'Final networking and takeaways'
        }
      ]
    },
    {
      title: 'BarCode We Cyber Event',
      slug: 'barcode-we-cyber-event-black-hat-2025',
      excerpt: 'The long awaited return of the legendary George Gerchow (Bedrock Security) to the BarCode platform. This discussion could range from MFA to Cloud Security to disc golf. Anything goes!',
      eventType: 'podcast',
      eventDate: '2025-08-08T02:35:00Z', // Thursday, August 7, 2025 from 7:35-8:00PM PDT
      endDate: '2025-08-08T03:00:00Z',
      location: {
        type: 'in-person',
        venue: 'BarCode Burgers',
        address: 'Las Vegas, NV',
        city: 'Las Vegas',
        country: 'United States'
      },
      isGated: false,
      agenda: [
        {
          time: '7:35 PM',
          title: 'Live Podcast Recording',
          description: 'BarCode We Cyber live recording with George Gerchow'
        },
        {
          time: '8:00 PM',
          title: 'Meet & Greet',
          description: 'Informal networking and photo opportunities'
        }
      ]
    }
  ],
  
  // Sponsors
  sponsors: [
    {
      name: 'Bedrock Security',
      tier: 'platinum'
    },
    {
      name: 'Greylock Partners',
      tier: 'gold'
    },
    {
      name: 'Edge Delta',
      tier: 'silver'
    }
  ],
  
  // SEO Metadata
  metadata: {
    title: 'Black Hat 2025 - Bedrock Security Events',
    description: 'Join Bedrock Security at Black Hat 2025 in Las Vegas. Attend our executive talks, networking events, and hands-on sessions.',
    ogTitle: 'Black Hat 2025 - Bedrock Security',
    ogDescription: 'Breaking all the rules at Black Hat 2025. Meet our executive team in Las Vegas.',
    noIndex: false
  }
}

// Helper function to create gated forms for sub-events
async function createGatedForm(subEventTitle, subEventSlug) {
  const formData = {
    _type: 'form',
    title: `${subEventTitle} Registration`,
    slug: {
      _type: 'slug',
      current: `${subEventSlug}-registration`
    },
    hubspotFormId: 'black-hat-2025-registration', // Replace with actual HubSpot form ID
    fields: [
      {
        _key: 'firstName',
        type: 'text',
        label: 'First Name',
        required: true,
        placeholder: 'Enter your first name'
      },
      {
        _key: 'lastName',
        type: 'text',
        label: 'Last Name',
        required: true,
        placeholder: 'Enter your last name'
      },
      {
        _key: 'email',
        type: 'email',
        label: 'Business Email',
        required: true,
        placeholder: 'Enter your business email'
      },
      {
        _key: 'company',
        type: 'text',
        label: 'Company',
        required: true,
        placeholder: 'Enter your company name'
      },
      {
        _key: 'jobTitle',
        type: 'text',
        label: 'Job Title',
        required: false,
        placeholder: 'Enter your job title'
      }
    ],
    submitButtonText: 'Register for Event',
    thankYouMessage: `Thank you for registering for ${subEventTitle}! You will receive a confirmation email shortly.`
  }

  try {
    const form = await client.create(formData)
    console.log(`✅ Created gated form: ${form.title}`)
    return form._id
  } catch (error) {
    console.error(`❌ Error creating form for ${subEventTitle}:`, error)
    return null
  }
}

async function populateBlackHat2025() {
  try {
    console.log('🚀 Creating Black Hat 2025 multi-event...')

    // Step 1: Create gated forms for sub-events that need them
    console.log('📋 Creating gated forms for sub-events...')
    const gatedFormIds = {}
    
    for (const subEvent of blackHatEventData.subEvents) {
      if (subEvent.isGated) {
        const formId = await createGatedForm(subEvent.title, subEvent.slug)
        if (formId) {
          gatedFormIds[subEvent.slug] = formId
        }
      }
    }

    // Step 2: Add form references to gated sub-events
    const updatedSubEvents = blackHatEventData.subEvents.map(subEvent => {
      if (subEvent.isGated && gatedFormIds[subEvent.slug]) {
        return {
          ...subEvent,
          gatedForm: {
            _type: 'reference',
            _ref: gatedFormIds[subEvent.slug]
          }
        }
      }
      return subEvent
    })

    // Step 3: Create the unified multi-event
    const eventWithForms = {
      ...blackHatEventData,
      subEvents: updatedSubEvents
    }

    console.log('🎪 Creating Black Hat 2025 unified multi-event...')
    const createdEvent = await client.create(eventWithForms)

    console.log('✅ Black Hat 2025 multi-event created successfully!')
    console.log('📊 Summary:')
    console.log(`   └── Event: ${createdEvent.title}`)
    console.log(`   └── Event ID: ${createdEvent._id}`)
    console.log(`   └── Sub-events: ${createdEvent.subEvents.length}`)
    console.log(`   └── Gated forms created: ${Object.keys(gatedFormIds).length}`)
    console.log(`   └── Event URL: /resources/${createdEvent.slug.current}`)
    
    console.log('\n🎯 Sub-Events Created:')
    createdEvent.subEvents.forEach((subEvent, index) => {
      console.log(`   ${index + 1}. ${subEvent.title}`)
      console.log(`      └── Type: ${subEvent.eventType}`)
      console.log(`      └── Gated: ${subEvent.isGated ? '🔒 Yes' : '🔓 No'}`)
      console.log(`      └── Date: ${new Date(subEvent.eventDate).toLocaleDateString()}`)
    })

    return createdEvent

  } catch (error) {
    console.error('❌ Error creating Black Hat 2025 event:', error)
    throw error
  }
}

// Run the migration
populateBlackHat2025()
  .then((event) => {
    console.log('🎉 Black Hat 2025 population completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Update HubSpot form IDs in the created forms')
    console.log('   2. Upload cover images for the main event and sub-events')
    console.log('   3. Add speaker profile references')
    console.log('   4. Test the multi-event functionality in the frontend')
    console.log(`\n🌐 View your event at: /resources/${event.slug.current}`)
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Population failed:', error)
    process.exit(1)
  })