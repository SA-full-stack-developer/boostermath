import { signal } from '@angular/core';
import { ownCommits } from './own-commits';
import { hideKey, removeOwn, restoreHidden } from './own-list';

const SAVED = { mine: ['one'], hidden: ['kept'] };

const setup = () => {
  const store = {
    value: signal(SAVED).asReadonly(),
    block: signal<'damaged' | null>(null),
    hasSaveFailed: signal(false).asReadonly(),
    save: vi.fn(() => 'saved' as const),
    stage: vi.fn(() => 'invalid' as const),
  };
  const commits = ownCommits(store, {
    remove: (saved, key) => removeOwn(saved, (own: string) => own === key),
    hide: hideKey,
    restore: restoreHidden,
  });
  return { store, commits };
};

describe('ownCommits', () => {
  it.each([
    ['remove', 'one', { mine: [], hidden: ['kept'] }],
    ['hide', 'other', { mine: ['one'], hidden: ['kept', 'other'] }],
    ['restore', '', { mine: ['one'], hidden: [] }],
  ] as const)('saves what %s leaves', (action, key, next) => {
    const { store, commits } = setup();
    expect(commits[action](key)).toBe('saved');
    expect(store.save).toHaveBeenCalledWith(next, { isAtomic: true });
  });

  it('does not save what is already gone', () => {
    const { store, commits } = setup();
    expect(commits.remove('missing')).toBe('blocked');
    expect(store.save).not.toHaveBeenCalled();
  });
});
