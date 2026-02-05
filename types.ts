
export enum Category {
  CAFE = 'Café / Hangout',
  BOOKS = 'Book Club / Reading',
  INTERIORS = 'Interiors / Homes',
  CREATIVE = 'Creative / Culture',
  FOOD = 'Food / Restaurant',
  RETAIL = 'Retail / Shop',
  OTHER = 'Other'
}

export interface Account {
  id: string;
  handle: string;
  category: Category;
  tags: string[];
  notes: string;
  lastActive?: string;
}

export interface VibeEvent {
  id: string;
  title: string;
  date: string;
  location: string;
  handle: string;
  description: string;
  vibe: string;
  sourceUrl?: string;
  isSmallScale: boolean;
}

export interface Recommendation {
  handle: string;
  category: Category;
  reason: string;
  tags: string[];
  city: string;
}
