const DIGITS = /^\d+$/;

export const parseWholeNumber = (text: string) => {
  const written = text.trim();
  const value = Number(written);
  return DIGITS.test(written) && Number.isSafeInteger(value) ? value : null;
};
