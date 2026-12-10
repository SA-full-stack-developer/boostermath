import { SchemaPathTree, validate } from '@angular/forms/signals';
import { DEFAULT_ENTRY_COLOR } from '@core/data/catalog';
import { isDay } from '@core/utils/day';
import { nameLengthError } from '@core/validators/name-length';

export const CALENDAR_FORM_SCHEMA = { date: '', title: '', color: DEFAULT_ENTRY_COLOR };

export type CalendarForm = typeof CALENDAR_FORM_SCHEMA;

const REQUIRED = { kind: 'required', message: 'common.form.required' };

export const calendarRules = (path: SchemaPathTree<CalendarForm>) => {
  validate(path.date, ({ value }) => (isDay(value()) ? null : REQUIRED));
  validate(path.title, ({ value }) => (value().trim() ? nameLengthError(value()) : REQUIRED));
};
