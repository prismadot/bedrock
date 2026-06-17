export interface PersonItem {
  firstName: string;
  lastName: string;
  title: string;
  description: string;
  picture?: {
    asset?: {
      url: string;
    };
    alt?: string;
  };
}

export interface PeopleProps {
  heading?: string;
  description?: string;
  people: PersonItem[];
  columns?: 2 | 3;
  className?: string;
}
