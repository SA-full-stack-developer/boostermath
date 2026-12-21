import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { chosenGame, injectGameChoice } from './game-choice';

const games = (...ids: string[]) => ids.map((id) => ({ id }));

const setup = (state: unknown, ...ids: string[]) => {
  const location = { getState: () => state, replaceState: vi.fn() };
  TestBed.configureTestingModule({ providers: [{ provide: Location, useValue: location }] });
  const visible = signal(games(...ids));
  const choice = TestBed.runInInjectionContext(() => injectGameChoice(visible));
  return { choice, visible, location };
};

describe('game choice', () => {
  it('4a-2 keeps the saved game while it is visible', () => {
    expect(chosenGame(games('a', 'b'), undefined, 'b')).toBe('b');
  });

  it('4a-2 falls back to the top game when the saved one is hidden or is not text', () => {
    expect(chosenGame(games('a', 'b'), undefined, 'c')).toBe('a');
    expect(chosenGame(games('a', 'b'), undefined, 2)).toBe('a');
  });

  it('4a-2 chooses nothing without games', () => {
    expect(chosenGame([], 'a', 'b')).toBeUndefined();
  });

  it('4a-2 puts the current choice before the saved one', () => {
    expect(chosenGame(games('a', 'b', 'c'), 'c', 'b')).toBe('c');
  });

  it('4a-2 starts on the game kept in history', () => {
    expect(setup({ game: 'b' }, 'a', 'b').choice.chosen()).toBe('b');
  });

  it('4a-2 keeps the choice when the list changes and drops to the first when it goes', () => {
    const { choice, visible } = setup(null, 'a', 'b');
    expect(choice.chosen()).toBe('a');
    choice.choose('b');
    visible.set(games('a', 'b', 'c'));
    expect(choice.chosen()).toBe('b');
    visible.set(games('a', 'c'));
    expect(choice.chosen()).toBe('a');
  });

  it('4a-2 writes the choice to history without losing the router state', () => {
    const { choice, location } = setup({ navigationId: 3, ɵrouterPageId: 2 }, 'a', 'b');
    choice.choose('b');
    expect(location.replaceState).toHaveBeenCalledWith('/', '', {
      navigationId: 3,
      ɵrouterPageId: 2,
      game: 'b',
    });
  });
});
