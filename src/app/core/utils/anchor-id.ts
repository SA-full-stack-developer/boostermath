import { foldText } from './fold-text';

export const anchorId = (heading: string) =>
  foldText(heading)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
