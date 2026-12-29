import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Announcer } from '@shared/services/announcer/announcer';
import { FormModal } from '@shared/ui/dialog/form-modal/form-modal';
import { SaveResult } from '@shared/ui/form/save-notice/save-notice';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { ToolsEditor } from '../tools-editor';
import { TOOLS_FORM_SCHEMA } from '../tools.types';
import { ToolsRates } from './tools-rates';

@Component({
  imports: [FormModal, ToolsRates],
  template: `
    <app-form-modal heading="Herramientas">
      <app-tools-rates />
    </app-form-modal>
  `,
})
class Host {}

describe('ToolsRates', () => {
  const render = async (result: SaveResult, state = { hasFailed: false, canEditRates: true }) => {
    stubShowModal();
    const editor = {
      draft: signal(TOOLS_FORM_SCHEMA),
      expansions: signal([]),
      expansionId: signal(''),
      limits: signal({ ideal: 5, max: 7 }),
      rates: signal({ CNY: 8, JPY: 160, KRW: 1500, TWD: 35, HKD: 9 }),
      ratesNote: signal(''),
      hasFailed: signal(state.hasFailed),
      canEditRates: signal(state.canEditRates),
      calculation: signal(null),
      conversion: signal(null),
      saveRate: vi.fn(() => result),
    };
    TestBed.configureTestingModule({
      providers: [provideTestTranslate(), { provide: ToolsEditor, useValue: editor }],
    });
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const write = async (value: string) => {
      const label = [...element.querySelectorAll('label')].find(
        (item) => item.textContent?.trim() === 'CNY',
      );
      const input = label?.querySelector('input') as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new Event('input'));
      input.dispatchEvent(new Event('change'));
      input.dispatchEvent(new Event('blur'));
      await fixture.whenStable();
    };
    const regions = () =>
      [...element.querySelectorAll('dialog [role="status"]')].map((region) =>
        region.textContent?.trim(),
      );
    return { announce, write, regions, element };
  };

  it('AC6 announces a saved rate inside the dialog', async () => {
    const { announce, write, regions } = await render('saved');
    await write('9');
    expect(announce).toHaveBeenCalledExactlyOnceWith('saved');
    await vi.waitFor(() => expect(regions()).toContain('Guardado'));
  });

  it('AC6 stays silent when the rate does not change', async () => {
    const { announce, write } = await render('saved');
    await write('8');
    expect(announce).not.toHaveBeenCalled();
  });

  it('AC7 stays silent when the rate is not saved', async () => {
    const { announce, write } = await render('failed');
    await write('9');
    expect(announce).not.toHaveBeenCalled();
  });

  it('shows the rates without folding them', async () => {
    const { element } = await render('saved');
    expect(element.querySelector('details')).toBeNull();
    expect(element.querySelectorAll('.tools-rates input').length).toBeGreaterThan(0);
  });

  it('5a-10 shows the error when a rate is not valid', async () => {
    const { element, write } = await render('saved');
    await write('abc');
    expect(element.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('[id="tools-rate-CNY"]')?.textContent?.trim()).toBeTruthy();
  });

  it('5a-10 tells that the rates are read-only when the data could not be saved', async () => {
    const { element } = await render('saved', { hasFailed: true, canEditRates: true });
    expect(element.querySelector('.tools-rates .notice')?.textContent?.trim()).toBeTruthy();
  });

  it('5a-10 does not let the fields change when the rates cannot be edited', async () => {
    const { element } = await render('saved', { hasFailed: false, canEditRates: false });
    const inputs = [...element.querySelectorAll('.tools-rates input')] as HTMLInputElement[];
    expect(inputs.length).toBeGreaterThan(0);
    expect(inputs.every((input) => input.readOnly)).toBe(true);
  });
});
