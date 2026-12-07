export type Language = 'es' | 'en';

export const LANGUAGE_PATHS: Readonly<Record<Language, string>> = { es: '/', en: '/en/' };

export const languageFromPath = (path: string): Language =>
  /^\/en(?:[/?#]|$)/.test(path) ? 'en' : 'es';
