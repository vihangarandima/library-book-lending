import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Book } from '../types/Book';
import { bookService, resetBookServiceCache } from './bookService';

const mockBooks: Book[] = [
  {
    id: 1,
    title: 'Clean Code',
    author: 'Robert C. Martin',
    isbn: '9780132350884',
    category: 'Technology',
    year: 2008,
    pages: 464,
    description: 'A practical handbook on writing clean software.',
    coverImage: 'covers/technology.svg',
    availableCopies: 2,
    totalCopies: 3,
  },
];

describe('bookService', () => {
  beforeEach(() => {
    resetBookServiceCache();
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('fetches books from JSON and supports create, update, and delete', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockBooks,
      })
    );

    const initial = await bookService.getAll();
    expect(initial).toHaveLength(1);

    const created = await bookService.create({
      title: 'Refactoring',
      author: 'Martin Fowler',
      isbn: '9780134757599',
      category: 'Technology',
      year: 2018,
      pages: 448,
      totalCopies: 2,
      description: 'Improving the design of existing code safely.',
    });
    expect(created.id).toBe(2);

    const updated = await bookService.update(created.id, {
      title: 'Refactoring (2nd ed.)',
      author: 'Martin Fowler',
      isbn: '9780134757599',
      category: 'Technology',
      year: 2018,
      pages: 448,
      totalCopies: 4,
      description: 'Updated guide to improving the design of existing code.',
    });
    expect(updated.title).toBe('Refactoring (2nd ed.)');
    expect(updated.availableCopies).toBe(4);

    await bookService.remove(created.id);
    const afterDelete = await bookService.getAll();
    expect(afterDelete).toHaveLength(1);
  });

  it('throws a friendly error when fetch returns non-OK response', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
      })
    );

    await expect(bookService.getAll()).rejects.toThrow(/HTTP 500/);
  });
});
