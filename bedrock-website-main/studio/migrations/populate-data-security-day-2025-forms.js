// Migration script to populate Data Security Day 2025 forms
// Run with: sanity exec migrations/populate-data-security-day-2025-forms.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Data Security Day 2025 Share Form Configuration
const shareFormData = {
  _type: 'form',
  title: 'Data Security Day 2025 Share',
  slug: {
    _type: 'slug',
    current: 'data-security-day-2025-share'
  },
  hubspotFormId: 'acfa606e-b485-4462-b49e-609a1228227c',
  footer: 'Share your video submission for Data Security Day 2025',
  enableConsent: false,
  fields: [
    {
      _key: 'firstname',
      _type: 'formField',
      name: 'firstname',
      label: 'First name',
      fieldType: 'text',
      required: false,
      placeholder: 'Enter your first name'
    },
    {
      _key: 'lastname',
      _type: 'formField',
      name: 'lastname',
      label: 'Last name',
      fieldType: 'text',
      required: false,
      placeholder: 'Enter your last name'
    },
    {
      _key: 'email',
      _type: 'formField',
      name: 'email',
      label: 'Your Email',
      fieldType: 'email',
      required: true,
      requiredMessage: 'Your email is required',
      placeholder: 'Enter your email address'
    },
    {
      _key: 'videoUpload',
      _type: 'formField',
      name: 'share_your_video_for_data_security_day_25__video___data_security_day_25_',
      label: 'Share Your Video',
      fieldType: 'file',
      required: false,
      acceptedFileTypes: ['.mp4', '.mov', '.mpeg4', '.m4v', 'video/mp4', 'video/quicktime', 'video/x-msvideo'],
      maxFileSize: 100, // 100MB
      allowMultiple: false,
      placeholder: '90 seconds or less, mp4, mov, mpeg4, and m4v format, 100mb max'
    }
  ]
}

