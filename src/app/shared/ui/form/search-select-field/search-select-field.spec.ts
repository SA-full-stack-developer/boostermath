import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SearchSelectField } from './search-select-field';

@Component({
  imports: [SearchSelectField],
  template: `<app-search-select-field
      label="Expansión"
      name="expansion"
      [options]="['a', 'b', 'c']"
      [labels]="labels"
      [(value)]="value"
    />
    <button type="button" data-testid="outside">fuera</button>`,
})
class Host {
  readonly labels = { a: 'Megaevolución', b: 'Fuegos' };
  readonly value = signal('b');
}

describe('SearchSelectField', () => {
  const render = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    document.body.append(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const trigger = element.querySelector('[aria-haspopup]') as HTMLButtonElement;
    const search = () => element.querySelector('input') as HTMLInputElement;
    const options = () => [...element.querySelectorAll<HTMLButtonElement>('[role="option"]')];
    const settle = async () => {
      await new Promise((resolve) => setTimeout(resolve));
      await fixture.whenStable();
    };
    const open = async () => {
      trigger.click();
      await settle();
    };
    const write = async (text: string) => {
      search().value = text;
      search().dispatchEvent(new Event('input'));
      await settle();
    };
    const press = async (key: string) => {
      search().dispatchEvent(new KeyboardEvent('keydown', { key, cancelable: true }));
      await settle();
    };
    const texts = () => options().map(({ textContent }) => textContent?.trim());
    const value = () => fixture.componentInstance.value();
    return { element, trigger, search, options, texts, value, open, write, press, settle };
  };

  afterEach(() => document.body.replaceChildren());

  it('opens on the search box with every option and closes again', async () => {
    const { trigger, search, texts, open } = await render();
    expect(trigger.textContent).toContain('Fuegos');
    await open();
    expect(document.activeElement).toBe(search());
    expect(texts()).toEqual(['Megaevolución', 'Fuegos', 'c']);
    await open();
    expect(search()).toBeNull();
  });

  it('filters without accents and picks with a click', async () => {
    const { texts, options, value, open, write, search, settle } = await render();
    await open();
    await write('evolucion');
    expect(texts()).toEqual(['Megaevolución']);
    options()[0].click();
    await settle();
    expect(value()).toBe('a');
    await open();
    expect(search().value).toBe('');
  });

  it('moves with the arrows within the list and picks with Enter', async () => {
    const { trigger, value, open, press } = await render();
    await open();
    await press('ArrowDown');
    await press('ArrowDown');
    await press('ArrowUp');
    await press('ArrowDown');
    await press('x');
    await press('Enter');
    expect(value()).toBe('c');
    expect(document.activeElement).toBe(trigger);
  });

  it('says when nothing matches and leaves the value on Escape', async () => {
    const { element, search, value, open, write, press } = await render();
    await open();
    await write('zzz');
    expect(element.querySelector('[role="status"]')).not.toBeNull();
    expect(search().getAttribute('aria-activedescendant')).toBeNull();
    await press('Enter');
    await press('Escape');
    expect(search()).toBeNull();
    expect(value()).toBe('b');
  });

  it('closes when the focus leaves the field', async () => {
    const { element, search, open, settle } = await render();
    await open();
    (element.querySelector('[data-testid="outside"]') as HTMLButtonElement).focus();
    await settle();
    expect(search()).toBeNull();
  });
});
