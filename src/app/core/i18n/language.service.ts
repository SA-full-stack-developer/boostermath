import { Injectable, effect, inject, untracked } from '@angular/core';
import { StorageService } from '@core/storage/storage.service';
import { StoredDefinition } from '@core/storage/stored-data';
import { TranslateService } from '@ngx-translate/core';
import { DEFAULT_LANGUAGE, LANGUAGES, Language } from './language';

const STORED_LANGUAGE: StoredDefinition<Language> = {
  key: 'boostermath.v2.language',
  version: 1,
  initial: DEFAULT_LANGUAGE,
  isValid: (data): data is Language => LANGUAGES.some((language) => language === data),
  readUnversioned: (text) => text,
};

@Injectable({ providedIn: 'root' })
export class LanguageService {
  private readonly _translate = inject(TranslateService);
  private readonly _stored = inject(StorageService).open(STORED_LANGUAGE);

  readonly language = this._stored.value;
  readonly hasSaveFailed = this._stored.hasSaveFailed;

  constructor() {
    effect(() => {
      const language = this.language();
      untracked(() => this._translate.use(language));
    });
  }

  use(language: Language) {
    this._stored.save(language, { isConfirmed: true });
  }
}
