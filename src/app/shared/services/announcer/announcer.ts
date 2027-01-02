import { Service, inject, signal } from '@angular/core';
import { LanguageService } from '@core/i18n/language.service';
import { translateKey } from '@core/i18n/translate-key';

export type Confirmation = 'saved' | 'deleted' | 'hidden' | 'restored';

const DELAY = 100;
const NOTICE_TIME = 1000;

@Service()
export class Announcer {
  private readonly _dictionary = inject(LanguageService).dictionary;
  private readonly _message = signal('');
  private _pending?: ReturnType<typeof setTimeout>;
  private readonly _notice = signal('');
  private _noticeTimeout?: ReturnType<typeof setTimeout>;

  readonly message = this._message.asReadonly();
  readonly notice = this._notice.asReadonly();

  clear() {
    this._message.set('');
  }

  notify(key: string, name: string) {
    const text = translateKey(this._dictionary(), key).replace('{{name}}', () => name);
    clearTimeout(this._noticeTimeout);
    this._notice.set(text);
    this._noticeTimeout = setTimeout(() => this._notice.set(''), NOTICE_TIME);
  }

  announce(kind: Confirmation) {
    const text = translateKey(this._dictionary(), `common.done.${kind}`);
    clearTimeout(this._pending);
    this.clear();
    this._pending = setTimeout(() => this._message.set(text), DELAY);
  }
}