// Data Security Day 2025 Nominate Form Configuration
const nominateFormData = {
  _type: 'form',
  title: 'Data Security Day 2025 Nominate',
  slug: {
    _type: 'slug',
    current: 'data-security-day-2025-nominate'
  },
  hubspotFormId: '82a77873-ad4d-46a3-b8fa-1577ee06dc4e',
  footer: 'Nominate someone for Data Security Day 2025 recognition',
  enableConsent: false,
  fields: [
    {
      _key: 'nomineeFirstName',
      _type: 'formField',
      name: 'first_name_of_nominee__data_security_day_25_',
      label: 'First Name of Nominee',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Nominee first name is required',
      placeholder: 'Enter nominee first name'
    },
    {
      _key: 'nomineeLastName',
      _type: 'formField',
      name: 'last_name_of_nominee__data_security_day_25_',
      label: 'Last Name of Nominee',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Nominee last name is required',
      placeholder: 'Enter nominee last name'
    },
    {
      _key: 'nomineeCompany',
      _type: 'formField',
      name: 'company_of_nominee__data_security_day_25_',
      label: 'Company of Nominee',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Nominee company is required',
      placeholder: 'Enter nominee company'
    },
    {
      _key: 'nomineeTitle',
      _type: 'formField',
      name: 'title_of_nominee__data_security_day_25___cloned_',
      label: 'Title of Nominee',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Nominee title is required',
      placeholder: 'Enter nominee job title'
    },
    {
      _key: 'nomineeEmail',
      _type: 'formField',
      name: 'email_of_nominee__data_security_day_25_',
      label: 'Email of Nominee',
      fieldType: 'email',
      required: true,
      requiredMessage: 'Nominee email is required',
      placeholder: 'Enter nominee email address'
    },
    {
      _key: 'nomineeLinkedIn',
      _type: 'formField',
      name: 'linkedin_profile_of_nominee__data_security_day_25_',
      label: 'Their LinkedIn Profile',
      fieldType: 'url',
      required: false,
      placeholder: 'Enter nominee LinkedIn profile URL'
    },
    {
      _key: 'category',
      _type: 'formField',
      name: 'category__data_security_day_25_',
      label: 'Select A Category',
      fieldType: 'radio',
      required: true,
      requiredMessage: 'Please select a category',
      orientation: 'horizontal',
      options: [
        {
          _key: 'dataSecurityHero',
          label: 'Data Security Hero',
          value: 'Data Security Hero'
        },
        {
          _key: 'dataGovernanceHero',
          label: 'Data Governance Hero',
          value: 'Data Governance Hero'
        },
        {
          _key: 'dataManagementHero',
          label: 'Data Management Hero',
          value: 'Data Management Hero'
        }
      ]
    },
    {
      _key: 'videoNomination',
      _type: 'formField',
      name: 'why_should_your_nominee_be_considered__video___data_security_day_25_',
      label: 'Video Nomination',
      fieldType: 'file',
      required: false,
      description: '[90 seconds or less, mp4, mov, mpeg4, and m4v format, 100mb max]',
      acceptedFileTypes: ['.mp4', '.mov', '.mpeg4', '.m4v', 'video/mp4', 'video/quicktime', 'video/x-msvideo'],
      maxFileSize: 100, // 100MB
      allowMultiple: true
    },
    {
      _key: 'writtenNomination',
      _type: 'formField',
      name: 'why_should_your_nominee_be_considered__written___data_security_day_25___cloned_',
      label: 'Written Nomination',
      fieldType: 'textarea',
      required: false,
      description: '[250 words or less]',
      placeholder: 'Tell us why your nominee should be considered...',
      rows: 6
    },
    {
      _key: 'nomineeAwareness',
      _type: 'formField',
      name: 'is_the_nominee_aware_you_are_nominating_them___data_security_day_25_',
      label: 'Is the nominee aware you are nominating them?',
      fieldType: 'radio',
      required: true,
      requiredMessage: 'Please let us know if the nominee is aware',
      orientation: 'vertical',
      options: [
        {
          _key: 'aware',
          label: 'Yes - great we will contact them to acknowledge their entry',
          value: 'Yes'
        },
        {
          _key: 'notAware',
          label: 'No - please let them know right away as we will be reaching out to confirm their entry',
          value: 'No'
        }
      ]
    },
    {
      _key: 'yourFirstName',
      _type: 'formField',
      name: 'firstname',
      label: 'Your First name',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Your first name is required',
      placeholder: 'Enter your first name'
    },
    {
      _key: 'yourLastName',
      _type: 'formField',
      name: 'lastname',
      label: 'Your Last name',
      fieldType: 'text',
      required: true,
      requiredMessage: 'Your last name is required',
      placeholder: 'Enter your last name'
    },
    {
      _key: 'yourEmail',
      _type: 'formField',
      name: 'email',
      label: 'Your Email',
      fieldType: 'email',
      required: true,
      requiredMessage: 'Your email is required',
      placeholder: 'Enter your email address'
    }
  ]
}

// Helper function to create a form
async function createForm(formData, formName) {
  try {
    console.log(`📋 Creating ${formName}...`)
    
    const form = await client.create(formData)
    
    console.log(`✅ Created form: ${form.title}`)
    console.log(`   └── Form ID: ${form._id}`)
    console.log(`   └── Slug: ${form.slug.current}`)
    console.log(`   └── HubSpot Form ID: ${form.hubspotFormId}`)
    console.log(`   └── Fields: ${form.fields.length}`)
    
    // Log field summary
    console.log(`   └── Field Types:`)
    const fieldTypeCounts = form.fields.reduce((acc, field) => {
      acc[field.fieldType] = (acc[field.fieldType] || 0) + 1
      return acc
    }, {})
    
    Object.entries(fieldTypeCounts).forEach(([type, count]) => {
      console.log(`       └── ${type}: ${count}`)
    })
    
    return form
    
  } catch (error) {
    console.error(`❌ Error creating ${formName}:`, error)
    throw error
  }
}

