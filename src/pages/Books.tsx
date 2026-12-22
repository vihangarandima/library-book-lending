import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { Button } from '../components/Button';
import { StateMessage } from '../components/StateMessage';
import { useAuth } from '../context/AuthContext';
import { useBooks } from '../hooks/useBooks';
import { BOOK_CATEGORIES } from '../types/Book';

const PAGE_SIZE = 6;

type AvailabilityFilter = 'all' | 'available' | 'borrowed';
type SortOption = 'title-asc' | 'year-desc' | 'year-asc';

export function Books() {
  const { books, isLoading, error, refetch } = useBooks();
  const { isAuthenticated } = useAuth();

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<AvailabilityFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('title-asc');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredBooks = useMemo(() => {
    const term = search.trim().toLowerCase();

    const filtered = books.filter((book) => {
      const matchesSearch =
        !term ||
        book.title.toLowerCase().includes(term) ||
        book.author.toLowerCase().includes(term) ||
        book.isbn.includes(term);

      const matchesCategory =
        categoryFilter === 'All' || book.category === categoryFilter;

      const matchesAvailability =
        availabilityFilter === 'all' ||
        (availabilityFilter === 'available' && book.availableCopies > 0) ||
        (availabilityFilter === 'borrowed' && book.availableCopies === 0);

      return matchesSearch && matchesCategory && matchesAvailability;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'year-desc') return b.year - a.year;
      if (sortBy === 'year-asc') return a.year - b.year;
      return a.title.localeCompare(b.title);
    });
  }, [books, search, categoryFilter, availabilityFilter, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredBooks.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedBooks = filteredBooks.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  const handleResetFilters = () => {
    setSearch('');
    setCategoryFilter('All');
    setAvailabilityFilter('all');
    setSortBy('title-asc');
    setCurrentPage(1);
  };

  return (
    <div>
      <div className="page-header page-header-row">
        <div>
          <h1>Library Catalogue</h1>
          <p className="page-subtitle">
            Search by title, author, or ISBN, filter by category or availability, and
            open any book to borrow, edit, or remove it.
          </p>
        </div>

        {isAuthenticated && (
          <Link to="/books/new" className="btn btn-primary">
            Add new book
          </Link>
        )}
      </div>

      <section className="filters-bar" aria-label="Filter catalogue">
        <div className="form-field">
          <label htmlFor="catalogue-search" className="form-label">
            Search books
          </label>
          <input
            id="catalogue-search"
            type="search"
            className="form-input"
            placeholder="Title, author, or ISBN..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
          />
        </div>

        <div className="form-field">
          <label htmlFor="catalogue-category" className="form-label">
            Category
          </label>
          <select
            id="catalogue-category"
            className="form-select"
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="All">All categories</option>
            {BOOK_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {category}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="catalogue-availability" className="form-label">
            Availability
          </label>
          <select
            id="catalogue-availability"
            className="form-select"
            value={availabilityFilter}
            onChange={(e) => {
              setAvailabilityFilter(e.target.value as AvailabilityFilter);
              setCurrentPage(1);
            }}
          >
            <option value="all">All statuses</option>
            <option value="available">Available now</option>
            <option value="borrowed">All borrowed</option>
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="catalogue-sort" className="form-label">
            Sort by
          </label>
          <select
            id="catalogue-sort"
            className="form-select"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
          >
            <option value="title-asc">Title (A–Z)</option>
            <option value="year-desc">Newest first</option>
            <option value="year-asc">Oldest first</option>
          </select>
        </div>
      </section>

      {isLoading && (
        <StateMessage
          title="Loading catalogue..."
          message="Please wait while the book list loads."
        />
      )}

      {!isLoading && error && (
        <StateMessage
          title="Could not load catalogue"
          message={error}
          tone="error"
          actionLabel="Retry"
          onAction={() => {
            void refetch();
          }}
        />
      )}

      {!isLoading && !error && filteredBooks.length === 0 && (
        <StateMessage
          title="No matching books found"
          message="Try clearing your search term or adjusting the category and availability filters."
          actionLabel="Reset filters"
          onAction={handleResetFilters}
        />
      )}

      {!isLoading && !error && filteredBooks.length > 0 && (
        <>
          <p className="results-summary" aria-live="polite">
            Showing {paginatedBooks.length} of {filteredBooks.length} matching book(s)
            {totalPages > 1 ? ` — page ${safePage} of ${totalPages}` : ''}.
          </p>

          <div className="books-grid">
            {paginatedBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>

          {totalPages > 1 && (
            <nav className="pagination" aria-label="Catalogue pagination">
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </Button>
              <span>
                Page {safePage} of {totalPages}
              </span>
              <Button
                variant="secondary"
                size="sm"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                Next
              </Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
