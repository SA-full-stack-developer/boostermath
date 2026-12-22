type ViewportShape = Pick<VisualViewport, 'height' | 'offsetTop' | 'scale'>;

const ZOOM_TOLERANCE = 0.01;

export const hiddenGap = (viewport: ViewportShape | null, layoutHeight: number) => {
  if (!viewport || Math.abs(viewport.scale - 1) > ZOOM_TOLERANCE) return { top: 0, bottom: 0 };
  const top = Math.max(0, viewport.offsetTop);
  return { top, bottom: Math.max(0, layoutHeight - viewport.height - top) };
};
