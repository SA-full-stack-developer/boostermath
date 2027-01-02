import { SchemaPathTree, validate } from '@angular/forms/signals';
import { parseWebLink } from '@core/utils/safe-url';
import { nameLengthError } from '@core/validators/name-length';
import { markRequired, requiredError } from '@core/validators/required';

export const NEWS_FORM_SCHEMA = { url: '', name: '' };

export type NewsForm = typeof NEWS_FORM_SCHEMA;

export const newsRules =
  (takenUrls: () => readonly string[]) => (path: SchemaPathTree<NewsForm>) => {
    markRequired(path.url);
    validate(path.url, ({ value }) => {
      if (!value().trim()) return requiredError();
      const href = parseWebLink(value());
      if (!href) return { kind: 'link', message: 'news.form.invalidLink' };
      return takenUrls().includes(href) ? { kind: 'taken', message: 'news.form.duplicate' } : null;
    });
    validate(path.name, ({ value }) => nameLengthError(value()));
  };
