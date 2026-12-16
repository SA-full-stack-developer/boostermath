import { StoredDefinition } from '@core/storage/stored-data';

export const THEMES = ['dark', 'light'] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = 'dark';

export const STORED_THEME: StoredDefinition<Theme> = {
  key: 'boostermath.v2.theme',
  version: 1,
  initial: DEFAULT_THEME,
  isValid: (data): data is Theme => THEMES.some((theme) => theme === data),
};
