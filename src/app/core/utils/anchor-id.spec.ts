import { anchorId } from './anchor-id';

describe('anchorId', () => {
  it.each([
    ['¿De dónde salen los precios?', 'de-donde-salen-los-precios'],
    ['¡Hallazgo (carta)!', 'hallazgo-carta'],
    ['Precio, valor y coste', 'precio-valor-y-coste'],
    ['  Dos   espacios  ', 'dos-espacios'],
    ['--Con guiones--', 'con-guiones'],
    ['Año 2026: Ñandú', 'ano-2026-nandu'],
  ])('5c-8 turns "%s" into "%s"', (heading, id) => {
    expect(anchorId(heading)).toBe(id);
  });
});
