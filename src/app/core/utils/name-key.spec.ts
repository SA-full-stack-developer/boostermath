import { nameKey } from './name-key';

describe('nameKey', () => {
  it.each([
    ['Colección: PRÉMIUM  (Mew)', 'coleccion-premium-mew'],
    ['coleccion premium mew', 'coleccion-premium-mew'],
    ['DRAGON HISTORY Ⅱ', 'dragon-history-ii'],
    ['30 aniversario', '30-aniversario'],
    ['ポケモン', 'ホケモン'],
    ['¡!', ''],
  ])('turns %s into %s', (name, key) => expect(nameKey(name)).toBe(key));
});