async function populateDataSecurityDay2025Forms() {
  try {
    console.log('🚀 Creating Data Security Day 2025 forms...')
    console.log('')

    // Create Share form
    const shareForm = await createForm(shareFormData, 'Data Security Day 2025 Share Form')
    console.log('')

    // Create Nominate form  
    const nominateForm = await createForm(nominateFormData, 'Data Security Day 2025 Nominate Form')
    console.log('')

    console.log('✅ Data Security Day 2025 forms created successfully!')
    console.log('')
    console.log('📊 Summary:')
    console.log(`   └── Share Form: ${shareForm.title}`)
    console.log(`       └── Fields: ${shareForm.fields.length}`)
    console.log(`       └── URL: /forms/${shareForm.slug.current}`)
    console.log(`   └── Nominate Form: ${nominateForm.title}`)
    console.log(`       └── Fields: ${nominateForm.fields.length}`)
    console.log(`       └── URL: /forms/${nominateForm.slug.current}`)
    console.log('')

    console.log('🎯 Form Field Details:')
    console.log('')
    console.log('📋 Share Form Fields:')
    shareForm.fields.forEach((field, index) => {
      const requiredText = field.required ? ' (required)' : ' (optional)'
      console.log(`   ${index + 1}. ${field.label}${requiredText}`)
      console.log(`      └── Type: ${field.fieldType}`)
      console.log(`      └── Name: ${field.name}`)
      if (field.acceptedFileTypes) {
        console.log(`      └── File Types: ${field.acceptedFileTypes.join(', ')}`)
        console.log(`      └── Max Size: ${field.maxFileSize}MB`)
      }
    })
    
    console.log('')
    console.log('📋 Nominate Form Fields:')
    nominateForm.fields.forEach((field, index) => {
      const requiredText = field.required ? ' (required)' : ' (optional)'
      console.log(`   ${index + 1}. ${field.label}${requiredText}`)
      console.log(`      └── Type: ${field.fieldType}`)
      console.log(`      └── Name: ${field.name}`)
      if (field.options) {
        console.log(`      └── Options: ${field.options.length} (${field.orientation || 'vertical'})`)
      }
      if (field.acceptedFileTypes) {
        console.log(`      └── File Types: ${field.acceptedFileTypes.join(', ')}`)
        console.log(`      └── Max Size: ${field.maxFileSize}MB`)
      }
      if (field.rows) {
        console.log(`      └── Rows: ${field.rows}`)
      }
    })

    return { shareForm, nominateForm }

  } catch (error) {
    console.error('❌ Error creating Data Security Day 2025 forms:', error)
    throw error
  }
}

// Function to rollback/cleanup forms if needed
async function rollbackForms() {
  try {
    console.log('🔄 Rolling back Data Security Day 2025 forms...')
    
    // Find and delete existing forms
    const existingForms = await client.fetch(`*[_type == "form" && slug.current in ["data-security-day-2025-share", "data-security-day-2025-nominate"]]`)
    
    for (const form of existingForms) {
      await client.delete(form._id)
      console.log(`🗑️ Deleted form: ${form.title}`)
    }
    
    console.log('✅ Rollback completed')
    
  } catch (error) {
    console.error('❌ Error during rollback:', error)
    throw error
  }
}

// Run the migration
const args = process.argv.slice(2)
const shouldRollback = args.includes('--rollback')

if (shouldRollback) {
  rollbackForms()
    .then(() => {
      console.log('🎉 Rollback completed successfully!')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Rollback failed:', error)
      process.exit(1)
    })
} else {
  populateDataSecurityDay2025Forms()
    .then((forms) => {
      console.log('')
      console.log('🎉 Data Security Day 2025 forms population completed successfully!')
      console.log('')
      console.log('💡 Next steps:')
      console.log('   1. Verify forms appear correctly in Sanity Studio')
      console.log('   2. Test form integration in the frontend')
      console.log('   3. Verify HubSpot field mappings are working')
      console.log('   4. Test all new field types (radio, file upload, textarea)')
      console.log('   5. Add forms to relevant pages/resources')
      console.log('')
      console.log('🌐 Form URLs:')
      console.log(`   Share: /forms/${forms.shareForm.slug.current}`)
      console.log(`   Nominate: /forms/${forms.nominateForm.slug.current}`)
      console.log('')
      console.log('🔄 To rollback: sanity exec migrations/populate-data-security-day-2025-forms.js --rollback --with-user-token')
      process.exit(0)
    })
    .catch((error) => {
      console.error('💥 Population failed:', error)
      console.error('')
      console.error('🔄 You can rollback with: sanity exec migrations/populate-data-security-day-2025-forms.js --rollback --with-user-token')
      process.exit(1)
    })
}