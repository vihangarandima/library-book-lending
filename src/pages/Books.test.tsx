import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { AuthProvider } from '../context/AuthContext';
import { resetBookServiceCache } from '../services/bookService';
import type { Book } from '../types/Book';
import { Books } from './Books';

const sampleBooks: Book[] = [
  {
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
  },
  {
    id: 2,
    title: 'Dune',
    author: 'Frank Herbert',
    isbn: '9780441172719',
    category: 'Fiction',
    year: 1965,
    pages: 688,
    description: 'A sweeping science-fiction novel set on Arrakis.',
    coverImage: 'covers/fiction.svg',
    availableCopies: 0,
    totalCopies: 1,
  },
];

function renderBooksPage() {
  const queryClient = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MemoryRouter>
          <Books />
        </MemoryRouter>
      </AuthProvider>
    </QueryClientProvider>
  );
}

describe('Books page', () => {
  beforeEach(() => {
    resetBookServiceCache();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('loads books, filters by search, and shows empty state when nothing matches', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => sampleBooks,
      })
    );

    renderBooksPage();

    expect(await screen.findByText('Clean Code')).toBeInTheDocument();
    expect(screen.getByText('Dune')).toBeInTheDocument();

    const searchInput = screen.getByLabelText(/search books/i);
    await user.type(searchInput, 'Dune');
    expect(screen.getByText('Dune')).toBeInTheDocument();
    expect(screen.queryByText('Clean Code')).not.toBeInTheDocument();

    await user.clear(searchInput);
    await user.type(searchInput, 'NonexistentBookXYZ');
    expect(screen.getByText(/no matching books found/i)).toBeInTheDocument();
  });
});
