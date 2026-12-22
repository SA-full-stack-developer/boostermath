import { Component, input, signal } from '@angular/core';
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
      <app-tools-rates [isEditable]="isEditable()" />
    </app-form-modal>
  `,
})
class Host {
  readonly isEditable = input(true);
}

describe('ToolsRates', () => {
  const render = async (result: SaveResult, isEditable = true) => {
    stubShowModal();
    const editor = {
      draft: signal(TOOLS_FORM_SCHEMA),
      expansions: signal([]),
      expansionId: signal(''),
      limits: signal({ ideal: 5, max: 7 }),
      rates: signal({ CNY: 8, JPY: 160, KRW: 1500, TWD: 35, HKD: 9 }),
      ratesNote: signal(''),
      hasFailed: signal(false),
      canEditRates: signal(true),
      calculation: signal(null),
      conversion: signal(null),
      saveRate: vi.fn(() => result),
    };
    TestBed.configureTestingModule({
      providers: [provideTestTranslate(), { provide: ToolsEditor, useValue: editor }],
    });
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(Host);
    fixture.componentRef.setInput('isEditable', isEditable);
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

  it('starts folded', async () => {
    const { element } = await render('saved');
    expect(element.querySelector('details')?.open).toBe(false);
  });

  it('5a-10 shows the values as text and no field when it is read-only', async () => {
    const { element } = await render('saved', false);
    expect(element.querySelectorAll('input')).toHaveLength(0);
    expect(element.querySelector('details')?.textContent).toContain('1.500');
  });
});
