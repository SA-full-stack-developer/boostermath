import { Injectable } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { of } from 'rxjs';
import { DICTIONARIES } from './dictionaries';
import { Language } from './language';

@Injectable()
export class DictionaryLoader extends TranslateLoader {
  override getTranslation(language: Language) {
    return of(DICTIONARIES[language]);
  }
}
