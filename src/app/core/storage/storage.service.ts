import { DOCUMENT, DestroyRef, inject, signal, Service } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Subject, filter, fromEvent, map, merge } from 'rxjs';
import { StoredDefinition, decode, encode } from './stored-data';

export interface Staged {
  key: string;
  text: string;
  settle: () => void;
}

@Service()
export class StorageService {
  private readonly _window = inject(DOCUMENT).defaultView;
  private readonly _destroyRef = inject(DestroyRef);
  private readonly _saved = new Subject<string>();
  private readonly _replaced = new Subject<string>();

  open<T>(definition: StoredDefinition<T>) {
    const value = signal(definition.initial);
    const block = signal<'damaged' | 'newer' | 'unread' | null>(null);
    const hasSaveFailed = signal(false);
    let hasRead = false;

    const refresh = () => {
      try {
        const current = this._storage.getItem(definition.key);
        const stored = decode(definition, current);
        if (stored.status !== 'valid') {
          block.set(stored.status);
          return;
        }
        if (!hasSaveFailed()) {
          value.set(stored.value);
          hasRead = true;
        }
        block.set(current === null || hasRead ? null : 'unread');
      } catch {
        return;
      }
    };

    const settle = (next: T) => {
      hasRead = true;
      value.set(next);
      block.set(null);
      hasSaveFailed.set(false);
    };

    const isProtected = () => {
      const current = this._storage.getItem(definition.key);
      const { status } = decode(definition, current);
      if (status === 'valid' && (current === null || hasRead)) return false;
      block.set(status === 'valid' ? 'unread' : status);
      return true;
    };

    const stage = (next: T) => {
      const text = encode(definition, next);
      if (text === null) return 'invalid' as const;
      try {
        if (block() !== null || isProtected()) return 'blocked' as const;
      } catch {
        return 'invalid' as const;
      }
      return { key: definition.key, text, settle: () => settle(next) };
    };

    const save = (next: T, { isConfirmed = false, isAtomic = false } = {}) => {
      const text = encode(definition, next);
      if (text === null) return 'invalid';
      try {
        if (!isConfirmed && isProtected()) return 'blocked';
        this._storage.setItem(definition.key, text);
      } catch {
        if (isAtomic) return 'failed';
        value.set(next);
        hasSaveFailed.set(true);
        return 'failed';
      }
      settle(next);
      return 'saved';
    };

    refresh();
    this._replaced
      .pipe(
        filter((key) => key === definition.key),
        takeUntilDestroyed(this._destroyRef),
      )
      .subscribe(() => hasSaveFailed.set(false));
    if (this._window) {
      const changes = fromEvent<StorageEvent>(this._window, 'storage').pipe(map(({ key }) => key));
      merge(changes, this._saved)
        .pipe(
          filter((key) => key === null || key === definition.key),
          takeUntilDestroyed(this._destroyRef),
        )
        .subscribe(refresh);
    }

    return {
      value: value.asReadonly(),
      block: block.asReadonly(),
      hasSaveFailed: hasSaveFailed.asReadonly(),
      save,
      stage,
    };
  }

  remove(key: string) {
    try {
      this._storage.removeItem(key);
    } catch {
      return false;
    }
    this._announce(key);
    return true;
  }

  read(key: string) {
    return this._storage.getItem(key);
  }

  keys(prefix: string) {
    return Object.keys(this._storage).filter((key) => key.startsWith(prefix));
  }

  saveAll(texts: ReadonlyMap<string, string>) {
    const previous = new Map<string, string | null>();
    try {
      for (const [key, text] of texts) {
        previous.set(key, this._storage.getItem(key));
        this._storage.setItem(key, text);
      }
    } catch {
      this._restore(previous);
      return false;
    }
    for (const key of texts.keys()) this._announce(key);
    return true;
  }

  saveTogether(staged: readonly Staged[]) {
    if (!this.saveAll(new Map(staged.map(({ key, text }) => [key, text])))) return false;
    for (const { settle } of staged) settle();
    return true;
  }

  private _announce(key: string) {
    this._replaced.next(key);
    this._saved.next(key);
  }

  private _restore(previous: ReadonlyMap<string, string | null>) {
    const pending = [...previous].filter(([key, text]) => !this._putBack(key, text));
    for (const [key, text] of pending) this._putBack(key, text);
  }

  private _putBack(key: string, text: string | null) {
    try {
      if (text === null) this._storage.removeItem(key);
      else this._storage.setItem(key, text);
      return true;
    } catch {
      return false;
    }
  }

  private get _storage() {
    const storage = this._window?.localStorage;
    if (!storage) throw new Error('The browser storage is not available');
    return storage;
  }
}
