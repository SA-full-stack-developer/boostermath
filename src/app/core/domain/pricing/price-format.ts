export const formatAmount = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: true,
}).format;

export const formatRate = new Intl.NumberFormat('es-ES', {
  maximumFractionDigits: 4,
  useGrouping: true,
}).format;

export function parsePrice(text: string, decimals = 2) {
  const trimmed = text.trim();
  const written = new RegExp(`^(?:\\d+|[1-9]\\d{0,2}(?:\\.\\d{3})+)(?:,\\d{1,${decimals}})?$`);
  if (!written.test(trimmed)) {
    return null;
  }
  const amount = Number(trimmed.replaceAll('.', '').replace(',', '.'));
  return Number.isFinite(amount) && amount > 0 ? amount : null;
}
