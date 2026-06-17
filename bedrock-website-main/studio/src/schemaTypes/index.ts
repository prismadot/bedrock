// =============================================================================
// SINGLETONS
// =============================================================================
import {settings} from './singletons/settings'

// =============================================================================
// DOCUMENTS - Core Content Types
// =============================================================================
import {article} from './documents/article'
import {caseStudy} from './documents/caseStudy'
import {collateral} from './documents/collateral'
import {glossaryItem} from './documents/glossaryItem'
import {ebook} from './documents/ebook'
import {event} from './documents/event'
import {form} from './documents/form'
import {page} from './documents/page'
import {person} from './documents/person'
import {solution} from './documents/solution'
import {solutionCategory} from './documents/solutionCategory'
import {testimonialItem} from './documents/testimonialItem'
import {webinar} from './documents/webinar'
import {whitepaper} from './documents/whitepaper'
import {iframe} from './documents/iframe'

// =============================================================================
// DOCUMENTS - Personalization & AI
// =============================================================================
import {callout} from './documents/callout'
import {intent} from './documents/intent'
import {popup} from './documents/popup'
import {responseType} from './documents/responseType'
import {summaryTemplate} from './documents/summaryTemplate'
import {summaryTrigger} from './documents/summaryTrigger'

// =============================================================================
// OBJECTS - Base Components
// =============================================================================
import {animationSettings} from './objects/animationSettings'
import {blockContent} from './objects/blockContent'
import {callToAction} from './objects/callToAction'
import {consentField} from './objects/consent-field'
import {cta} from './objects/cta'
import {formField} from './objects/form-field'
import {link} from './objects/link'
import {metadata} from './objects/metadata'
import {optionalLink} from './objects/optionalLink'
import {sectionHeading} from './objects/sectionHeading'

// =============================================================================
// OBJECTS - Page Builder Components
// =============================================================================
import {benefitsSection} from './objects/benefitsSection'
import {calloutSection} from './objects/calloutSection'
import {comparisonTable} from './objects/comparisonTable'
import {contactInfo} from './objects/contactInfo'
import {contentSplit} from './objects/content-split'
import {contextualizationFeatures} from './objects/contextualizationFeatures'
import {dataJourney} from './objects/dataJourney'
import {divider} from './objects/divider'
import {documentBuilder} from './objects/documentBuilder'
import {faq} from './objects/faq'
import {featureBreakdown} from './objects/featureBreakdown'
import {featureSection} from './objects/featureSection'
import {footer} from './objects/footer'
import {formComponent} from './objects/form-component'
import {glossary} from './objects/glossary'
import {graphicSection} from './objects/graphicSection'
import {header} from './objects/header'
import {heroBanner} from './objects/heroBanner'
import {heroMedia} from './objects/heroMedia'
import {heroPanels} from './objects/heroPanels'
import {heroSplit} from './objects/heroSplit'
import {iconGrid} from './objects/iconGrid'
import {infoSection} from './objects/infoSection'
import {integrationShowcase} from './objects/integrationShowcase'
import {logoCarousel} from './objects/logoCarousel'
import {mediaShowcase} from './objects/mediaShowcase'
import {percentageCta} from './objects/percentageCta'
import {personCards} from './objects/personCards'
import {platformFeatures} from './objects/platformFeatures'
import {resourceCards} from './objects/resourceCards'
import {scrollLock} from './objects/scrollLock'
import {solutionsGrid} from './objects/solutionsGrid'
import {tableCta} from './objects/tableCta'
import {testimonial} from './objects/testimonial'
import {textCallout} from './objects/textCallout'

// Export an array of all the schema types. This is used in the Sanity Studio configuration.
// https://www.sanity.io/docs/schema-types
export const schemaTypes = [
  // =============================================================================
  // SINGLETONS
  // =============================================================================
  settings,

  // =============================================================================
  // DOCUMENTS - Core Content Types
  // =============================================================================
  article,
  caseStudy,
  collateral,
  glossaryItem,
  ebook,
  event,
  form,
  page,
  person,
  solution,
  solutionCategory,
  testimonialItem,
  webinar,
  whitepaper,
  iframe,

  // =============================================================================
  // DOCUMENTS - Personalization & AI
  // =============================================================================
  callout,
  intent,
  popup,
  responseType,
  summaryTemplate,
  summaryTrigger,

  // =============================================================================
  // OBJECTS - Base Components
  // =============================================================================
  animationSettings,
  blockContent,
  callToAction,
  consentField,
  cta,
  formField,
  link,
  metadata,
  optionalLink,
  sectionHeading,

  // =============================================================================
  // OBJECTS - Page Builder Components
  // =============================================================================
  benefitsSection,
  calloutSection,
  comparisonTable,
  contactInfo,
  contentSplit,
  contextualizationFeatures,
  dataJourney,
  divider,
  documentBuilder,
  faq,
  featureBreakdown,
  featureSection,
  footer,
  formComponent,
  glossary,
  graphicSection,
  header,
  heroBanner,
  heroMedia,
  heroPanels,
  heroSplit,
  iconGrid,
  infoSection,
  integrationShowcase,
  logoCarousel,
  mediaShowcase,
  percentageCta,
  personCards,
  platformFeatures,
  resourceCards,
  scrollLock,
  solutionsGrid,
  tableCta,
  testimonial,
  textCallout,
]