import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { InputModality } from '@shared/services/input-modality/input-modality';
import { ListFocus } from './list-focus';

@Component({
  imports: [ListFocus],
  template: `
    <h1 tabindex="-1">Title</h1>
    @if (hasCount()) {
      <p id="product-count" tabindex="-1">Count</p>
    }
    <button type="button">Outside</button>
    <ul [appListFocus]="ids()">
      @for (id of ids(); track id) {
        <li [attr.data-product-id]="id">
          <button type="button">{{ id }}</button>
        </li>
      }
      <li><button type="button">Plain</button></li>
    </ul>
  `,
})
class Host {
  readonly ids = signal(['a', 'b', 'c']);
  readonly hasCount = signal(true);
}

describe('ListFocus', () => {
  const setup = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        (item) => item.textContent?.trim() === name,
      ) as HTMLButtonElement;
    const change = async (ids: string[]) => {
      fixture.componentInstance.ids.set(ids);
      await fixture.whenStable();
    };
    return { fixture, element, button, change };
  };

  afterEach(() => (document.activeElement as HTMLElement | null)?.blur());

  it('puts the focus back on a product that moved and lost it', async () => {
    const { button, change } = await setup();
    button('b').focus();
    await change(['b', 'a', 'c']);
    expect(document.activeElement).toBe(button('b'));
  });

  it('leaves the focus alone when the product stays where it was', async () => {
    const { button, change } = await setup();
    const focus = vi.spyOn(TestBed.inject(InputModality), 'focus');
    button('a').focus();
    await change(['a', 'b', 'c', 'd']);
    expect(document.activeElement).toBe(button('a'));
    expect(focus).not.toHaveBeenCalled();
  });

  it('keeps tracking the product across renders that do not touch the focus', async () => {
    const { button, change } = await setup();
    button('b').focus();
    await change(['a', 'b', 'c', 'd']);
    await change(['b', 'a', 'c', 'd']);
    expect(document.activeElement).toBe(button('b'));
  });

  it('moves the focus to the count when the product leaves the list', async () => {
    const { element, button, change } = await setup();
    button('b').focus();
    await change(['a', 'c']);
    expect(document.activeElement).toBe(element.querySelector('#product-count'));
  });

  it('moves the focus to the title when there is no count', async () => {
    const { fixture, element, button, change } = await setup();
    fixture.componentInstance.hasCount.set(false);
    await fixture.whenStable();
    button('b').focus();
    await change(['a', 'c']);
    expect(document.activeElement).toBe(element.querySelector('h1'));
  });

  it('does not take the focus from an element the user moved it to', async () => {
    const { button, change } = await setup();
    button('b').focus();
    button('Outside').focus();
    await Promise.resolve();
    await change(['b', 'a', 'c']);
    expect(document.activeElement).toBe(button('Outside'));
  });

  it('forgets the product once the focus leaves the list', async () => {
    const { element, button, change } = await setup();
    button('b').focus();
    (element.querySelector('#product-count') as HTMLElement).focus();
    (document.activeElement as HTMLElement).blur();
    await Promise.resolve();
    await change(['b', 'a', 'c']);
    expect(document.activeElement).toBe(document.body);
  });

  it('keeps the product when the focus only moves inside the list', async () => {
    const { button, change } = await setup();
    button('b').focus();
    button('Plain').focus();
    await Promise.resolve();
    button('c').focus();
    await change(['c', 'a', 'b']);
    expect(document.activeElement).toBe(button('c'));
  });

  it('tracks nothing for an element without a product', async () => {
    const { button, change } = await setup();
    const focus = vi.spyOn(TestBed.inject(InputModality), 'focus');
    button('Plain').focus();
    await change(['b', 'a', 'c']);
    expect(focus).not.toHaveBeenCalled();
  });
});
