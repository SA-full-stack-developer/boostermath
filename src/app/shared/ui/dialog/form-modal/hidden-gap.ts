type ViewportShape = Pick<VisualViewport, 'height' | 'offsetTop' | 'scale'>;

export const hiddenGap = (viewport: ViewportShape | null, layoutHeight: number) => {
  if (!viewport || viewport.scale !== 1) return { top: 0, bottom: 0 };
  const top = Math.max(0, viewport.offsetTop);
  return { top, bottom: Math.max(0, layoutHeight - viewport.height - top) };
};
