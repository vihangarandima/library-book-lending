import { useState, type FormEvent } from 'react';
import { BOOK_CATEGORIES, type BookCategory, type BookFormValues } from '../types/Book';
import { Button } from './Button';

interface BookFormProps {
  initialValues?: BookFormValues;
  submitLabel: string;
  isSubmitting?: boolean;
  serverError?: string;
  onSubmit: (values: BookFormValues) => void;
  onCancel?: () => void;
}

type FieldName = keyof BookFormValues;
type FormErrors = Partial<Record<FieldName, string>>;

interface FormDraft {
  title: string;
  author: string;
  isbn: string;
  category: BookCategory;
  year: string;
  pages: string;
  totalCopies: string;
  description: string;
}

const DEFAULT_DRAFT: FormDraft = {
  title: '',
  author: '',
  isbn: '',
  category: 'Technology',
  year: String(new Date().getFullYear()),
  pages: '200',
  totalCopies: '1',
  description: '',
};

function toDraft(values?: BookFormValues): FormDraft {
  if (!values) return DEFAULT_DRAFT;
  return {
    title: values.title,
    author: values.author,
    isbn: values.isbn,
    category: values.category,
    year: String(values.year),
    pages: String(values.pages),
    totalCopies: String(values.totalCopies),
    description: values.description,
  };
}

export function validateBookDraft(draft: FormDraft): FormErrors {
  const errors: FormErrors = {};
  const currentYear = new Date().getFullYear();

  const title = draft.title.trim();
  if (!title) {
    errors.title = 'Enter a book title.';
  } else if (title.length < 2) {
    errors.title = 'Title must be at least 2 characters long.';
  }

  if (!draft.author.trim()) {
    errors.author = 'Enter the author name.';
  }

  const normalizedIsbn = draft.isbn.replace(/[-\s]/g, '');
  if (!/^\d{10}(\d{3})?$/.test(normalizedIsbn)) {
    errors.isbn = 'Enter a valid 10-digit or 13-digit ISBN (digits only).';
  }

  const yearNum = Number(draft.year);
  if (!Number.isInteger(yearNum) || yearNum < 1450 || yearNum > currentYear) {
    errors.year = `Enter a publication year between 1450 and ${currentYear}.`;
  }

  const pagesNum = Number(draft.pages);
  if (!Number.isInteger(pagesNum) || pagesNum < 1) {
    errors.pages = 'Page count must be a positive whole number.';
  }

  const copiesNum = Number(draft.totalCopies);
  if (!Number.isInteger(copiesNum) || copiesNum < 1 || copiesNum > 50) {
    errors.totalCopies = 'Total copies must be a whole number between 1 and 50.';
  }

  const description = draft.description.trim();
  if (!description) {
    errors.description = 'Enter a short description of the book.';
  } else if (description.length < 10) {
    errors.description = 'Description must be at least 10 characters long.';
  }

  return errors;
}

