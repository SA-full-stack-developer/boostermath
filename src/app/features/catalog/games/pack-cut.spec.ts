import { CUT_LINE, cutCoverage, isCut, isTap } from './pack-cut';

const BOX = { width: 300, height: 500 };

const onLine = (fraction: number, away = 0) => {
  const { from, to } = CUT_LINE;
  const x = (to.x - from.x) * BOX.width;
  const y = (to.y - from.y) * BOX.height;
  const length = Math.hypot(x, y);
  return {
    x: from.x * BOX.width + x * fraction - (y / length) * away,
    y: from.y * BOX.height + y * fraction + (x / length) * away,
  };
};

const stroke = (...fractions: number[]) => fractions.map((fraction) => onLine(fraction));

describe('pack cut', () => {
  it.each([
    { from: 0, to: 0.69, cuts: false },
    { from: 0, to: 0.7, cuts: true },
    { from: 0.15, to: 0.84, cuts: false },
    { from: 0.15, to: 0.86, cuts: true },
  ])('4b-2 cuts: $cuts from $from to $to of the line, both ways', ({ from, to, cuts }) => {
    expect(isCut(stroke(from, to), BOX)).toBe(cuts);
    expect(isCut(stroke(to, from), BOX)).toBe(cuts);
  });

  it('4b-2 counts the stretch between the two furthest points', () => {
    expect(cutCoverage(stroke(0.3, 0.1, 0.6, 0.4), BOX)).toBeCloseTo(0.5);
  });

  it('4b-2 never goes past the whole line', () => {
    expect(cutCoverage(stroke(-0.2, 1.2), BOX)).toBe(1);
  });

  it.each([
    { away: 23, coverage: 1 },
    { away: -23, coverage: 1 },
    { away: 25, coverage: 0 },
    { away: -25, coverage: 0 },
  ])('4b-2 covers $coverage with points $away px off a narrow pack', ({ away, coverage }) => {
    expect(cutCoverage([onLine(0, away), onLine(1, away)], BOX)).toBeCloseTo(coverage);
  });

  it('4b-2 lets a wide pack stray by 8 % of its width', () => {
    const box = { width: 500, height: 800 };
    const straight = (above: number) => [
      { x: 0, y: CUT_LINE.from.y * box.height - above },
      { x: box.width, y: CUT_LINE.to.y * box.height - above },
    ];
    expect(cutCoverage(straight(39), box)).toBeGreaterThan(0.9);
    expect(cutCoverage(straight(45), box)).toBe(0);
  });

  it('4b-2 leaves out the points far from the line', () => {
    expect(cutCoverage([onLine(0.1), onLine(0.3), onLine(0.9, 100)], BOX)).toBeCloseTo(0.2);
  });

  it.each([[], [{ x: 0, y: 499 }]])('4b-2 covers nothing with %o', (...points) => {
    expect(cutCoverage(points, BOX)).toBe(0);
  });

  it.each([
    { moved: 0, duration: 100, tap: true },
    { moved: 12, duration: 500, tap: true },
    { moved: 13, duration: 100, tap: false },
    { moved: 0, duration: 501, tap: false },
  ])('4b-2 is a tap: $tap after moving $moved px in $duration ms', ({ moved, duration, tap }) => {
    const points = [
      { x: 100, y: 100 },
      { x: 100 + moved, y: 100 },
      { x: 100, y: 100 },
    ];
    expect(isTap(points, BOX, duration)).toBe(tap);
  });

  it('4b-2 gives a small pack 10 px to still be a tap', () => {
    const box = { width: 100, height: 168 };
    const moved = (distance: number) => [
      { x: 0, y: 0 },
      { x: 0, y: distance },
    ];
    expect(isTap(moved(10), box, 100)).toBe(true);
    expect(isTap(moved(11), box, 100)).toBe(false);
  });

  it('4b-2 is not a tap without points', () => {
    expect(isTap([], BOX, 100)).toBe(false);
  });
});
