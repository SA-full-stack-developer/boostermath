import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { stubShowModal } from '../../../testing/dialog';
import { FilterPanel } from './filter-panel';

const GROUPS = [
  {
    id: 'packs',
    label: 'Boosters',
    options: [
      { value: '1', label: 'One', isPressed: true },
      { value: '6', label: 'Six', isPressed: true },
      { value: '9', label: 'Nine', isPressed: false },
    ],
  },
];

describe('FilterPanel', () => {
  beforeEach(() => stubShowModal());

  const setup = async (count = 2) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(FilterPanel);
    const inputs = {
      name: 'filter',
      heading: 'Filters',
      label: 'Filters (2)',
      count,
      clearLabel: 'Remove',
      showLabel: 'Show',
      groups: GROUPS,
    };
    for (const [key, value] of Object.entries(inputs)) fixture.componentRef.setInput(key, value);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;
    const dialog = root.querySelector('dialog') as HTMLDialogElement;
    const button = (name: string) =>
      [...root.querySelectorAll('button')].find(
        (item) => (item.getAttribute('aria-label') ?? item.textContent.trim()) === name,
      ) as HTMLButtonElement;
    return { fixture, root, dialog, button };
  };

  it('opens from its button and closes from the drawer', async () => {
    const { dialog, button } = await setup();
    for (const name of ['Show', 'common.form.close']) {
      button('Filters (2)').click();
      expect(dialog.open).toBe(true);
      if (name === 'Show') button(name).click();
      else dialog.querySelector<HTMLButtonElement>('button[aria-label]')?.click();
      expect(dialog.open).toBe(false);
    }
  });

  it('closes on the veil but not on its content, nor on a drag from it', async () => {
    const { root, dialog, button } = await setup();
    const heading = root.querySelector('h2') as HTMLElement;
    const press = (target: Element) =>
      target.dispatchEvent(new MouseEvent('pointerdown', { bubbles: true }));
    button('Filters (2)').click();
    press(heading);
    heading.click();
    expect(dialog.open).toBe(true);
    press(heading);
    dialog.click();
    expect(dialog.open).toBe(true);
    press(dialog);
    dialog.click();
    expect(dialog.open).toBe(false);
  });

  it('shows the count only when there is one', async () => {
    const { button, fixture } = await setup();
    expect(button('Filters (2)').textContent.trim()).toBe('2');
    fixture.componentRef.setInput('count', 0);
    await fixture.whenStable();
    expect(button('Filters (2)').textContent.trim()).toBe('');
  });

  it('sums up what each section has chosen', async () => {
    const { root } = await setup();
    expect(root.querySelector('summary')?.textContent).toContain('One, Six');
    expect(root.querySelector('summary')?.textContent).not.toContain('Nine');
  });

  it('tells which option was pressed and when to clear', async () => {
    const { fixture, button } = await setup();
    const events: unknown[] = [];
    fixture.componentInstance.toggled.subscribe((event) => events.push(event));
    fixture.componentInstance.cleared.subscribe(() => events.push('cleared'));
    button('Nine').click();
    button('Remove').click();
    expect(events).toEqual([{ group: 'packs', value: '9' }, 'cleared']);
  });
});
