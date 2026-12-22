import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { BookForm } from './BookForm';

describe('BookForm', () => {
  it('disables submit button when required fields are empty', () => {
    render(<BookForm submitLabel="Add book" onSubmit={vi.fn()} />);
    expect(screen.getByRole('button', { name: /add book/i })).toBeDisabled();
  });

  it('shows inline validation errors after blurring invalid inputs', async () => {
    const user = userEvent.setup();
    render(<BookForm submitLabel="Add book" onSubmit={vi.fn()} />);

    const isbnInput = screen.getByLabelText(/isbn/i);
    await user.type(isbnInput, '123');
    await user.tab();

    expect(
      screen.getByText(/enter a valid 10-digit or 13-digit isbn/i)
    ).toBeInTheDocument();
  });

  it('submits valid book data', async () => {
    const user = userEvent.setup();
    const handleSubmit = vi.fn();

    render(<BookForm submitLabel="Add book" onSubmit={handleSubmit} />);

    await user.type(screen.getByLabelText(/title/i), 'Designing Interfaces');
    await user.type(screen.getByLabelText(/author/i), 'Jenifer Tidwell');
    await user.type(screen.getByLabelText(/isbn/i), '9781492051961');
    await user.type(
      screen.getByLabelText(/description/i),
      'Patterns for effective interaction design across web and mobile.'
    );

    const submitButton = screen.getByRole('button', { name: /add book/i });
    expect(submitButton).toBeEnabled();
    await user.click(submitButton);

    expect(handleSubmit).toHaveBeenCalledTimes(1);
    expect(handleSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        title: 'Designing Interfaces',
        author: 'Jenifer Tidwell',
        isbn: '9781492051961',
      })
    );
  });
});
