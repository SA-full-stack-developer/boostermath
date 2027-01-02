import { ApplicationRef, Component, PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { RedirectCommand, Router, provideRouter } from '@angular/router';
import { NEVER } from 'rxjs';
import { PageFocus } from './page-focus';

@Component({ template: '' })
class Blank {}

describe('PageFocus', () => {
  const add = (html: string) => {
    const host = document.createElement('div');
    host.innerHTML = html;
    document.body.append(host);
    return host;
  };

  const setup = (platform = 'browser') => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          {
            path: 'old',
            component: Blank,
            canActivate: [() => new RedirectCommand(TestBed.inject(Router).parseUrl('/a'))],
          },
          { path: 'slow', component: Blank, canMatch: [() => NEVER] },
          { path: '**', component: Blank },
        ]),
        { provide: PLATFORM_ID, useValue: platform },
      ],
    });
    const pageFocus = TestBed.inject(PageFocus);
    const router = TestBed.inject(Router);
    const go = async (url: string) => {
      await router.navigateByUrl(url);
      await TestBed.inject(ApplicationRef).whenStable();
    };
    return { pageFocus, router, go };
  };

  afterEach(() => {
    document.body.replaceChildren();
  });

  it('AC4 focuses the title inside main before any other, without scrolling', () => {
    add('<h1>Fuera</h1><main><h1>Dentro</h1></main>');
    const title = document.querySelector('main h1') as HTMLElement;
    const focus = vi.spyOn(title, 'focus');
    expect(setup().pageFocus.focusTitle()).toBe(true);
    expect(document.activeElement).toBe(title);
    expect(title.getAttribute('tabindex')).toBe('-1');
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('AC2 falls back to the first title of the document and keeps its tabindex', () => {
    add('<h1 tabindex="0">Fuera</h1>');
    expect(setup().pageFocus.focusTitle()).toBe(true);
    expect(document.activeElement?.textContent).toBe('Fuera');
    expect(document.activeElement?.getAttribute('tabindex')).toBe('0');
  });

  it('AC3 leaves the focus where it was when there is no title', () => {
    const button = add('<button>Abrir</button>').querySelector('button');
    button?.focus();
    expect(setup().pageFocus.focusTitle()).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it('AC4 moves the focus on a route change, not on the first load nor the same route', async () => {
    add('<main><h1>Página</h1></main>');
    const { pageFocus, go } = setup();
    pageFocus.watchNavigation();
    const focus = vi.spyOn(pageFocus, 'focusTitle');
    await go('/a');
    await go('/a?q=1');
    await go('/a#x');
    expect(focus).not.toHaveBeenCalled();
    await go('/b');
    expect(focus).toHaveBeenCalledOnce();
    expect(document.activeElement?.textContent).toBe('Página');
    await go('/a');
    expect(focus).toHaveBeenCalledTimes(2);
  });

  it('AC4 moves the focus when another navigation cancels the first one', async () => {
    add('<main><h1>Página</h1></main>');
    const { pageFocus, router, go } = setup();
    pageFocus.watchNavigation();
    void router.navigateByUrl('/slow');
    await go('/b');
    expect(document.activeElement).toBe(document.querySelector('h1'));
  });

  it('[perf-movil] AC5 treats the redirect of the first load as part of it', async () => {
    add('<main><h1>Página</h1></main>');
    const { pageFocus, go } = setup();
    pageFocus.watchNavigation();
    const focus = vi.spyOn(pageFocus, 'focusTitle');
    await go('/old');
    expect(focus).not.toHaveBeenCalled();
    await go('/b');
    expect(focus).toHaveBeenCalledOnce();
  });

  it('AC4 retries once when the title is not there yet', async () => {
    const { pageFocus, go } = setup();
    pageFocus.watchNavigation();
    const focus = vi.spyOn(pageFocus, 'focusTitle').mockReturnValue(false);
    await go('/a');
    await go('/b');
    expect(focus).toHaveBeenCalledTimes(2);
  });

  it('AC1 does not take the focus out of an open dialog', async () => {
    add('<main><h1>Página</h1></main><dialog open><button>Aceptar</button></dialog>');
    const button = document.querySelector('button');
    const { pageFocus, go } = setup();
    pageFocus.watchNavigation();
    await go('/a');
    button?.focus();
    await go('/b');
    expect(document.activeElement).toBe(button);
  });

  it('AC4 does not watch the navigation on the server', async () => {
    add('<main><h1>Página</h1></main>');
    const { pageFocus, go } = setup('server');
    pageFocus.watchNavigation();
    await go('/a');
    await go('/b');
    expect(document.activeElement).toBe(document.body);
  });
});
