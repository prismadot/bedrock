export interface FeatureCard {
  title: string;
  description: string;
}

export interface ContextualizationSection {
  heading: string;
  description: string;
  cards: FeatureCard[];
}

export interface ContextualizationFeaturesProps {
  sections: ContextualizationSection[];
  className?: string;
}
