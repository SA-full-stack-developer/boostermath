import { SchemaPathTree, validate } from '@angular/forms/signals';
import { DEFAULT_ENTRY_COLOR } from '@core/data/lists/entry-color';
import { isDay } from '@core/utils/day';
import { markRequired, requiredError, requiredNameError } from '@core/validators/required';

export const CALENDAR_FORM_SCHEMA = { date: '', title: '', color: DEFAULT_ENTRY_COLOR };

export type CalendarForm = typeof CALENDAR_FORM_SCHEMA;

export const calendarRules = (path: SchemaPathTree<CalendarForm>) => {
  markRequired(path.date);
  markRequired(path.title);
  validate(path.date, ({ value }) => {
    if (!value()) return requiredError();
    return isDay(value()) ? null : { kind: 'day', message: 'calendar.form.invalidDate' };
  });
  validate(path.title, ({ value }) => requiredNameError(value()));
};
