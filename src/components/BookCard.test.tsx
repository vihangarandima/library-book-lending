import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useReadingBagStore } from '../store/readingBagStore';
import type { Book } from '../types/Book';
import { BookCard } from './BookCard';

const sampleBook: Book = {
  id: 1,
  title: 'Clean Code',
  author: 'Robert C. Martin',
  isbn: '9780132350884',
  category: 'Technology',
  year: 2008,
  pages: 464,
  description: 'A handbook of agile software craftsmanship.',
  coverImage: 'covers/technology.svg',
  availableCopies: 2,
  totalCopies: 3,
};

describe('BookCard', () => {
  beforeEach(() => {
    useReadingBagStore.getState().clearAll();
  });

  it('renders book title, author, availability badge, and detail link', () => {
    render(
      <MemoryRouter>
        <BookCard book={sampleBook} />
      </MemoryRouter>
    );

    expect(screen.getByText('Clean Code')).toBeInTheDocument();
    expect(screen.getByText(/Robert C\. Martin/)).toBeInTheDocument();
    expect(screen.getByText('2 available')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view details/i })).toHaveAttribute(
      'href',
      '/books/1'
    );
  });

  it('adds and removes the book from the borrow bag when clicked', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <BookCard book={sampleBook} />
      </MemoryRouter>
    );

    const addButton = screen.getByRole('button', { name: /add to bag/i });
    await user.click(addButton);
    expect(useReadingBagStore.getState().queuedIds).toEqual([1]);

    const inBagButton = screen.getByRole('button', { name: /in bag/i });
    await user.click(inBagButton);
    expect(useReadingBagStore.getState().queuedIds).toEqual([]);
  });
});
