export const keptText = (
  written: string | undefined,
  value: number,
  parse: (text: string) => number | null,
  format: (value: number) => string,
) => (written !== undefined && parse(written) === value ? written : format(value));
