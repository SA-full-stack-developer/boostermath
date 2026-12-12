import { signal } from '@angular/core';
import { commit, commitAll, saveAtomic } from './commit';
import { StorageService } from './storage.service';

const openStore = (result: 'saved' | 'failed' | 'blocked' | 'invalid' = 'saved') => ({
  value: signal('old').asReadonly(),
  block: signal<'damaged' | null>(null),
  hasSaveFailed: signal(false).asReadonly(),
  save: vi.fn(() => result),
  stage: vi.fn(() => 'invalid' as const),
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

describe('commitAll', () => {
  const staged = { key: 'boostermath.v2.notes', text: '{}', settle: vi.fn() } as const;
  const storage = (isSaved = true) => {
    const saveTogether = vi.fn(() => isSaved);
    return { saveTogether, service: { saveTogether } as unknown as StorageService };
  };

  it('AC8 saves every staged change at once', () => {
    const { service, saveTogether } = storage();
    expect(commitAll(service, staged, staged)).toBe('saved');
    expect(saveTogether).toHaveBeenCalledExactlyOnceWith([staged, staged]);
  });

  it('AC8 tells a failure when they cannot be written', () => {
    expect(commitAll(storage(false).service, staged)).toBe('failed');
  });

  it.each([
    ['blocked', 'blocked'],
    ['invalid', 'failed'],
  ] as const)('AC8 writes nothing when one is %s', (stage, result) => {
    const { service, saveTogether } = storage();
    expect(commitAll(service, staged, stage)).toBe(result);
    expect(saveTogether).not.toHaveBeenCalled();
  });

  it('AC8 reports a block over an invalid change', () => {
    expect(commitAll(storage().service, 'invalid', 'blocked')).toBe('blocked');
  });
});
