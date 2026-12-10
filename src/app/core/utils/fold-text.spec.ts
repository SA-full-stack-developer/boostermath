import { foldText } from './fold-text';

describe('foldText', () => {
  it.each([
    ['accents', 'Colección PRÉMIUM', 'coleccion premium'],
    ['capitals', 'ÉLITE', 'elite'],
    ['the spaces at both ends', '  caja \t', 'caja'],
    ['compatibility characters', 'HISTORY Ⅱ', 'history ii'],
    ['only spaces', '   ', ''],
  ])('AC1 folds %s', (_, text, folded) => expect(foldText(text)).toBe(folded));

  it('AC1 keeps the spaces and signs in between', () => {
    expect(foldText('Mew:  (ex)')).toBe('mew:  (ex)');
  });
});
