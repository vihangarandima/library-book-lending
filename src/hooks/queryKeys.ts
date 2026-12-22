export const queryKeys = {
  books: {
    all: ['books'] as const,
    detail: (id: number) => ['books', id] as const,
  },
};
