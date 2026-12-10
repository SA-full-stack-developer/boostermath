import { SchemaPathTree, validate } from '@angular/forms/signals';
import { NAME_LIMIT } from '@core/data/catalog';
import { Site } from '@core/data/news';
import { parseWebLink } from '@core/utils/safe-url';

export type NewsForm = Site;

export const NEWS_FORM_SCHEMA: NewsForm = { url: '', name: '' };

export const newsRules =
  (takenUrls: () => readonly string[]) => (path: SchemaPathTree<NewsForm>) => {
    validate(path.url, ({ value }) => {
      if (!value().trim()) return { kind: 'required', message: 'common.form.required' };
      const href = parseWebLink(value());
      if (!href) return { kind: 'link', message: 'news.form.invalidLink' };
      return takenUrls().includes(href) ? { kind: 'taken', message: 'news.form.duplicate' } : null;
    });
    validate(path.name, ({ value }) =>
      value().trim().length > NAME_LIMIT
        ? { kind: 'maxLength', message: 'common.form.tooLong' }
        : null,
    );
  };
