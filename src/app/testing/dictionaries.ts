import { Dictionary } from '@core/i18n/dictionaries';
import { Language } from '@core/i18n/language';
import en from '@core/i18n/en.json';
import es from '@core/i18n/es.json';

export const DICTIONARIES: Readonly<Record<Language, Dictionary>> = { es, en };
