import { SchemaPathTree, applyWhen, validate } from '@angular/forms/signals';
import { requiredError } from '@core/validators/required';
import { nameRules } from '../shared/catalog-edit.types';

export const NEW_EXPANSION = '+new';

export const PRODUCT_TRANSFER_FORM_SCHEMA = { gameId: '', expansionId: '', newName: '' } as const;

export type ProductTransferForm = Record<keyof typeof PRODUCT_TRANSFER_FORM_SCHEMA, string>;

export const productTransferRules = (path: SchemaPathTree<ProductTransferForm>) => {
  for (const chosen of [path.gameId, path.expansionId]) {
    validate(chosen, ({ value }) => (value() ? null : requiredError()));
  }
  applyWhen(
    path,
    ({ value }) => value().expansionId === NEW_EXPANSION,
    ({ newName }) => {
      nameRules(newName);
    },
  );
};
