import { Store, commit } from '@core/storage/commit';

interface Changes<T> {
  remove: (saved: T, key: string) => T;
  hide: (saved: T, key: string) => T;
  restore: (saved: T) => T;
}

export const ownCommits = <T>(store: Store<T>, changes: Changes<NoInfer<T>>) => ({
  remove: (key: string) => commit(store, changes.remove(store.value(), key)),
  hide: (key: string) => commit(store, changes.hide(store.value(), key)),
  restore: () => commit(store, changes.restore(store.value())),
});

export type OwnCommits = ReturnType<typeof ownCommits>;
