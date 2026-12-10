import { StorageService } from './storage.service';

export type Store<T> = ReturnType<typeof StorageService.prototype.open<T>>;

export const saveAtomic = <T>(store: Store<T>, next: NoInfer<T>) =>
  store.save(next, { isAtomic: true }) === 'saved' ? ('saved' as const) : ('failed' as const);

export const commit = <T>(store: Store<T>, next: NoInfer<T>, base: NoInfer<T> = store.value()) =>
  store.block() !== null || next === base ? ('blocked' as const) : saveAtomic(store, next);
