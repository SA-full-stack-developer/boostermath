const DAY = /^\d{4}-\d{2}-\d{2}$/;

export const isDay = (text: string) => {
  if (!DAY.test(text)) return false;
  const date = new Date(text);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(text);
};
