import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { bookService } from '../services/bookService';
import type { BookFormValues } from '../types/Book';
import { queryKeys } from './queryKeys';

export function useBooks() {
  const query = useQuery({
    queryKey: queryKeys.books.all,
    queryFn: bookService.getAll,
  });

  return {
    books: query.data ?? [],
    isLoading: query.isPending,
    error: query.error instanceof Error ? query.error.message : '',
    refetch: query.refetch,
  };
}

export function useBook(id: number) {
  const isValidId = Number.isInteger(id) && id > 0;

  const query = useQuery({
    queryKey: queryKeys.books.detail(id),
    queryFn: () => bookService.getById(id),
    enabled: isValidId,
  });

  return {
    book: query.data,
    isLoading: isValidId && query.isPending,
    error: !isValidId
      ? 'Invalid book ID.'
      : query.error instanceof Error
        ? query.error.message
        : '',
    refetch: query.refetch,
  };
}

export function useBookMutations() {
  const queryClient = useQueryClient();

  const createBook = useMutation({
    mutationFn: (values: BookFormValues) => bookService.create(values),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
    },
  });

  const updateBook = useMutation({
    mutationFn: ({ id, values }: { id: number; values: BookFormValues }) =>
      bookService.update(id, values),
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.books.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(updated.id) }),
      ]);
    },
  });

  const deleteBook = useMutation({
    mutationFn: (id: number) => bookService.remove(id),
    onSuccess: async (_result, deletedId) => {
      queryClient.removeQueries({ queryKey: queryKeys.books.detail(deletedId) });
      await queryClient.invalidateQueries({ queryKey: queryKeys.books.all });
    },
  });

  const borrowBook = useMutation({
    mutationFn: (id: number) => bookService.borrow(id),
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.books.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(updated.id) }),
      ]);
    },
  });

  const returnBook = useMutation({
    mutationFn: (id: number) => bookService.returnCopy(id),
    onSuccess: async (updated) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: queryKeys.books.all }),
        queryClient.invalidateQueries({ queryKey: queryKeys.books.detail(updated.id) }),
      ]);
    },
  });

  return {
    createBook,
    updateBook,
    deleteBook,
    borrowBook,
    returnBook,
  };
}
