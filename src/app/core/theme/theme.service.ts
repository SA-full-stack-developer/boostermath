import { DOCUMENT, effect, inject, Service } from '@angular/core';
import { StorageService } from '@core/storage/storage.service';
import { STORED_THEME, Theme } from './theme';

@Service()
export class ThemeService {
  private readonly _root = inject(DOCUMENT).documentElement;
  private readonly _stored = inject(StorageService).open(STORED_THEME);

  readonly theme = this._stored.value;
  readonly hasSaveFailed = this._stored.hasSaveFailed;

  constructor() {
    effect(() => {
      this._root.style.colorScheme = this.theme();
    });
  }

  use(theme: Theme) {
    this._stored.save(theme, { isConfirmed: true });
  }
}
