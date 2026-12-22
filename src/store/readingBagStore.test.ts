import { beforeEach, describe, expect, it } from 'vitest';
import { useReadingBagStore } from './readingBagStore';

describe('readingBagStore', () => {
  beforeEach(() => {
    useReadingBagStore.getState().clearAll();
  });

  it('adds unique book IDs and removes them', () => {
    const store = useReadingBagStore.getState();
    store.addToBag(1);
    store.addToBag(1);
    store.addToBag(2);

    expect(useReadingBagStore.getState().queuedIds).toEqual([1, 2]);

    useReadingBagStore.getState().removeFromBag(1);
    expect(useReadingBagStore.getState().queuedIds).toEqual([2]);
  });

  it('moves a book from the borrow bag into active loans', () => {
    const store = useReadingBagStore.getState();
    store.addToBag(5);
    store.recordLoan({
      bookId: 5,
      title: 'The Pragmatic Programmer',
      author: 'David Thomas & Andrew Hunt',
      borrowedAt: '22/12/2026',
    });

    expect(useReadingBagStore.getState().queuedIds).toEqual([]);
    expect(useReadingBagStore.getState().activeLoans).toHaveLength(1);
  });
});
