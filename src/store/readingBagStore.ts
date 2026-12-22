import { create } from 'zustand';

export interface ActiveLoan {
  bookId: number;
  title: string;
  author: string;
  borrowedAt: string;
}

interface ReadingBagState {
  queuedIds: number[];
  activeLoans: ActiveLoan[];
  addToBag: (bookId: number) => void;
  removeFromBag: (bookId: number) => void;
  clearBag: () => void;
  recordLoan: (loan: ActiveLoan) => void;
  removeLoan: (bookId: number) => void;
  clearAll: () => void;
}

export const useReadingBagStore = create<ReadingBagState>((set) => ({
  queuedIds: [],
  activeLoans: [],

  addToBag: (bookId) =>
    set((state) => {
      if (state.queuedIds.includes(bookId)) {
        return state;
      }
      return {
        queuedIds: [...state.queuedIds, bookId],
      };
    }),

  removeFromBag: (bookId) =>
    set((state) => ({
      queuedIds: state.queuedIds.filter((id) => id !== bookId),
    })),

  clearBag: () => set({ queuedIds: [] }),

  recordLoan: (loan) =>
    set((state) => {
      const alreadyBorrowed = state.activeLoans.some(
        (item) => item.bookId === loan.bookId
      );
      if (alreadyBorrowed) {
        return state;
      }
      return {
        activeLoans: [loan, ...state.activeLoans],
        queuedIds: state.queuedIds.filter((id) => id !== loan.bookId),
      };
    }),

  removeLoan: (bookId) =>
    set((state) => ({
      activeLoans: state.activeLoans.filter((item) => item.bookId !== bookId),
    })),

  clearAll: () => set({ queuedIds: [], activeLoans: [] }),
}));
