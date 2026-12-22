import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { BookForm } from '../components/BookForm';
import { useBookMutations } from '../hooks/useBooks';
import type { BookFormValues } from '../types/Book';

export function BookCreate() {
  const navigate = useNavigate();
  const { createBook } = useBookMutations();
  const [serverError, setServerError] = useState('');

  const handleCreate = async (values: BookFormValues) => {
    setServerError('');
    try {
      const created = await createBook.mutateAsync(values);
      navigate(`/books/${created.id}`, { replace: true });
    } catch (err) {
      setServerError(err instanceof Error ? err.message : 'Could not add book.');
    }
  };

  return (
    <div>
      <Link to="/books" className="back-link">
        &larr; Back to catalogue
      </Link>

      <div className="page-header">
        <h1>Add a New Book</h1>
        <p className="page-subtitle">
          Enter the book details below. New entries appear immediately in the catalogue
          for this session.
        </p>
      </div>

      <BookForm
        submitLabel="Add book"
        isSubmitting={createBook.isPending}
        serverError={serverError}
        onSubmit={(values) => {
          void handleCreate(values);
        }}
        onCancel={() => navigate('/books')}
      />
    </div>
  );
}
