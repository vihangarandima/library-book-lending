import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { BookForm } from '../components/BookForm';
import { StateMessage } from '../components/StateMessage';
import { useBook, useBookMutations } from '../hooks/useBooks';
import type { BookFormValues } from '../types/Book';

export function BookEdit() {
  const { id } = useParams();
  const bookId = Number(id);
  const navigate = useNavigate();

  const { book, isLoading, error } = useBook(bookId);
  const { updateBook } = useBookMutations();
  const [serverError, setServerError] = useState('');

  if (isLoading) {
    return (
      <StateMessage
        title="Loading book..."
        message="Preparing the edit form with current book details."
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
          message={error || 'The book you tried to edit does not exist.'}
          tone="error"
        />
      </div>
    );
  }

  const handleUpdate = async (values: BookFormValues) => {
    setServerError('');
    try {
      await updateBook.mutateAsync({ id: book.id, values });
      navigate(`/books/${book.id}`, { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not update book.');
    }
  };

  return (
    <div>
      <Link to={`/books/${book.id}`} className="back-link">
        &larr; Back to book details
      </Link>

      <div className="page-header">
        <h1>Edit Book</h1>
        <p className="page-subtitle">Update details for “{book.title}”.</p>
      </div>

      <BookForm
        key={book.id}
        initialValues={{
          title: book.title,
          author: book.author,
          isbn: book.isbn,
          category: book.category,
          year: book.year,
          pages: book.pages,
          totalCopies: book.totalCopies,
          description: book.description,
        }}
        submitLabel="Save changes"
        isSubmitting={updateBook.isPending}
        serverError={serverError}
        onSubmit={(values) => {
          void handleUpdate(values);
        }}
        onCancel={() => navigate(`/books/${book.id}`)}
      />
    </div>
  );
}
