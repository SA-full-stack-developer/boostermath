export const afterNextPaint = (task: () => void) => requestAnimationFrame(() => setTimeout(task));
