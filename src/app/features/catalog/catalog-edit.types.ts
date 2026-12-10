import { SchemaPath, SchemaPathTree, validate } from '@angular/forms/signals';
import { GameFields } from '@core/data/library-edit';
import { isDay } from '@core/utils/day';
import { isUploadedImage, isWebLink } from '@core/utils/safe-url';
import { nameLengthError } from '@core/validators/name-length';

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
) =>
  validate(path, ({ value }) => {
    const name = value().trim();
    if (!name) return { kind: 'required', message: 'common.form.required' };
    const lengthError = nameLengthError(name);
    if (lengthError) return lengthError;
    const key = name.toLocaleLowerCase();
    return taken().some((other) => other.trim().toLocaleLowerCase() === key)
      ? { kind: 'taken', message: takenMessage }
      : null;
  });

export const imageRules = (path: SchemaPath<string>, kept: () => string = () => '') =>
  validate(path, ({ value }) => {
    const url = value();
    return !url || isWebLink(url) || isUploadedImage(url) || url === kept()
      ? null
      : { kind: 'link', message: 'common.image.invalidLink' };
  });

export const releaseRules = (path: SchemaPathTree<{ region: string; date: string }>) => {
  validate(path.region, ({ value }) =>
    value().trim() ? null : { kind: 'required', message: 'common.form.required' },
  );
  validate(path.date, ({ value }) =>
    isDay(value()) ? null : { kind: 'day', message: 'catalog.edit.expansion.invalidDate' },
  );
};
