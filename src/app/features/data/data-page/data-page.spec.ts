import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { BackupService } from '@core/data/backup/backup.service';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { of } from 'rxjs';
import { catalogOf } from '@testing/catalog-fixture';
import { DataPage } from './data-page';

describe('DataPage', () => {
  const exportAll = vi.fn<BackupService['exportAll']>();

  const preview = vi.fn<BackupService['preview']>();
  const previewOf = (overwritten: string[]) => ({
    summary: {
      added: [],
      merged: ['Base'],
      overwritten,
      replacedExpansions: [],
      replacedLists: [],
      addedFindings: 0,
      hasCalendar: false,
      hasNews: false,
      currencies: [],
      discarded: { findings: 0, marks: 0 },
    },
    token: {} as never,
  });

  const render = async (hasLegacy = false, canWrite = true) => {
    stubShowModal();
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(catalogOf()) } },
        {
          provide: BackupService,
          useValue: {
            exportAll,
            preview,
            canWrite: signal(canWrite),
            hasLegacy: signal(hasLegacy),
          },
        },
      ],
    });
    const fixture = TestBed.createComponent(DataPage);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find((item) => item.textContent?.trim() === name);
    const press = async (name: string) => {
      button(name)?.click();
      await fixture.whenStable();
    };
    const announced = () => element.querySelector('[role="status"] p');
    const choose = async () => {
      const picker = element.querySelector('input') as HTMLInputElement;
      Object.defineProperty(picker, 'files', { value: [new File([], 'copia.json')] });
      picker.dispatchEvent(new Event('change'));
      await fixture.whenStable();
    };
    return { element, button, press, announced, choose };
  };

  beforeEach(() => {
    exportAll.mockReset();
    preview.mockReset();
  });

  it.each([
    [[], 'Se van a combinar los datos del archivo con los tuyos. Esta acción'],
    [['Base', 'Tin'], 'Los ajustes y ediciones de Base, Tin se reemplazarán.'],
  ])('says what confirming an import does (%o replaced)', async (overwritten, message) => {
    preview.mockResolvedValue(previewOf(overwritten));
    const { element, choose } = await render();
    await choose();
    const text = element.querySelector('dialog')?.textContent;
    expect(text).toContain(message);
    expect(text?.includes('se reemplazarán')).toBe(!!overwritten.length);
  });

  it.each([true, false])('AC11 offers the old data only when there is some (%s)', async (has) => {
    const { button } = await render(has);
    expect(!!button('Descargar datos antiguos')).toBe(has);
  });

  it.each([
    ['Archivo descargado.', { missing: [] }],
    ['No se ha podido crear el archivo. No se ha cambiado nada.', 'failed' as const],
  ])('AC12 announces again a repeated result: %s', async (message, done) => {
    exportAll.mockReturnValue(done);
    const { press, announced } = await render();
    await press('Exportar todo');
    const first = announced();
    expect(first?.textContent?.trim()).toBe(message);
    await press('Exportar todo');
    expect(announced()?.textContent?.trim()).toBe(message);
    expect(announced()).not.toBe(first);
  });

  it.each([true, false])('AC7 announces the missing catalog (complete: %s)', async (isComplete) => {
    const { element } = await render(false, isComplete);
    const region = element.querySelector('[aria-live="polite"]');
    expect(region).not.toBeNull();
    expect(region?.textContent?.includes('catálogo')).toBe(!isComplete);
  });

  it('warns that the rates in use may be old before downloading', async () => {
    exportAll.mockReturnValue({ missing: ['boostermath.v2.rates-in-use'] });
    const { element, press } = await render();
    await press('Exportar todo');
    const dialog = element.querySelector('dialog');
    expect(dialog?.textContent).toContain('tipos de cambio antiguos');
    expect(dialog?.textContent).not.toContain('No se puede leer');
  });
});
