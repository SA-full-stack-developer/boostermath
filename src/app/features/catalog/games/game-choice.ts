import { Location } from '@angular/common';
import { Signal, inject, linkedSignal } from '@angular/core';
import { GAME_PARAM } from '@core/guards/game-redirect.guard';

export const chosenGame = (games: readonly { id: string }[], ...preferred: unknown[]) =>
  (preferred.find((id) => games.some((game) => game.id === id)) as string | undefined) ??
  games.at(0)?.id;

export const injectGameChoice = (games: Signal<readonly { id: string }[]>) => {
  const location = inject(Location);
  const state = () => location.getState() as { game?: unknown } | null | undefined;
  const saved = state()?.game;
  const requested = new URLSearchParams(location.path().split('?')[1]).get(GAME_PARAM);
  const chosen = linkedSignal<readonly { id: string }[], string | undefined>({
    source: games,
    computation: (list, previous) => chosenGame(list, previous?.value, saved, requested),
  });
  return {
    chosen: chosen.asReadonly(),
    choose(id: string) {
      chosen.set(id);
      location.replaceState(location.path(true), '', { ...state(), game: id });
    },
  };
};
