interface Point {
  x: number;
  y: number;
}

interface Box {
  width: number;
  height: number;
}

export const CUT_LINE = { from: { x: 0, y: 0.32 }, to: { x: 1, y: 0.14 } } as const;

export const cutCoverage = (points: readonly Point[], { width, height }: Box) => {
  const x = (CUT_LINE.to.x - CUT_LINE.from.x) * width;
  const y = (CUT_LINE.to.y - CUT_LINE.from.y) * height;
  const length = Math.hypot(x, y);
  const reach = Math.max(24, width * 0.08);
  const along = points.flatMap((point) => {
    const fromX = point.x - CUT_LINE.from.x * width;
    const fromY = point.y - CUT_LINE.from.y * height;
    const isNear = Math.abs(fromX * y - fromY * x) / length <= reach;
    return isNear ? [(fromX * x + fromY * y) / length ** 2] : [];
  });
  return along.length ? Math.min(1, Math.max(...along) - Math.min(...along)) : 0;
};

export const isCut = (points: readonly Point[], box: Box) =>
  cutCoverage(points, box) >= 0.7 - Number.EPSILON * 8;

export const isTap = (points: readonly Point[], { width }: Box, durationMs: number) => {
  const [first] = points;
  const reach = Math.max(10, width * 0.04);
  return (
    !!first &&
    durationMs <= 500 &&
    points.every((point) => Math.hypot(point.x - first.x, point.y - first.y) <= reach)
  );
};