export function BookForm({
  initialValues,
  submitLabel,
  isSubmitting = false,
  serverError,
  onSubmit,
  onCancel,
}: BookFormProps) {
  const [draft, setDraft] = useState<FormDraft>(() => toDraft(initialValues));
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});

  const errors = validateBookDraft(draft);
  const isValid = Object.keys(errors).length === 0;

  const markTouched = (field: FieldName) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const updateField = <K extends FieldName>(field: K, value: FormDraft[K]) => {
    setDraft((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched({
      title: true,
      author: true,
      isbn: true,
      category: true,
      year: true,
      pages: true,
      totalCopies: true,
      description: true,
    });

    if (!isValid) return;

    onSubmit({
      title: draft.title.trim(),
      author: draft.author.trim(),
      isbn: draft.isbn.replace(/[-\s]/g, ''),
      category: draft.category,
      year: Number(draft.year),
      pages: Number(draft.pages),
      totalCopies: Number(draft.totalCopies),
      description: draft.description.trim(),
    });
  };

  const showError = (field: FieldName) => (touched[field] ? errors[field] : undefined);

  return (
    <form className="form-card" onSubmit={handleSubmit} noValidate>
      {serverError && (
        <div className="notice-banner notice-banner-error" role="alert">
          {serverError}
        </div>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="book-title" className="form-label">
            Title
            <span className="form-required" aria-hidden="true">*</span>
          </label>
          <input
            id="book-title"
            name="title"
            type="text"
            className="form-input"
            value={draft.title}
            onChange={(e) => updateField('title', e.target.value)}
            onBlur={() => markTouched('title')}
            aria-required="true"
            aria-invalid={Boolean(showError('title'))}
            aria-describedby={showError('title') ? 'book-title-error' : undefined}
          />
          {showError('title') && (
            <p id="book-title-error" className="form-error" role="alert">
              {showError('title')}
            </p>
          )}
        </div>

        <div className="form-grid form-grid-two">
          <div className="form-field">
            <label htmlFor="book-author" className="form-label">
              Author
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="book-author"
              name="author"
              type="text"
              className="form-input"
              value={draft.author}
              onChange={(e) => updateField('author', e.target.value)}
              onBlur={() => markTouched('author')}
              aria-required="true"
              aria-invalid={Boolean(showError('author'))}
              aria-describedby={showError('author') ? 'book-author-error' : undefined}
            />
            {showError('author') && (
              <p id="book-author-error" className="form-error" role="alert">
                {showError('author')}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="book-isbn" className="form-label">
              ISBN
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="book-isbn"
              name="isbn"
              type="text"
              inputMode="numeric"
              className="form-input"
              value={draft.isbn}
              onChange={(e) => updateField('isbn', e.target.value)}
              onBlur={() => markTouched('isbn')}
              placeholder="9780132350884"
              aria-required="true"
              aria-invalid={Boolean(showError('isbn'))}
              aria-describedby={showError('isbn') ? 'book-isbn-error' : 'book-isbn-hint'}
            />
            <span id="book-isbn-hint" className="form-hint">
              10 or 13 digits (hyphens allowed).
            </span>
            {showError('isbn') && (
              <p id="book-isbn-error" className="form-error" role="alert">
                {showError('isbn')}
              </p>
            )}
          </div>
        </div>

        <div className="form-grid form-grid-two">
          <div className="form-field">
            <label htmlFor="book-category" className="form-label">
              Category
            </label>
            <select
              id="book-category"
              name="category"
              className="form-select"
              value={draft.category}
              onChange={(e) => updateField('category', e.target.value as BookCategory)}
            >
              {BOOK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="form-field">
            <label htmlFor="book-year" className="form-label">
              Publication year
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="book-year"
              name="year"
              type="number"
              className="form-input"
              value={draft.year}
              onChange={(e) => updateField('year', e.target.value)}
              onBlur={() => markTouched('year')}
              aria-required="true"
              aria-invalid={Boolean(showError('year'))}
              aria-describedby={showError('year') ? 'book-year-error' : undefined}
            />
            {showError('year') && (
              <p id="book-year-error" className="form-error" role="alert">
                {showError('year')}
              </p>
            )}
          </div>
        </div>

        <div className="form-grid form-grid-two">
          <div className="form-field">
            <label htmlFor="book-pages" className="form-label">
              Pages
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="book-pages"
              name="pages"
              type="number"
              min={1}
              className="form-input"
              value={draft.pages}
              onChange={(e) => updateField('pages', e.target.value)}
              onBlur={() => markTouched('pages')}
              aria-required="true"
              aria-invalid={Boolean(showError('pages'))}
              aria-describedby={showError('pages') ? 'book-pages-error' : undefined}
            />
            {showError('pages') && (
              <p id="book-pages-error" className="form-error" role="alert">
                {showError('pages')}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="book-copies" className="form-label">
              Total copies
              <span className="form-required" aria-hidden="true">*</span>
            </label>
            <input
              id="book-copies"
              name="totalCopies"
              type="number"
              min={1}
              max={50}
              className="form-input"
              value={draft.totalCopies}
              onChange={(e) => updateField('totalCopies', e.target.value)}
              onBlur={() => markTouched('totalCopies')}
              aria-required="true"
              aria-invalid={Boolean(showError('totalCopies'))}
              aria-describedby={showError('totalCopies') ? 'book-copies-error' : undefined}
            />
            {showError('totalCopies') && (
              <p id="book-copies-error" className="form-error" role="alert">
                {showError('totalCopies')}
              </p>
            )}
          </div>
        </div>

        <div className="form-field">
          <label htmlFor="book-description" className="form-label">
            Description
            <span className="form-required" aria-hidden="true">*</span>
          </label>
          <textarea
            id="book-description"
            name="description"
            className="form-textarea"
            value={draft.description}
            onChange={(e) => updateField('description', e.target.value)}
            onBlur={() => markTouched('description')}
            aria-required="true"
            aria-invalid={Boolean(showError('description'))}
            aria-describedby={
              showError('description') ? 'book-description-error' : undefined
            }
          />
          {showError('description') && (
            <p id="book-description-error" className="form-error" role="alert">
              {showError('description')}
            </p>
          )}
        </div>
      </div>

      <div className="form-actions">
        <Button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting ? 'Saving...' : submitLabel}
        </Button>
        {onCancel && (
          <Button variant="secondary" onClick={onCancel} disabled={isSubmitting}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
