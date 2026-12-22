import { hiddenGap } from './hidden-gap';

describe('hiddenGap', () => {
  const layout = 740;

  it('is zero without a visual viewport', () => {
    expect(hiddenGap(null, layout)).toEqual({ top: 0, bottom: 0 });
  });

  it('is zero while the user pinch-zooms', () => {
    expect(hiddenGap({ height: 400, offsetTop: 100, scale: 2 }, layout)).toEqual({
      top: 0,
      bottom: 0,
    });
  });

  it('is zero when the visible area is the whole window', () => {
    expect(hiddenGap({ height: 740, offsetTop: 0, scale: 1 }, layout)).toEqual({
      top: 0,
      bottom: 0,
    });
  });

  it('hides the bottom when a keyboard shrinks the height', () => {
    expect(hiddenGap({ height: 400, offsetTop: 0, scale: 1 }, layout)).toEqual({
      top: 0,
      bottom: 340,
    });
  });

  it('hides the top when the visible area is scrolled down', () => {
    expect(hiddenGap({ height: 400, offsetTop: 200, scale: 1 }, layout)).toEqual({
      top: 200,
      bottom: 140,
    });
  });

  it('never goes negative', () => {
    expect(hiddenGap({ height: 800, offsetTop: -20, scale: 1 }, layout)).toEqual({
      top: 0,
      bottom: 0,
    });
  });

  it('treats a scale a hair off 1 as no zoom', () => {
    expect(hiddenGap({ height: 400, offsetTop: 0, scale: 1.0004 }, layout)).toEqual({
      top: 0,
      bottom: 340,
    });
  });

  it('is zero from a visible zoom of 5 percent', () => {
    expect(hiddenGap({ height: 400, offsetTop: 0, scale: 1.05 }, layout)).toEqual({
      top: 0,
      bottom: 0,
    });
  });
});
