import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTestTranslate } from '@testing/translate';
import { stubShowModal } from '@testing/dialog';
import { DESKTOP_QUERY, NavPanel } from './nav-panel';

@Component({
  imports: [NavPanel],
  template: `
    <app-nav-panel label="Juegos" icon="cards" panelId="panel-games">
      <a href="/juegos/pokemon">Pokémon</a>
    </app-nav-panel>
  `,
})
class Host {}

class FakeQuery extends EventTarget {
  matches = false;
  media = DESKTOP_QUERY;
}

describe('NavPanel', () => {
  let query: FakeQuery;

  beforeEach(() => {
    stubShowModal();
    query = new FakeQuery();
    vi.stubGlobal('matchMedia', () => query);
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideTestTranslate()] });
  });

  afterEach(() => vi.unstubAllGlobals());

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const tab: HTMLButtonElement = fixture.nativeElement.querySelector('button');
    return { fixture, tab };
  };

  it('AC7 opens as a modal below the desktop breakpoint', async () => {
    const { fixture, tab } = await render();
    tab.click();
    await fixture.whenStable();
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
    expect(HTMLDialogElement.prototype.show).not.toHaveBeenCalled();
    expect(tab.getAttribute('aria-expanded')).toBe('true');
  });

  it('AC14 opens without blocking the page from the desktop breakpoint', async () => {
    query.matches = true;
    const { fixture, tab } = await render();
    tab.click();
    await fixture.whenStable();
    expect(HTMLDialogElement.prototype.show).toHaveBeenCalledOnce();
    expect(HTMLDialogElement.prototype.showModal).not.toHaveBeenCalled();
    expect(tab.getAttribute('aria-expanded')).toBe('true');
  });

  it('AC14 closes when the viewport crosses the breakpoint while it is open', async () => {
    const { fixture, tab } = await render();
    tab.click();
    await fixture.whenStable();
    query.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(HTMLDialogElement.prototype.close).toHaveBeenCalledOnce();
    expect(tab.getAttribute('aria-expanded')).toBe('false');
  });

  it('closes on a press that starts and ends on the veil, not on a drag from its content', async () => {
    const { fixture, tab } = await render();
    const element = fixture.nativeElement as HTMLElement;
    const dialog = element.querySelector('dialog') as HTMLDialogElement;
    const press = (target: Element) =>
      target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    tab.click();
    press(dialog.querySelector('h2') as Element);
    dialog.click();
    await fixture.whenStable();
    expect(tab.getAttribute('aria-expanded')).toBe('true');
    press(dialog);
    dialog.click();
    await fixture.whenStable();
    expect(tab.getAttribute('aria-expanded')).toBe('false');
  });
});
