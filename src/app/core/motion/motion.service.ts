import { DOCUMENT, Service, computed, effect, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { StorageService } from '@core/storage/storage.service';
import { fromEvent, map } from 'rxjs';
import { STORED_MOTION } from './motion';

@Service()
export class MotionService {
  private readonly _document = inject(DOCUMENT);
  private readonly _stored = inject(StorageService).open(STORED_MOTION);
  private readonly _isSystemReduced = this._watchSystem();

  readonly hasSaveFailed = this._stored.hasSaveFailed;

  readonly isReduced = computed(() => {
    const motion = this._stored.value();
    return motion === 'system' ? this._isSystemReduced() : motion === 'reduced';
  });

  constructor() {
    const root = this._document.documentElement;
    effect(() => {
      if (this.isReduced()) root.setAttribute('data-motion', 'reduced');
      else root.removeAttribute('data-motion');
    });
  }

  use(isReduced: boolean) {
    this._stored.save(isReduced ? 'reduced' : 'full', { isConfirmed: true });
  }

  private _watchSystem() {
    const query = this._document.defaultView?.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!query) return signal(false);
    return toSignal(
      fromEvent<MediaQueryListEvent>(query, 'change').pipe(map(({ matches }) => matches)),
      { initialValue: query.matches },
    );
  }
}
