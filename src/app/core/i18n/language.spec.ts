import { LANGUAGE_PATHS, languageFromPath } from './language';

describe('languageFromPath', () => {
  it.each(['/', '', '/x', '/english', '/x/en', '/?lang=en', '/#en'])(
    'reads %o as Spanish',
    (path) => {
      expect(languageFromPath(path)).toBe('es');
    },
  );

  it.each(['/en/', '/en', '/en/x', '/en?a=1', '/en/#top'])('reads %o as English', (path) => {
    expect(languageFromPath(path)).toBe('en');
  });

  it('maps each language path back to its language', () => {
    expect(languageFromPath(LANGUAGE_PATHS.es)).toBe('es');
    expect(languageFromPath(LANGUAGE_PATHS.en)).toBe('en');
  });
});
