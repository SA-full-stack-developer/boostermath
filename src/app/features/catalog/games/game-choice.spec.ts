import { Location } from '@angular/common';
import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { chosenGame, injectGameChoice } from './game-choice';

const games = (...ids: string[]) => ids.map((id) => ({ id }));

const setup = (state: unknown, ...ids: string[]) => setupAt('/?a=1#x', state, ...ids);

const setupAt = (path: string, state: unknown, ...ids: string[]) => {
  const location = { getState: () => state, path: () => path, replaceState: vi.fn() };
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

  it('4a-2 starts on the game asked for in the address, below the one kept in history', () => {
    expect(setupAt('/?juego=b', null, 'a', 'b').choice.chosen()).toBe('b');
    TestBed.resetTestingModule();
    expect(setupAt('/?juego=b', { game: 'c' }, 'a', 'b', 'c').choice.chosen()).toBe('c');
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

  it('4a-2 keeps the current choice over the saved one when the list changes', () => {
    const { choice, visible } = setup({ game: 'b' }, 'a', 'b', 'c');
    choice.choose('c');
    visible.set(games('a', 'b', 'c'));
    expect(choice.chosen()).toBe('c');
  });

  it('4a-2 keeps the query and the fragment of the address when choosing', () => {
    const location = TestBed.inject(Location);
    location.replaceState('/', 'utm=x');
    location.go(`${location.path()}#packs`);
    const address = location.path(true);
    expect(address).toContain('utm=x#packs');
    const choice = TestBed.runInInjectionContext(() => injectGameChoice(signal(games('a', 'b'))));
    choice.choose('b');
    expect(location.path(true)).toBe(address);
  });

  it('4a-2 writes the choice to history without losing the router state', () => {
    const { choice, location } = setup({ navigationId: 3, ɵrouterPageId: 2 }, 'a', 'b');
    choice.choose('b');
    expect(location.replaceState).toHaveBeenCalledWith('/?a=1#x', '', {
      navigationId: 3,
      ɵrouterPageId: 2,
      game: 'b',
    });
  });
});
