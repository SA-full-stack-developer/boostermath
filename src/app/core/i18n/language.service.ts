import { computed, effect, inject, PendingTasks, signal, untracked, Service } from '@angular/core';
import { StorageService } from '@core/storage/storage.service';
import { StoredDefinition } from '@core/storage/stored-data';
import { TranslateService } from '@ngx-translate/core';
import { firstValueFrom, from, timeout } from 'rxjs';
import { Dictionary, SPANISH } from './dictionaries';
import { DictionaryLoader } from './dictionary-loader';
import { DEFAULT_LANGUAGE, LANGUAGES, Language } from './language';

const LOAD_LIMIT = 5000;

const STORED_LANGUAGE: StoredDefinition<Language> = {
  key: 'boostermath.v2.language',
  version: 1,
  initial: DEFAULT_LANGUAGE,
  isValid: (data): data is Language => LANGUAGES.some((language) => language === data),
  readUnversioned: (text) => text,
};

@Service()
export class LanguageService {
  private readonly _translate = inject(TranslateService);
  private readonly _loader = inject(DictionaryLoader);
  private readonly _pendingTasks = inject(PendingTasks);
  private readonly _stored = inject(StorageService).open(STORED_LANGUAGE);
  private readonly _shown = signal({ language: DEFAULT_LANGUAGE, dictionary: SPANISH });
  private readonly _hasLoadFailed = signal(false);
  private _attended = DEFAULT_LANGUAGE;
  private _lastRequest = 0;

  readonly language = computed(() => this._shown().language);
  readonly dictionary = computed(() => this._shown().dictionary);
  readonly hasSaveFailed = this._stored.hasSaveFailed;
  readonly hasLoadFailed = this._hasLoadFailed.asReadonly();

  constructor() {
    effect(() => {
      const stored = this._stored.value();
      untracked(() => void this._follow(stored));
    });
  }

  async start() {
    await this._follow(this._stored.value());
  }

  async use(language: Language) {
    const dictionary = await this._load(language);
    if (!dictionary) return;
    this._attended = language;
    this._stored.save(language, { isConfirmed: true });
    this._show(language, dictionary);
  }

  private async _follow(stored: Language) {
    if (stored === this._attended) return;
    this._attended = stored;
    const dictionary = await this._load(stored);
    if (dictionary) this._show(stored, dictionary);
  }

  private async _load(language: Language) {
    const request = ++this._lastRequest;
    this._hasLoadFailed.set(false);
    const done = this._pendingTasks.add();
    try {
      const dictionary = await firstValueFrom(
        from(this._loader.load(language)).pipe(timeout(LOAD_LIMIT)),
      );
      return request === this._lastRequest ? dictionary : null;
    } catch {
      if (request === this._lastRequest) this._hasLoadFailed.set(true);
      return null;
    } finally {
      done();
    }
  }

  private _show(language: Language, dictionary: Dictionary) {
    this._translate.setTranslation(language, dictionary);
    this._shown.set({ language, dictionary });
    this._translate.use(language);
  }
}
