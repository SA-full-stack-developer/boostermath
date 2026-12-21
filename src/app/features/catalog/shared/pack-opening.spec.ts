import { Location, ViewportScroller } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { NavigationSkipped, Router, Scroll } from '@angular/router';
import { Subject } from 'rxjs';
import { PackOpening } from './pack-opening';

const PAGE_STATE = { navigationId: 2, ɵrouterPageId: 1, game: 'pokemon' };

const setup = ({ isReady = true } = {}) => {
  const unsubscribe = vi.fn();
  let listener: (event: { state: unknown }) => void = () => undefined;
  const location = {
    url: '/',
    state: PAGE_STATE as unknown,
    path: () => location.url,
    getState: () => location.state,
    go: vi.fn((_path: string, _query: string, state: unknown) => {
      location.state = state;
    }),
    back: vi.fn(),
    subscribe: (next: typeof listener) => {
      listener = next;
      return { unsubscribe };
    },
  };
  const pop = (state: unknown = PAGE_STATE) => {
    location.state = state;
    listener({ state });
  };
  const events = new Subject<unknown>();
  const router = { events, navigate: vi.fn<Router['navigate']>().mockResolvedValue(true) };
  const scroller = {
    getScrollPosition: vi.fn(() => [0, 900]),
    scrollToPosition: vi.fn(),
  };
  TestBed.configureTestingModule({
    providers: [
      { provide: Location, useValue: location },
      { provide: Router, useValue: router },
      { provide: ViewportScroller, useValue: scroller },
    ],
  });
  const opening = TestBed.inject(PackOpening);
  const calls: string[] = [];
  const dialog = document.createElement('dialog');
  dialog.close = vi.fn(() => {
    calls.push(`close:${opening.phase()}`);
  });
  const origin = document.createElement('a');
  origin.focus = vi.fn(() => {
    calls.push(`focus:${opening.phase()}`);
  });
  if (isReady) opening.ready();
  const open = (at?: { x: number; y: number; time: number }) => {
    opening.open({
      at,
      gameId: 'pokemon',
      expansion: { id: 'x', name: 'Flowing Fists' },
      name: 'Fists',
      origin,
    });
    opening.attach(dialog);
  };
  const scroll = () => events.next(new Scroll(new NavigationSkipped(3, '/', 'same'), null, null));
  return {
    opening,
    location,
    router,
    scroller,
    dialog,
    origin,
    calls,
    open,
    pop,
    scroll,
    unsubscribe,
  };
};

