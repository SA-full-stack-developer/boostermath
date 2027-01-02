import { REQUIRED, SchemaPath, metadata } from '@angular/forms/signals';
import { nameLengthError } from './name-length';

export const markRequired = (path: SchemaPath<string>) => metadata(path, REQUIRED, () => true);

export const requiredError = () => ({ kind: 'required', message: 'common.form.required' });

export const requiredNameError = (name: string) =>
  name.trim() ? nameLengthError(name) : requiredError();
