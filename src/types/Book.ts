export type BookCategory =
  | 'Technology'
  | 'Fiction'
  | 'Science'
  | 'History'
  | 'Biography'
  | 'Design';

export interface Book {
  id: number;
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  year: number;
  pages: number;
  description: string;
  coverImage: string;
  availableCopies: number;
  totalCopies: number;
  borrowedBy?: string;
}

export interface BookFormValues {
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  year: number;
  pages: number;
  totalCopies: number;
  description: string;
}

export const BOOK_CATEGORIES: BookCategory[] = [
  'Technology',
  'Fiction',
  'Science',
  'History',
  'Biography',
  'Design',
];
