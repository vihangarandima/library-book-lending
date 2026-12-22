import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/Button';
import { StateMessage } from '../components/StateMessage';
import { useAuth } from '../context/AuthContext';
import { useBookMutations, useBooks } from '../hooks/useBooks';
import { useReadingBagStore } from '../store/readingBagStore';

export function MyLoans() {
  const { user } = useAuth();
  const { books } = useBooks();
  const { borrowBook, returnBook } = useBookMutations();

  const queuedIds = useReadingBagStore((state) => state.queuedIds);
  const activeLoans = useReadingBagStore((state) => state.activeLoans);
  const removeFromBag = useReadingBagStore((state) => state.removeFromBag);
  const clearBag = useReadingBagStore((state) => state.clearBag);
  const recordLoan = useReadingBagStore((state) => state.recordLoan);
  const removeLoan = useReadingBagStore((state) => state.removeLoan);

  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  const queuedBooks = books.filter((book) => queuedIds.includes(book.id));

  const handleCheckoutOne = async (bookId: number, title: string, author: string) => {
    setFeedback(null);
    try {
      await borrowBook.mutateAsync(bookId);
      recordLoan({
        bookId,
        title,
        author,
        borrowedAt: new Date().toLocaleDateString('en-GB'),
      });
      setFeedback({ type: 'success', text: `Borrowed "${title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not borrow book.',
      });
    }
  };

  const handleReturn = async (bookId: number, title: string) => {
    setFeedback(null);
    try {
      await returnBook.mutateAsync(bookId);
      removeLoan(bookId);
      setFeedback({ type: 'success', text: `Returned "${title}".` });
    } catch (err) {
      setFeedback({
        type: 'error',
        text: err instanceof Error ? err.message : 'Could not return book.',
      });
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>My Loans &amp; Borrow Bag</h1>
        <p className="page-subtitle">
          Welcome, {user?.name ?? 'Reader'}. Confirm books in your borrow bag or return
          copies you have finished reading.
        </p>
      </div>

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

      <section className="panel" aria-labelledby="bag-heading">
        <div className="section-heading">
          <h2 id="bag-heading">Borrow bag ({queuedBooks.length})</h2>
          {queuedBooks.length > 0 && (
            <Button variant="secondary" size="sm" onClick={clearBag}>
              Clear bag
            </Button>
          )}
        </div>

        {queuedBooks.length === 0 ? (
          <StateMessage
            title="Your borrow bag is empty"
            message="Add available books from the catalogue to queue them for borrowing."
          />
        ) : (
          <ul className="list-stack">
            {queuedBooks.map((book) => (
              <li key={book.id} className="loan-item">
                <div className="loan-item-info">
                  <h3>
                    <Link to={`/books/${book.id}`}>{book.title}</Link>
                  </h3>
                  <p>
                    {book.author} · {book.availableCopies} available
                  </p>
                </div>
                <div className="nav-actions">
                  <Button
                    variant="primary"
                    size="sm"
                    disabled={book.availableCopies <= 0 || borrowBook.isPending}
                    onClick={() => {
                      void handleCheckoutOne(book.id, book.title, book.author);
                    }}
                  >
                    Borrow now
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => removeFromBag(book.id)}
                  >
                    Remove
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="panel" aria-labelledby="active-loans-heading">
        <div className="section-heading">
          <h2 id="active-loans-heading">Active loans ({activeLoans.length})</h2>
        </div>

        {activeLoans.length === 0 ? (
          <StateMessage
            title="No active loans"
            message="Books you borrow during this session will appear here."
          />
        ) : (
          <ul className="list-stack">
            {activeLoans.map((loan) => (
              <li key={loan.bookId} className="loan-item">
                <div className="loan-item-info">
                  <h3>
                    <Link to={`/books/${loan.bookId}`}>{loan.title}</Link>
                  </h3>
                  <p>
                    {loan.author} · Borrowed on {loan.borrowedAt}
                  </p>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  disabled={returnBook.isPending}
                  onClick={() => {
                    void handleReturn(loan.bookId, loan.title);
                  }}
                >
                  Return book
                </Button>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
