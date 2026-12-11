import { Finding } from './finding';
import { ExpansionData } from '@core/data/user/user-data';

export const HISTORY_LIMIT = 10;

export type FindingFields = Omit<Finding, 'history' | 'updatedAt'>;
export interface FindingTarget {
  readonly index: number;
  readonly finding: Finding;
}

const isTarget = (data: ExpansionData, { index, finding }: FindingTarget) =>
  data.findings[index] !== undefined &&
  JSON.stringify(data.findings[index]) === JSON.stringify(finding);

const replaceAt = (data: ExpansionData, index: number, next: readonly Finding[]) => ({
  ...data,
  findings: [...data.findings.slice(0, index), ...next, ...data.findings.slice(index + 1)],
});

export const sortFindings = <T extends { finding: Finding }>(entries: readonly T[]) =>
  [...entries].sort(
    (a, b) =>
      Number(b.finding.isAvailable) - Number(a.finding.isAvailable) ||
      a.finding.price - b.finding.price,
  );

export const addFinding = (data: ExpansionData, fields: FindingFields, now: number) => ({
  ...data,
  findings: [...data.findings, { ...fields, history: [], updatedAt: now }],
});

export const editFinding = (
  data: ExpansionData,
  target: FindingTarget,
  fields: FindingFields,
  now: number,
) => {
  if (!isTarget(data, target)) return data;
  const { price, history, updatedAt } = target.finding;
  return replaceAt(data, target.index, [
    {
      ...fields,
      productId: target.finding.productId,
      history:
        fields.price === price
          ? history
          : [...history, { price, at: updatedAt ?? 0 }].slice(-HISTORY_LIMIT),
      updatedAt: now,
    },
  ]);
};

export const setAvailable = (data: ExpansionData, target: FindingTarget, isAvailable: boolean) =>
  isTarget(data, target)
    ? replaceAt(data, target.index, [{ ...target.finding, isAvailable }])
    : data;

export const deleteFinding = (data: ExpansionData, target: FindingTarget) =>
  isTarget(data, target) ? replaceAt(data, target.index, []) : data;

export const priceTrend = ({ history, price }: Finding) => {
  const previous = history.at(-1)?.price;
  return previous === undefined ? null : { previous, isDown: price < previous };
};
