import { Link } from 'react-router-dom';
import { BookCard } from '../components/BookCard';
import { StateMessage } from '../components/StateMessage';
import { useBooks } from '../hooks/useBooks';
import { BOOK_CATEGORIES } from '../types/Book';

export function Home() {
  const { books, isLoading, error, refetch } = useBooks();

  const availableCopies = books.reduce((sum, book) => sum + book.availableCopies, 0);
  const featuredBooks = books.slice(0, 3);

  return (
    <div>
      <section className="hero" aria-labelledby="hero-heading">
        <h1 id="hero-heading">ShelfSpace Library</h1>
        <p>
          Browse books by category, check available copies, and sign in to borrow, add,
          edit, or delete records in the catalogue.
        </p>
        <div className="hero-actions">
          <Link to="/books" className="btn btn-primary">
            Browse Books
          </Link>
          <Link to="/my-loans" className="btn btn-secondary">
            My Loans
          </Link>
        </div>
      </section>

      <div className="notice-banner" role="note">
        <strong>Static hosting notice:</strong> This app loads its initial catalogue from{' '}
        <code>public/data/books.json</code>. Creating, editing, deleting, and borrowing
        books are simulated in client-side memory and reset if you refresh the page.
      </div>

      <section aria-label="Library summary">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-value">{isLoading ? '—' : books.length}</div>
            <div className="stat-label">Titles in catalogue</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{isLoading ? '—' : availableCopies}</div>
            <div className="stat-label">Copies available now</div>
          </div>
          <div className="stat-card">
            <div className="stat-value">{BOOK_CATEGORIES.length}</div>
            <div className="stat-label">Subject categories</div>
          </div>
        </div>
      </section>

      <section aria-labelledby="featured-heading">
        <div className="section-heading">
          <h2 id="featured-heading">Featured on the shelves</h2>
          <Link to="/books">See all books</Link>
        </div>

        {isLoading && (
          <StateMessage
            title="Loading catalogue..."
            message="Fetching books from the library JSON file."
          />
        )}

        {!isLoading && error && (
          <StateMessage
            title="Unable to load books"
            message={error}
            tone="error"
            actionLabel="Try again"
            onAction={() => {
              void refetch();
            }}
          />
        )}

        {!isLoading && !error && featuredBooks.length === 0 && (
          <StateMessage
            title="No books available"
            message="The catalogue is currently empty."
          />
        )}

        {!isLoading && !error && featuredBooks.length > 0 && (
          <div className="books-grid">
            {featuredBooks.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
