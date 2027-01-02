import { Service } from '@angular/core';
import { SPANISH } from './dictionaries';
import { Language } from './language';

@Service()
export class DictionaryLoader {
  async load(language: Language) {
    return language === 'es' ? SPANISH : (await import('./en.json')).default;
  }
}
