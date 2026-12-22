import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Button } from '../components/Button';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { StateMessage } from '../components/StateMessage';
import { StatusBadge } from '../components/StatusBadge';
import { useAuth } from '../context/AuthContext';
import { useBook, useBookMutations } from '../hooks/useBooks';
import { resolveAssetUrl } from '../services/bookService';
import { useReadingBagStore } from '../store/readingBagStore';

export function BookDetails() {
  const { id } = useParams();
  const bookId = Number(id);
  const navigate = useNavigate();

  const { book, isLoading, error, refetch } = useBook(bookId);
  const { borrowBook, returnBook, deleteBook } = useBookMutations();
  const { isAuthenticated } = useAuth();

  const queuedIds = useReadingBagStore((state) => state.queuedIds);
  const activeLoans = useReadingBagStore((state) => state.activeLoans);
  const addToBag = useReadingBagStore((state) => state.addToBag);
  const removeFromBag = useReadingBagStore((state) => state.removeFromBag);
  const recordLoan = useReadingBagStore((state) => state.recordLoan);
  const removeLoan = useReadingBagStore((state) => state.removeLoan);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  if (isLoading) {
    return (
      <StateMessage
        title="Loading book details..."
        message="Retrieving information for this title."
      />
    );
  }

  if (error || !book) {
    return (
      <div>
        <Link to="/books" className="back-link">
          &larr; Back to catalogue
        </Link>
        <StateMessage
          title="Book not found"
          message={error || 'We could not find that book in the catalogue.'}
          tone="error"
          actionLabel="Try again"
          onAction={() => {
            void refetch();
          }}
        />
      </div>
    );
  }

  const isAvailable = book.availableCopies > 0;
  const isInBag = queuedIds.includes(book.id);
  const isBorrowedByMe = activeLoans.some((loan) => loan.bookId === book.id);

  const handleBorrow = async () => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/books/${book.id}` } });
      return;
    }

    setFeedback(null);
    try {
      await borrowBook.mutateAsync(book.id);
      recordLoan({
        bookId: book.id,
        title: book.title,
        author: book.author,
        borrowedAt: new Date().toLocaleDateString('en-GB'),
      });
      setFeedback({ type: 'success', text: `You borrowed "${book.title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not borrow this book.',
      });
    }
  };

  const handleReturn = async () => {
    setFeedback(null);
    try {
      await returnBook.mutateAsync(book.id);
      removeLoan(book.id);
      setFeedback({ type: 'success', text: `Returned "${book.title}". Thank you!` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not return this book.',
      });
    }
  };

  const handleDelete = async () => {
    setFeedback(null);
    try {
      await deleteBook.mutateAsync(book.id);
      removeFromBag(book.id);
      removeLoan(book.id);
      setConfirmOpen(false);
      navigate('/books', { replace: true });
    } catch (err) {
      setConfirmOpen(false);
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not delete this book.',
      });
    }
  };

  return (
    <div>
      <Link to="/books" className="back-link">
        &larr; Back to catalogue
      </Link>

      {feedback && (
        <div
          className={`notice-banner ${
            feedback.type === 'success' ? 'notice-banner-success' : 'notice-banner-error'
          }`}
          role={feedback.type === 'error' ? 'alert' : 'status'}
        >
          {feedback.text}
        </div>
      )}

      <article className="details-layout">
        <img
          src={resolveAssetUrl(book.coverImage)}
          alt={`Cover artwork for ${book.title} (${book.category})`}
          className="details-cover"
          width={400}
          height={250}
        />

        <div>
          <div className="book-card-meta" style={{ marginBottom: '0.75rem' }}>
            <StatusBadge label={book.category} tone="category" />
            <StatusBadge
              label={
                isAvailable
                  ? `${book.availableCopies} of ${book.totalCopies} available`
                  : 'All copies borrowed'
              }
              tone={isAvailable ? 'available' : 'borrowed'}
            />
          </div>

          <h1>{book.title}</h1>
          <p className="page-subtitle" style={{ fontSize: '1.05rem' }}>
            by {book.author}
          </p>

          <dl className="details-meta-list">
            <div className="details-meta-item">
              <dt>ISBN</dt>
              <dd>{book.isbn}</dd>
            </div>
            <div className="details-meta-item">
              <dt>Published</dt>
              <dd>{book.year}</dd>
            </div>
            <div className="details-meta-item">
              <dt>Pages</dt>
              <dd>{book.pages}</dd>
            </div>
            <div className="details-meta-item">
              <dt>Copies</dt>
              <dd>
                {book.availableCopies} / {book.totalCopies}
              </dd>
            </div>
          </dl>

          <p>{book.description}</p>

          <div className="details-actions">
            {isBorrowedByMe ? (
              <Button
                variant="primary"
                disabled={returnBook.isPending}
                onClick={() => {
                  void handleReturn();
                }}
              >
                {returnBook.isPending ? 'Returning...' : 'Return copy'}
              </Button>
            ) : (
              <Button
                variant="primary"
                disabled={!isAvailable || borrowBook.isPending}
                onClick={() => {
                  void handleBorrow();
                }}
              >
                {borrowBook.isPending
                  ? 'Borrowing...'
                  : isAvailable
                    ? 'Borrow now'
                    : 'Unavailable'}
              </Button>
            )}

            {isAvailable && !isBorrowedByMe && (
              <Button
                variant="secondary"
                aria-pressed={isInBag}
                onClick={() => {
                  if (isInBag) removeFromBag(book.id);
                  else addToBag(book.id);
                }}
              >
                {isInBag ? 'Remove from bag' : 'Add to borrow bag'}
              </Button>
            )}

            {isAuthenticated && (
              <>
                <Link to={`/books/${book.id}/edit`} className="btn btn-secondary">
                  Edit book
                </Link>
                <Button
                  variant="danger"
                  onClick={() => setConfirmOpen(true)}
                  disabled={deleteBook.isPending}
                >
                  Delete book
                </Button>
              </>
            )}
          </div>
        </div>
      </article>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="Delete this book?"
        description={`"${book.title}" will be permanently removed from the current session catalogue.`}
        confirmLabel="Delete book"
        isBusy={deleteBook.isPending}
        onConfirm={() => {
          void handleDelete();
        }}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
