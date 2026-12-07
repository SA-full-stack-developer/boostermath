import { Injectable } from '@angular/core';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import { DICTIONARIES } from './dictionaries';
import { Language } from './language';

@Injectable()
export class DictionaryLoader extends TranslateLoader {
  override getTranslation(language: Language): Observable<TranslationObject> {
    return of(DICTIONARIES[language]);
  }
}
