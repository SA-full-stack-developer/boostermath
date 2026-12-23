import { Service, inject, signal } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';

export type Confirmation = 'saved' | 'deleted' | 'hidden' | 'restored';

const DELAY = 100;

@Service()
export class Announcer {
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _message = signal('');
  private _pending?: ReturnType<typeof setTimeout>;

  readonly message = this._message.asReadonly();

  clear() {
    this._message.set('');
  }

  announce(kind: Confirmation) {
    const text = translateKey(this._dictionary(), `common.done.${kind}`);
    clearTimeout(this._pending);
    this.clear();
    this._pending = setTimeout(() => this._message.set(text), DELAY);
  }
}
