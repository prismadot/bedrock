export interface CategoryItem {
  id: string;
  label: string;
}

export interface IntegrationItem {
  title: string;
  description: string;
  logo?: {
    asset?: {
      url: string;
    };
    alt?: string;
  };
  category: string; // This should match one of the category IDs
}

export interface IntegrationShowcaseProps {
  categories: CategoryItem[];
  integrations: IntegrationItem[];
  className?: string;
}
