export interface TableOfContentsItem {
  id: string;
  text: string;
  level: number;
}

export interface TableOfContentsProps {
  containerId: string;
  className?: string;
}

export interface DocumentBlockProps {
  block: {
    title: string;
    lastUpdated?: string;
    showTableOfContents: boolean;
    content: any[];
  };
  index: number;
}
