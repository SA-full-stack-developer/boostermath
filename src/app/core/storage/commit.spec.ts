import { signal } from '@angular/core';
import { commit, saveAtomic } from './commit';

const openStore = (result: 'saved' | 'failed' | 'blocked' | 'invalid' = 'saved') => ({
  value: signal('old').asReadonly(),
  block: signal<'damaged' | null>(null),
  hasSaveFailed: signal(false).asReadonly(),
  save: vi.fn(() => result),
});

describe('commit', () => {
  it('saves in an atomic way', () => {
    const store = openStore();
    expect(commit(store, 'new')).toBe('saved');
    expect(store.save).toHaveBeenCalledWith('new', { isAtomic: true });
  });

  it.each(['failed', 'blocked', 'invalid'] as const)(
    'tells a failure when saving is %s',
    (result) => {
      expect(saveAtomic(openStore(result), 'new')).toBe('failed');
      expect(commit(openStore(result), 'new')).toBe('failed');
    },
  );

  it('does not save over blocked data', () => {
    const store = openStore();
    store.block.set('damaged');
    expect(commit(store, 'new')).toBe('blocked');
    expect(store.save).not.toHaveBeenCalled();
  });

  it('does not save what did not change', () => {
    const store = openStore();
    expect(commit(store, 'old')).toBe('blocked');
    expect(commit(store, 'seed', 'seed')).toBe('blocked');
    expect(store.save).not.toHaveBeenCalled();
    expect(commit(store, 'old', 'seed')).toBe('saved');
  });
});
