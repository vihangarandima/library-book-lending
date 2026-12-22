import { Link } from 'react-router-dom';
import { resolveAssetUrl } from '../services/bookService';
import { useReadingBagStore } from '../store/readingBagStore';
import type { Book } from '../types/Book';
import { Button } from './Button';
import { StatusBadge } from './StatusBadge';

interface BookCardProps {
  book: Book;
  showBagAction?: boolean;
}

export function BookCard({ book, showBagAction = true }: BookCardProps) {
  const isAvailable = book.availableCopies > 0;
  const queuedIds = useReadingBagStore((state) => state.queuedIds);
  const addToBag = useReadingBagStore((state) => state.addToBag);
  const removeFromBag = useReadingBagStore((state) => state.removeFromBag);

  const isInBag = queuedIds.includes(book.id);

  const handleBagToggle = () => {
    if (isInBag) {
      removeFromBag(book.id);
    } else {
      addToBag(book.id);
    }
  };

  return (
    <article className="book-card">
      <Link to={`/books/${book.id}`} className="book-card-cover-link">
        <img
          src={resolveAssetUrl(book.coverImage)}
          alt={`Cover artwork for ${book.title} (${book.category})`}
          className="book-card-cover"
          loading="lazy"
          width={400}
          height={250}
        />
      </Link>

      <div className="book-card-body">
        <div className="book-card-meta">
          <StatusBadge label={book.category} tone="category" />
          <StatusBadge
            label={isAvailable ? `${book.availableCopies} available` : 'All borrowed'}
            tone={isAvailable ? 'available' : 'borrowed'}
          />
        </div>

        <h3 className="book-card-title">
          <Link to={`/books/${book.id}`}>{book.title}</Link>
        </h3>
        <p className="book-card-author">
          {book.author} · {book.year}
        </p>
        <p className="book-card-desc">
          {book.description.length > 105
            ? `${book.description.slice(0, 105)}...`
            : book.description}
        </p>

        <div className="book-card-footer">
          <Link to={`/books/${book.id}`} className="btn btn-secondary btn-sm">
            View details
          </Link>

          {showBagAction && isAvailable && (
            <Button
              variant={isInBag ? 'secondary' : 'primary'}
              size="sm"
              onClick={handleBagToggle}
              aria-pressed={isInBag}
            >
              {isInBag ? 'In bag' : 'Add to bag'}
            </Button>
          )}
        </div>
      </div>
    </article>
  );
}
