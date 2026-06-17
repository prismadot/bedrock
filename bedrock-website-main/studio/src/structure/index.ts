import {CogIcon, BulbOutlineIcon, DocumentsIcon, UserIcon} from '@sanity/icons'
import type {StructureBuilder, StructureResolver} from 'sanity/structure'
import pluralize from 'pluralize-esm'

/**
 * Custom structure for organizing Sanity Studio content into logical groups:
 * - Content: Pages, Articles, Marketing Materials, Social Proof, Events & Learning
 * - Personalization: Intents, Callouts, Popups for AI-driven personalization
 * - Site Settings: Global configuration
 *
 * Learn more: https://www.sanity.io/docs/structure-builder-introduction
 */

const DISABLED_TYPES = ['settings', 'assist.instruction.context']
const PERSONALIZATION_TYPES = ['intent', 'callout', 'intentPopup', 'summaryTemplate', 'summaryTrigger']

export const structure: StructureResolver = (S: StructureBuilder) =>
  S.list()
    .title('Website Content')
    .items([
      // Content Management Section
      S.listItem()
        .title('Content')
        .icon(DocumentsIcon)
        .child(
          S.list()
            .title('Content')
            .items([
              S.listItem()
                .title('Pages')
                .schemaType('page')
                .child(S.documentTypeList('page').title('Pages')),

              // Articles Section
              S.listItem()
                .title('Articles')
                .schemaType('article')
                .child(S.documentTypeList('article').title('Blog Posts & News')),

              // Marketing Materials Section
              S.listItem()
                .title('Marketing Materials')
                .child(
                  S.list()
                    .title('Marketing Materials')
                    .items([
                      S.listItem()
                        .title('Collateral')
                        .schemaType('collateral')
                        .child(
                          S.documentTypeList('collateral').title(
                            'Datasheets, Infographics & One-Pagers',
                          ),
                        ),
                      S.listItem()
                        .title('Whitepapers')
                        .schemaType('whitepaper')
                        .child(
                          S.documentTypeList('whitepaper').title('Thought Leadership Content'),
                        ),
                      S.listItem()
                        .title('Ebooks')
                        .schemaType('ebook')
                        .child(S.documentTypeList('ebook').title('Educational Content')),
                    ]),
                ),

              // Social Proof Section
              S.listItem()
                .title('Case Studies')
                .schemaType('caseStudy')
                .child(S.documentTypeList('caseStudy').title('Customer Success Stories')),

              // Glossary
              S.listItem()
                .title('Glossary Definitions')
                .schemaType('glossaryItem')
                .child(S.documentTypeList('glossaryItem').title('Glossary Definitions')),

              // Events & Learning Section
              S.listItem()
                .title('Events & Learning')
                .child(
                  S.list()
                    .title('Events & Learning')
                    .items([
                      S.listItem()
                        .title('Webinars')
                        .schemaType('webinar')
                        .child(S.documentTypeList('webinar').title('Educational Sessions')),
                      S.listItem()
                        .title('Events')
                        .schemaType('event')
                        .child(S.documentTypeList('event').title('Events')),
                    ]),
                ),

              S.listItem()
                .title('People')
                .schemaType('person')
                .child(S.documentTypeList('person').title('People')),
              S.listItem()
                .title('Testimonials')
                .schemaType('testimonialItem')
                .child(S.documentTypeList('testimonialItem').title('Testimonials')),
              S.listItem()
                .title('Forms')
                .schemaType('form')
                .child(S.documentTypeList('form').title('Forms')),
              S.listItem()
                .title('Solution Categories')
                .schemaType('solutionCategory')
                .child(S.documentTypeList('solutionCategory').title('Solution Categories')),
              S.listItem()
                .title('Solutions')
                .schemaType('solution')
                .child(S.documentTypeList('solution').title('Solutions')),
            ]),
        ),

      // Personalization Section
      S.listItem()
        .title('Personalization')
        .icon(BulbOutlineIcon)
        .child(
          S.list()
            .title('Personalization')
            .items([
              S.listItem()
                .title('Intents')
                .schemaType('intent')
                .child(S.documentTypeList('intent').title('User Intents')),
              S.listItem()
                .title('Callouts')
                .schemaType('callout')
                .child(S.documentTypeList('callout').title('Intent-Based Callouts')),
              S.listItem()
                .title('Popups')
                .schemaType('intentPopup')
                .child(S.documentTypeList('intentPopup').title('Intent-Based Popups')),
              S.divider(),
              S.listItem()
                .title('Summary Templates')
                .schemaType('summaryTemplate')
                .child(S.documentTypeList('summaryTemplate').title('AI Summary Templates')),
              S.listItem()
                .title('Summary Triggers')
                .schemaType('summaryTrigger')
                .child(S.documentTypeList('summaryTrigger').title('Summary Activation Rules')),
            ]),
        ),

      // Site Settings
      S.listItem()
        .title('Site Settings')
        .child(S.document().schemaType('settings').documentId('siteSettings'))
        .icon(CogIcon),
    ])
