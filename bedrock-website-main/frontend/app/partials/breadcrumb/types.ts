export type BreadcrumbItem = {
  slug: string;
  title: string;
  url?: string;
  isCurrentPage?: boolean;
};

export type BreadcrumbProps = {
  items: BreadcrumbItem[];
};
