import type { Book, BookCategory, BookFormValues } from '../types/Book';

// Single source of truth for the static JSON data path
const BOOKS_DATA_URL = `${import.meta.env.BASE_URL}data/books.json`;

const CATEGORY_COVER_MAP: Record<BookCategory, string> = {
  Technology: 'covers/technology.svg',
  Fiction: 'covers/fiction.svg',
  Science: 'covers/science.svg',
  History: 'covers/history.svg',
  Biography: 'covers/biography.svg',
  Design: 'covers/design.svg',
};

let memoryCache: Book[] | null = null;

function delay(ms = 220): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function resolveAssetUrl(relativePath: string): string {
  const cleaned = relativePath.replace(/^\/+/, '');
  return `${import.meta.env.BASE_URL}${cleaned}`;
}

export function resetBookServiceCache(): void {
  memoryCache = null;
}

async function ensureBooksLoaded(): Promise<Book[]> {
  if (memoryCache !== null) {
    return memoryCache;
  }

  const response = await fetch(BOOKS_DATA_URL);
  if (!response.ok) {
    throw new Error(`Could not load library catalogue (HTTP ${response.status}).`);
  }

  const data: unknown = await response.json();
  if (!Array.isArray(data)) {
    throw new Error('Library catalogue data format is invalid.');
  }

  memoryCache = data as Book[];
  return memoryCache;
}

export const bookService = {
  async getAll(): Promise<Book[]> {
    const books = await ensureBooksLoaded();
    return books.map((book) => ({ ...book }));
  },

  async getById(id: number): Promise<Book> {
    const books = await ensureBooksLoaded();
    const found = books.find((book) => book.id === id);
    if (!found) {
      throw new Error(`Book with ID ${id} was not found.`);
    }
    return { ...found };
  },

  async create(values: BookFormValues): Promise<Book> {
    const books = await ensureBooksLoaded();
    await delay();

    const nextId = books.reduce((max, book) => Math.max(max, book.id), 0) + 1;
    const newBook: Book = {
      id: nextId,
      title: values.title.trim(),
      author: values.author.trim(),
      isbn: values.isbn.trim(),
      category: values.category,
      year: values.year,
      pages: values.pages,
      description: values.description.trim(),
      coverImage: CATEGORY_COVER_MAP[values.category],
      totalCopies: values.totalCopies,
      availableCopies: values.totalCopies,
    };

    memoryCache = [newBook, ...books];
    return { ...newBook };
  },

  async update(id: number, values: BookFormValues): Promise<Book> {
    const books = await ensureBooksLoaded();
    await delay();

    const existing = books.find((book) => book.id === id);
    if (!existing) {
      throw new Error(`Book with ID ${id} could not be updated because it was not found.`);
    }

    const borrowedCount = existing.totalCopies - existing.availableCopies;
    if (values.totalCopies < borrowedCount) {
      throw new Error(
        `Total copies cannot be lower than the ${borrowedCount} currently borrowed copy(ies).`
      );
    }

    const updated: Book = {
      ...existing,
      title: values.title.trim(),
      author: values.author.trim(),
      isbn: values.isbn.trim(),
      category: values.category,
      year: values.year,
      pages: values.pages,
      description: values.description.trim(),
      coverImage: CATEGORY_COVER_MAP[values.category],
      totalCopies: values.totalCopies,
      availableCopies: values.totalCopies - borrowedCount,
    };

    memoryCache = books.map((book) => (book.id === id ? updated : book));
    return { ...updated };
  },

  async remove(id: number): Promise<void> {
    const books = await ensureBooksLoaded();
    await delay();

    const exists = books.some((book) => book.id === id);
    if (!exists) {
      throw new Error(`Book with ID ${id} could not be deleted because it was not found.`);
    }

    memoryCache = books.filter((book) => book.id !== id);
  },

  async borrow(id: number): Promise<Book> {
    const books = await ensureBooksLoaded();
    await delay(160);

    const existing = books.find((book) => book.id === id);
    if (!existing) {
      throw new Error('Book not found.');
    }
    if (existing.availableCopies <= 0) {
      throw new Error(`"${existing.title}" has no copies currently available.`);
    }

    const updated: Book = {
      ...existing,
      availableCopies: existing.availableCopies - 1,
    };

    memoryCache = books.map((book) => (book.id === id ? updated : book));
    return { ...updated };
  },

  async returnCopy(id: number): Promise<Book> {
    const books = await ensureBooksLoaded();
    await delay(160);

    const existing = books.find((book) => book.id === id);
    if (!existing) {
      throw new Error('Book not found.');
    }

    const updated: Book = {
      ...existing,
      availableCopies: Math.min(existing.totalCopies, existing.availableCopies + 1),
    };

    memoryCache = books.map((book) => (book.id === id ? updated : book));
    return { ...updated };
  },
};
