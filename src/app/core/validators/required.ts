import { nameLengthError } from './name-length';

export const requiredError = () => ({ kind: 'required', message: 'common.form.required' });

export const requiredNameError = (name: string) =>
  name.trim() ? nameLengthError(name) : requiredError();
