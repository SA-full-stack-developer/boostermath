import { DOCUMENT, Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { DEFAULT_LANGUAGE, LANGUAGES, Language } from './language';

const STORAGE_KEY = 'boostermath.v2.language';

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly _window = inject(DOCUMENT).defaultView;
  private readonly _translate = inject(TranslateService);
  private readonly _language = signal(this._restore());
  private readonly _saveFailed = signal(false);

  readonly language = this._language.asReadonly();
  readonly saveFailed = this._saveFailed.asReadonly();

  constructor() {
    this._translate.use(this._language());
  }

  use(language: Language): void {
    this._translate.use(language);
    this._language.set(language);
    this._store(language);
  }

  private _restore(): Language {
    try {
      const stored = this._window?.localStorage?.getItem(STORAGE_KEY);
      return LANGUAGES.find((language) => language === stored) ?? DEFAULT_LANGUAGE;
    } catch {
      return DEFAULT_LANGUAGE;
    }
  }

  private _store(language: Language) {
    try {
      this._window?.localStorage?.setItem(STORAGE_KEY, language);
      this._saveFailed.set(false);
    } catch {
      this._saveFailed.set(true);
    }
  }
}
