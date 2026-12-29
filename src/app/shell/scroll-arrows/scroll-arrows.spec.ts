import { TestBed } from '@angular/core/testing';
import { MotionService } from '@core/motion/motion.service';
import { provideTranslateService } from '@ngx-translate/core';
import { ScrollArrows } from './scroll-arrows';

const PAGE = 3000;

describe('ScrollArrows', () => {
  const disconnect = vi.fn();
  let resized: () => void;

  beforeEach(() => {
    vi.stubGlobal(
      'ResizeObserver',
      class {
        constructor(callback: () => void) {
          resized = callback;
        }
        observe = vi.fn();
        disconnect = disconnect;
      },
    );
    vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    Reflect.deleteProperty(document.documentElement, 'scrollHeight');
    window.scrollY = 0;
    localStorage.clear();
  });

  const setHeight = (value: number) =>
    Object.defineProperty(document.documentElement, 'scrollHeight', { value, configurable: true });

  const render = async (height = PAGE) => {
    setHeight(height);
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(ScrollArrows);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return { fixture, buttons: () => [...element.querySelectorAll('button')] };
  };

  const disabled = (buttons: HTMLButtonElement[]) =>
    buttons.map((button) => button.getAttribute('aria-disabled'));

  it('shows nothing until the page can scroll', async () => {
    const { fixture, buttons } = await render(window.innerHeight);
    expect(buttons()).toHaveLength(0);

    setHeight(PAGE);
    resized();
    await fixture.whenStable();

    expect(buttons()).toHaveLength(2);
  });

  it('dims the arrow that has nowhere to go', async () => {
    const { fixture, buttons } = await render();
    expect(disabled(buttons())).toEqual(['true', 'false']);

    window.scrollY = PAGE - window.innerHeight;
    window.dispatchEvent(new Event('scroll'));
    await fixture.whenStable();

    expect(disabled(buttons())).toEqual(['false', 'true']);
  });

  it('scrolls smoothly to both ends', async () => {
    const { buttons } = await render();
    const [top, bottom] = buttons();

    top.click();
    bottom.click();

    expect(window.scrollTo).toHaveBeenNthCalledWith(1, { top: 0, behavior: 'smooth' });
    expect(window.scrollTo).toHaveBeenNthCalledWith(2, { top: PAGE, behavior: 'smooth' });
  });

  it('jumps without animation when motion is reduced', async () => {
    const { buttons } = await render();
    TestBed.inject(MotionService).use(true);

    buttons()[1].click();

    expect(window.scrollTo).toHaveBeenCalledWith({ top: PAGE, behavior: 'instant' });
  });

  it('stops observing when destroyed', async () => {
    const { fixture } = await render();

    fixture.destroy();

    expect(disconnect).toHaveBeenCalled();
  });
});
