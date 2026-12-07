import en from './en.json';
import es from './es.json';
import { Language } from './language';

export type Dictionary = typeof es;

export const DICTIONARIES: Readonly<Record<Language, Dictionary>> = { es, en };
