const PRICE = /^(?:\d+|[1-9]\d{0,2}(?:\.\d{3})+)(?:,\d{1,2})?$/;

export const formatAmount = new Intl.NumberFormat('es-ES', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
  useGrouping: true,
}).format;

export function parsePrice(text: string) {
  const trimmed = text.trim();
  if (!PRICE.test(trimmed)) {
    return null;
  }
  const euros = Number(trimmed.replaceAll('.', '').replace(',', '.'));
  return Number.isFinite(euros) && euros > 0 ? euros : null;
}