describe('PackOpening', () => {
  afterEach(() => vi.useRealTimers());

  it('4b-3 adds one history entry that keeps the router and home state', () => {
    const { opening, location, scroller, open } = setup();
    open();
    expect(scroller.getScrollPosition).toHaveBeenCalledOnce();
    expect(location.go).toHaveBeenCalledExactlyOnceWith('/', '', { ...PAGE_STATE, packOpen: 'x' });
    expect(opening.phase()).toBe('open');
    expect(opening.current()?.name).toBe('Fists');
  });

  it.each([
    { how: 'right on the spot just after', x: 103, y: 104, time: 1200, isEcho: true },
    { how: 'too late', x: 100, y: 100, time: 2000, isEcho: false },
    { how: 'far away', x: 160, y: 100, time: 1200, isEcho: false },
  ])('4b-1 takes a press $how the opening click as its echo: $isEcho', (press) => {
    const { opening, open } = setup();
    open({ x: 100, y: 100, time: 1000 });
    const event = { clientX: press.x, clientY: press.y, timeStamp: press.time } as PointerEvent;
    expect(opening.isEcho(event)).toBe(press.isEcho);
  });

  it('4b-1 has no echo when the pack was opened with the keyboard', () => {
    const { opening, open } = setup();
    open();
    expect(opening.isEcho({ clientX: 0, clientY: 0, timeStamp: 0 } as PointerEvent)).toBe(false);
  });

  it('4b-1 does not open without a dialog on the page', () => {
    const { opening, location, open } = setup({ isReady: false });
    open();
    expect(location.go).not.toHaveBeenCalled();
    expect(opening.current()).toBeNull();
  });

  it('4b-1 stops being ready when the dialog goes away', () => {
    const { opening, open } = setup();
    open();
    opening.leave();
    expect(opening.isReady()).toBe(false);
    expect(opening.current()).toBeNull();
    expect(opening.phase()).toBe('idle');
  });

  it('4b-3 goes back once when cancelling its own entry', () => {
    const { opening, location, open } = setup();
    open();
    opening.cancel();
    opening.cancel();
    expect(location.back).toHaveBeenCalledOnce();
  });

  it('4b-3 closes right away when its entry is gone', () => {
    const { opening, location, scroller, open, scroll, calls } = setup();
    open();
    location.state = PAGE_STATE;
    opening.cancel();
    scroll();
    expect(location.back).not.toHaveBeenCalled();
    expect(calls).toEqual(['close:open', 'focus:idle']);
    expect(scroller.scrollToPosition).not.toHaveBeenCalled();
  });

  it('4b-3 closes the dialog before focusing the pack', () => {
    const { opening, pop, open, calls } = setup();
    open();
    pop();
    expect(calls).toEqual(['close:open', 'focus:idle']);
    expect(opening.current()).toBeNull();
  });

  it('4b-3 puts the scroll back in a microtask after the router scrolls', async () => {
    const { scroller, pop, open, scroll } = setup();
    open();
    pop();
    scroll();
    expect(scroller.scrollToPosition).not.toHaveBeenCalled();
    await Promise.resolve();
    expect(scroller.scrollToPosition).toHaveBeenCalledExactlyOnceWith([0, 900], {
      behavior: 'instant',
    });
  });

  it('4b-3 stops waiting for the router after a second', async () => {
    vi.useFakeTimers();
    const { scroller, pop, open, scroll } = setup();
    open();
    pop();
    vi.advanceTimersByTime(1000);
    scroll();
    await Promise.resolve();
    expect(scroller.scrollToPosition).not.toHaveBeenCalled();
  });

  it('4b-3 leaves the scroll to the router when going back to another page', async () => {
    const { location, scroller, pop, open, scroll } = setup();
    open();
    location.url = '/data';
    pop();
    scroll();
    await Promise.resolve();
    expect(scroller.scrollToPosition).not.toHaveBeenCalled();
  });

  it('4b-3 does not navigate when going back in the middle of the cut', () => {
    vi.useFakeTimers();
    const { opening, router, pop, open } = setup();
    open();
    opening.cut();
    expect(opening.phase()).toBe('cutting');
    pop();
    opening.finishCut();
    vi.runAllTimers();
    expect(router.navigate).not.toHaveBeenCalled();
  });

  it('4b-2 finishes the cut by itself when the animation never ends', () => {
    vi.useFakeTimers();
    const { opening, router, open } = setup();
    open();
    opening.cut();
    vi.runAllTimers();
    opening.finishCut();
    expect(router.navigate).toHaveBeenCalledExactlyOnceWith(['/juegos', 'pokemon', 'x'], {
      replaceUrl: true,
    });
  });

  it('4b-2 keeps the dialog until the expansion is there', async () => {
    const { opening, open, calls } = setup();
    open();
    opening.cut();
    const finished = opening.finishCut();
    expect(opening.current()).not.toBeNull();
    expect(calls).toEqual([]);
    await finished;
    expect(opening.current()).toBeNull();
    expect(opening.phase()).toBe('idle');
  });

  it('4b-2 closes and forgets the deal when the navigation fails', async () => {
    const { opening, router, open, calls } = setup();
    router.navigate.mockResolvedValue(false);
    open();
    opening.cut();
    await opening.finishCut();
    expect(calls).toEqual(['close:cutting', 'focus:idle']);
    expect(opening.takeDeal('pokemon', 'x')).toBe(false);
  });

  it('4b-4 deals once after a cut and only for that expansion', () => {
    const { opening, open } = setup();
    open();
    opening.cut();
    opening.finishCut();
    expect(opening.takeDeal('pokemon', 'x')).toBe(true);
    expect(opening.takeDeal('pokemon', 'x')).toBe(false);
  });

  it('4b-5 forgets the deal when another expansion shows up', () => {
    const { opening, open } = setup();
    open();
    opening.cut();
    opening.finishCut();
    expect(opening.takeDeal('pokemon', 'y')).toBe(false);
    expect(opening.takeDeal('pokemon', 'x')).toBe(false);
  });

  it('4b-3 stops listening to the history when destroyed', () => {
    const { unsubscribe } = setup();
    TestBed.resetTestingModule();
    expect(unsubscribe).toHaveBeenCalledOnce();
  });
});
