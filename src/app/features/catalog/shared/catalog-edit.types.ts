import { SchemaPath, SchemaPathTree, validate } from '@angular/forms/signals';
import { CollectionFields } from '@core/data/library/collection-edit';
import { GameFields } from '@core/data/library/library-edit';
import { isDay } from '@core/utils/day';
import { matchName } from '@core/utils/name-key';
import { isUploadedImage, isWebLink } from '@core/utils/safe-url';
import { markRequired, requiredNameError } from '@core/validators/required';

export const GAME_ICONS = [
  '⚡',
  '🔥',
  '💧',
  '🌿',
  '🐉',
  '🃏',
  '🎴',
  '🎲',
  '🧙',
  '⚔️',
  '🛡️',
  '🏆',
  '⭐',
  '🌟',
  '💎',
  '👾',
  '🤖',
  '🦖',
  '🐱',
  '🐶',
  '🦊',
  '🚀',
  '🌍',
  '🎮',
  '🧩',
  '🔮',
  '📦',
  '💀',
  '👑',
  '🦄',
  '🍀',
  '🌙',
  '☀️',
  '❄️',
  '🎯',
  '🏰',
  '🧪',
  '🪄',
  '🕹️',
  '🎁',
] as const;

export const GAME_FORM_SCHEMA = {
  name: '',
  icon: GAME_ICONS[0],
  image: '',
} as const satisfies GameFields;

export const nameRules = (
  path: SchemaPath<string>,
  taken: () => readonly string[] = () => [],
  takenMessage = 'catalog.edit.game.taken',
) => {
  markRequired(path);
  validate(path, ({ value }) => {
    const name = value().trim();
    const error = requiredNameError(name);
    if (error) return error;
    const key = matchName(name);
    return taken().some((other) => matchName(other) === key)
      ? { kind: 'taken', message: takenMessage }
      : null;
  });
};

export const imageRules = (path: SchemaPath<string>, kept: () => string = () => '') =>
  validate(path, ({ value }) => {
    const url = value();
    return !url || isWebLink(url) || isUploadedImage(url) || url === kept()
      ? null
      : { kind: 'link', message: 'common.image.invalidLink' };
  });

export const collectionRules = (
  path: SchemaPathTree<CollectionFields>,
  taken: () => readonly string[],
  kept: () => string,
) => {
  nameRules(path.name, taken, 'catalog.edit.collection.taken');
  imageRules(path.logo, kept);
};

export const releaseRules = (path: SchemaPathTree<{ region: string; date: string }>) =>
  validate(path.date, ({ value }) =>
    !value() || isDay(value())
      ? null
      : { kind: 'day', message: 'catalog.edit.expansion.invalidDate' },
  );
