import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CatalogRepository } from '@core/data/catalog/catalog.repository';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { Finding } from '@core/data/finding/finding';
import { TranslateService } from '@ngx-translate/core';
import { catalogOf, expansionOf } from '@testing/catalog-fixture';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom, of } from 'rxjs';
import { FindingEditor } from '../finding-editor';
import { FindingEntry, FindingList } from './finding-list';

const EXPANSION = expansionOf('Box;9;50;;;ES;;;box');
const CATALOG = catalogOf([EXPANSION]);
const finding = (shop: string, url = ''): Finding => ({
  productId: 'base/box',
  shop,
  price: 10,
  url,
  isAvailable: true,
  language: 'ES',
  notes: '',
  history: [],
});
const FINDINGS: readonly FindingEntry[] = [
  { index: 0, finding: finding('Alfa') },
  { index: 1, finding: finding('Beta') },
];

describe('FindingList', () => {
  const render = async (entries: readonly FindingEntry[] = FINDINGS, startAdding = false) => {
    stubShowModal();
    const created: ComponentFixture<FindingList>[] = [];
    const editor = {
      add: vi.fn(() => {
        created[0].componentRef.setInput('findings', [
          ...entries,
          { index: 5, finding: finding('Gamma') },
        ]);
        return 'saved' as const;
      }),
      edit: vi.fn(() => 'saved' as const),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTestTranslate(),
        { provide: CatalogRepository, useValue: { load: () => of(CATALOG) } },
        { provide: FindingEditor, useValue: editor },
      ],
    });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const store = TestBed.inject(CatalogStore);
    await store.whenLoaded();
    const fixture = TestBed.createComponent(FindingList);
    created.push(fixture);
    fixture.componentRef.setInput('expansion', EXPANSION);
    fixture.componentRef.setInput('product', store.view(EXPANSION).products[0]);
    fixture.componentRef.setInput('settings', { ideal: 5, max: 7, rates: {} });
    fixture.componentRef.setInput('findings', entries);
    fixture.componentRef.setInput('startAdding', startAdding);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (label: string, within: ParentNode = element) =>
      Array.from(within.querySelectorAll('button')).find(
        (candidate) => candidate.textContent?.trim() === label,
      ) as HTMLButtonElement;
    const click = async (target: HTMLElement) => {
      target.click();
      await fixture.whenStable();
    };
    const forms = () => element.querySelectorAll('form');
    const edit = (shop: string) =>
      element.querySelector<HTMLButtonElement>(
        `button[id$=":finding-${shop === 'Alfa' ? 0 : 1}:edit"]`,
      ) as HTMLButtonElement;
    const nameOf = (control: HTMLElement) =>
      (control.getAttribute('aria-labelledby') ?? '')
        .split(' ')
        .map((id) => element.querySelector(`[id="${id}"]`)?.textContent?.trim())
        .join(' ');
    const submit = async () => {
      forms()[0].dispatchEvent(new Event('submit'));
      await fixture.whenStable();
    };
    return { fixture, element, editor, button, click, forms, edit, nameOf, submit };
  };

  it('AC14 edits one row at a time and drops the unsaved one', async () => {
    const { element, click, forms, edit } = await render();
    await click(edit('Alfa'));
    expect(forms()).toHaveLength(1);
    expect((forms()[0].querySelector('input') as HTMLInputElement).value).toBe('Alfa');
    await click(edit('Beta'));
    expect(forms()).toHaveLength(1);
    expect((forms()[0].querySelector('input') as HTMLInputElement).value).toBe('Beta');
    expect(element.textContent).toContain('Alfa');
  });

  it('AC14 leaves editing and returns the focus to the row that was saved', async () => {
    const { editor, click, forms, edit, submit } = await render();
    await click(edit('Beta'));
    await submit();
    expect(editor.edit).toHaveBeenCalledExactlyOnceWith(EXPANSION, FINDINGS[1], {
      productId: 'base/box',
      shop: 'Beta',
      price: 10,
      url: '',
      isAvailable: true,
      language: 'ES',
      notes: '',
    });
    expect(forms()).toHaveLength(0);
    expect(document.activeElement).toBe(edit('Beta'));
  });

  it('AC14 leaves editing and returns the focus to the row that was cancelled', async () => {
    const { button, click, forms, edit } = await render();
    await click(edit('Alfa'));
    await click(button('Cancelar'));
    expect(forms()).toHaveLength(0);
    expect(document.activeElement).toBe(edit('Alfa'));
  });

  it('AC14 puts the focus in the shop field when the form opens', async () => {
    const { click, forms, edit } = await render();
    await click(edit('Alfa'));
    expect(document.activeElement).toBe(forms()[0].querySelector('input'));
  });

  it('AC14 sends the focus to the Edit button of the finding that was added', async () => {
    const { element, editor, button, click, forms, submit } = await render();
    await click(button('Añadir hallazgo'));
    expect(forms()).toHaveLength(1);
    const fields = forms()[0].querySelectorAll('input');
    fields[0].value = 'Gamma';
    fields[0].dispatchEvent(new Event('input'));
    fields[1].value = '9';
    fields[1].dispatchEvent(new Event('input'));
    await submit();
    expect(editor.add).toHaveBeenCalledExactlyOnceWith(EXPANSION, {
      productId: 'base/box',
      shop: 'Gamma',
      price: 9,
      url: '',
      isAvailable: true,
      language: 'ES',
      notes: '',
    });
    expect(forms()).toHaveLength(0);
    expect(document.activeElement).toBe(element.querySelector('button[id$=":finding-5:edit"]'));
  });

  it('AC14 sends the focus back to Add when an addition is cancelled', async () => {
    const { button, click, forms } = await render();
    await click(button('Añadir hallazgo'));
    await click(button('Cancelar'));
    expect(forms()).toHaveLength(0);
    expect(document.activeElement).toBe(button('Añadir hallazgo'));
  });

  it('AC11 opens with the add form and closes the modal when that form is cancelled', async () => {
    const { fixture, button, click, forms } = await render([], true);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    expect(forms()).toHaveLength(1);
    await click(button('Cancelar'));
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC11 closes the modal once the first finding is saved', async () => {
    const { fixture, editor, forms, submit } = await render([], true);
    const closed = vi.fn();
    fixture.componentInstance.closed.subscribe(closed);
    const fields = forms()[0].querySelectorAll('input');
    fields[0].value = 'Gamma';
    fields[0].dispatchEvent(new Event('input'));
    fields[1].value = '9';
    fields[1].dispatchEvent(new Event('input'));
    await submit();
    expect(editor.add).toHaveBeenCalledOnce();
    expect(closed).toHaveBeenCalledOnce();
  });

  it('AC13 emits only delete and availability to the panel', async () => {
    const { fixture, button, click } = await render();
    const actions: unknown[] = [];
    fixture.componentInstance.findingAction.subscribe((action) => actions.push(action));
    await click(button('Borrar hallazgo'));
    await click(button('Marcar no disponible'));
    expect(actions).toEqual([
      { kind: 'delete', target: FINDINGS[0] },
      { kind: 'available', target: FINDINGS[0], isAvailable: false },
    ]);
  });

  it('AC14 edits the pressed finding when there are several', async () => {
    const third = { index: 2, finding: finding('Delta') };
    const { editor, element, click, forms, submit } = await render([...FINDINGS, third]);
    await click(element.querySelector('button[id$=":finding-2:edit"]') as HTMLElement);
    await submit();
    expect(editor.edit).toHaveBeenCalledExactlyOnceWith(
      EXPANSION,
      third,
      expect.objectContaining({ shop: 'Delta' }),
    );
    expect(forms()).toHaveLength(0);
  });

  it('AC14 keeps a single editor when Edit is pressed with Add open', async () => {
    const { button, click, forms, edit } = await render();
    await click(button('Añadir hallazgo'));
    await click(edit('Alfa'));
    expect(forms()).toHaveLength(1);
    expect((forms()[0].querySelector('input') as HTMLInputElement).value).toBe('Alfa');
  });

  it('AC13 names the row actions after the shop without the new-tab hint', async () => {
    const { element, edit, nameOf } = await render([
      { index: 0, finding: finding('Alfa', 'https://alfa.example/box') },
    ]);
    expect(element.querySelector('a[href="https://alfa.example/box"]')).not.toBeNull();
    const name = nameOf(edit('Alfa'));
    expect(name).toContain('Alfa');
    expect(name).not.toContain('pestaña nueva');
  });

  it('AC13 shows the shop as plain text when the url is not http(s)', async () => {
    const { element, edit, nameOf } = await render([
      { index: 0, finding: finding('Alfa', 'javascript:alert(1)') },
    ]);
    expect(element.querySelector('a')).toBeNull();
    expect(element.textContent).toContain('Alfa');
    expect(nameOf(edit('Alfa'))).toContain('Alfa');
  });

  const third = { index: 2, finding: finding('Delta') };
  const reindexed = (...entries: readonly FindingEntry[]) =>
    entries.map(({ finding: saved }, index) => ({ index, finding: structuredClone(saved) }));

  it('AC14 keeps editing the same finding when an earlier one is deleted', async () => {
    const entries = [...FINDINGS, third];
    const { fixture, element, editor, click, forms, submit } = await render(entries);
    await click(element.querySelector('button[id$=":finding-1:edit"]') as HTMLElement);
    const shop = forms()[0].querySelector('input') as HTMLInputElement;
    shop.value = 'Beta nueva';
    shop.dispatchEvent(new Event('input'));
    fixture.componentRef.setInput('findings', reindexed(FINDINGS[1], third));
    await fixture.whenStable();
    expect(forms()).toHaveLength(1);
    expect((forms()[0].querySelector('input') as HTMLInputElement).value).toBe('Beta nueva');
    await submit();
    expect(editor.edit).toHaveBeenCalledExactlyOnceWith(
      EXPANSION,
      { index: 0, finding: FINDINGS[1].finding },
      expect.objectContaining({ shop: 'Beta nueva' }),
    );
  });

  it('AC14 closes the edition when the edited finding is deleted', async () => {
    const { fixture, element, click, forms } = await render([...FINDINGS, third]);
    await click(element.querySelector('button[id$=":finding-1:edit"]') as HTMLElement);
    fixture.componentRef.setInput('findings', reindexed(FINDINGS[0], third));
    await fixture.whenStable();
    expect(forms()).toHaveLength(0);
  });

  it('AC14 edits one of two identical findings alone', async () => {
    const twin = { index: 1, finding: finding('Alfa') };
    const { element, click, forms } = await render([FINDINGS[0], twin]);
    await click(element.querySelector('button[id$=":finding-1:edit"]') as HTMLElement);
    expect(forms()).toHaveLength(1);
  });

  it('AC14 sends the focus to an added finding that sorts first', async () => {
    const { fixture, element, editor, button, click, forms, submit } = await render();
    editor.add.mockImplementation(() => {
      fixture.componentRef.setInput('findings', [
        { index: 2, finding: finding('Gamma') },
        ...FINDINGS,
      ]);
      return 'saved' as const;
    });
    await click(button('Añadir hallazgo'));
    const fields = forms()[0].querySelectorAll('input');
    fields[0].value = 'Gamma';
    fields[0].dispatchEvent(new Event('input'));
    fields[1].value = '1';
    fields[1].dispatchEvent(new Event('input'));
    await submit();
    expect(document.activeElement).toBe(element.querySelector('button[id$=":finding-2:edit"]'));
  });
});
