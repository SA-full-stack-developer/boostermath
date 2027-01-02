import { SchemaPath, SchemaPathTree, validate } from '@angular/forms/signals';
import { parsePrice } from '@core/domain/pricing/price-format';
import { parseRate } from '@core/data/rates/rates';
import { parseWholeNumber } from '@core/utils/whole-number';
import { markRequired, requiredError } from '@core/validators/required';

export const TOOLS_FORM_SCHEMA = { packs: '1', price: '6', amount: '1', currency: 'CNY' };

export type ToolsForm = typeof TOOLS_FORM_SCHEMA;

const writtenRules = (
  path: SchemaPath<string>,
  parse: (text: string) => number | null,
  message: string,
) =>
  validate(path, ({ value }) =>
    !value().trim() || parse(value()) ? null : { kind: 'written', message },
  );

export const toolsRules = (path: SchemaPathTree<ToolsForm>) => {
  writtenRules(path.packs, parseWholeNumber, 'tools.calculator.invalidPacks');
  writtenRules(path.price, parsePrice, 'tools.calculator.invalidPrice');
  writtenRules(path.amount, parsePrice, 'tools.converter.invalidAmount');
};

export const rateRules = (path: SchemaPath<string>) => {
  markRequired(path);
  validate(path, ({ value }) => {
    if (!value().trim()) return requiredError();
    return parseRate(value()) === null ? { kind: 'rate', message: 'tools.rates.invalid' } : null;
  });
};
