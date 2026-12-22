import { TestBed } from '@angular/core/testing';
import { Announcer } from '@shared/services/announcer/announcer';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { CalendarEditor } from '../calendar-editor';
import { CalendarForm } from './calendar-form';

describe('CalendarForm', () => {
  it.each([
    ['saved', [['saved']]],
    ['failed', []],
  ])('AC6 AC7 announces only a successful addition (%s)', async (result, calls) => {
    stubShowModal();
    const editor = { add: () => result };
    TestBed.configureTestingModule({
      providers: [provideTestTranslate(), { provide: CalendarEditor, useValue: editor }],
    });
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(CalendarForm);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const values = ['2026-01-01', 'Salida'];
    element.querySelectorAll('input').forEach((input, index) => {
      if (index >= values.length) return;
      input.value = values[index];
      input.dispatchEvent(new Event('input'));
    });
    element.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
    await fixture.whenStable();
    expect(announce.mock.calls).toEqual(calls);
  });
});
