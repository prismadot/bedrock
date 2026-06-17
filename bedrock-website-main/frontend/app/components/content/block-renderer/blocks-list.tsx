import { ComponentType } from "react";

import { BenefitsSection } from "@/app/components/marketing/benefits-section";
import { CalloutSection } from "@/app/components/marketing/callout-section";
import { ContextualizationFeatures } from "@/app/components/marketing/contextualization-features";
import { ContactInfo } from "@/app/components/marketing/contact-info";
import { ContentSplit } from "@/app/components/marketing/content-split";
import { DataJourney } from "@/app/components/marketing/data-journey";
import { ComparisonTable } from "@/app/components/marketing/comparison-table";
import { Divider } from "@/app/components/marketing/divider";
import { DocumentBlock } from "@/app/components/marketing/document-builder";
import { FeatureBreakdown } from "@/app/components/marketing/feature-breakdown";
import { FeatureSection } from "@/app/components/marketing/feature-section";
import { Glossary } from "@/app/components/marketing/glossary";
import { GraphicBanner } from "@/app/components/marketing/graphic-section";
import { HeroBanner } from "@/app/components/marketing/hero-banner";
import { HeroPanels } from "@/app/components/marketing/hero-panels";
import { HeroSplit } from "@/app/components/marketing/hero-split";
import { IntegrationShowcase } from "@/app/components/marketing/integration-showcase";
import { LogoCarousel } from "@/app/components/marketing/logo-carousel";
import { MediaShowcase } from "@/app/components/marketing/media-showcase";
import { PercentageCta } from "@/app/components/marketing/percentage-cta";
import { PersonCards } from "@/app/components/marketing/person-cards";
import { PlatformFeatures } from "@/app/components/marketing/platform-features";
import { ResourceCards } from "@/app/components/resources/resource-cards";
import { ScrollLock } from "@/app/components/marketing/scroll-lock";
import { SectionHeading } from "@/app/components/marketing/section-heading";
import { SolutionsGrid } from "@/app/components/marketing/solutions-grid";
import { HeroMedia } from "@/app/components/marketing/hero-media";
import { IframeEmbed } from "@/app/components/marketing/iframe-embed";
import { IconGrid } from "@/app/components/marketing/icon-grid";
import { TableCta } from "@/app/components/marketing/table-cta";
import { Testimonial } from "@/app/components/marketing/testimonial";
import { TextCallout } from "@/app/components/marketing/text-callout";
import { Faq } from "@/app/components/ui/faq";
import { Form } from "@/app/components/ui/form";
import { InfoSection } from "@/app/components/ui/info-section";
import { Cta } from "@/app/partials/cta";

type BlocksListType = {
  [key: string]: ComponentType<any>;
};

export const BlocksList: BlocksListType = {
  benefitsSection: BenefitsSection,
  callToAction: Cta,
  comparisonTable: ComparisonTable,
  contactInfo: ContactInfo,
  contextualizationFeatures: ContextualizationFeatures,
  dataJourney: DataJourney,
  calloutSection: CalloutSection,
  contentSplit: ContentSplit,
  divider: Divider,
  documentBuilder: DocumentBlock,
  glossary: Glossary,
  graphicSection: GraphicBanner,
  heroBanner: HeroBanner,
  heroPanels: HeroPanels,
  heroSplit: HeroSplit,
  faq: Faq,
  featureBreakdown: FeatureBreakdown,
  featureSection: FeatureSection,
  formComponent: Form,
  iconGrid: IconGrid,
  infoSection: InfoSection,
  integrationShowcase: IntegrationShowcase,
  logoCarousel: LogoCarousel,
  mediaShowcase: MediaShowcase,
  percentageCta: PercentageCta,
  tableCta: TableCta,
  personCards: PersonCards,
  testimonial: Testimonial,
  textCallout: TextCallout,
  resourceCards: ResourceCards,
  scrollLock: ScrollLock,
  sectionHeading: SectionHeading,
  solutionsGrid: SolutionsGrid,
  heroMedia: HeroMedia,
  platformFeatures: PlatformFeatures,
  iframeEmbed: IframeEmbed,
};
