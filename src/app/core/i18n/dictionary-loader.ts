import { Injectable } from '@angular/core';
import { TranslateLoader, TranslationObject } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import en from './en.json';
import es from './es.json';
import { Language } from './language';

const DICTIONARIES: Readonly<Record<Language, TranslationObject>> = { es, en };

@Injectable()
export class DictionaryLoader extends TranslateLoader {
  override getTranslation(language: Language): Observable<TranslationObject> {
    return of(DICTIONARIES[language]);
  }
}
