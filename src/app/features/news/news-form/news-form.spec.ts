import { TestBed } from '@angular/core/testing';
import { Announcer } from '@shared/services/announcer/announcer';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { NewsEditor } from '../news-editor';
import { NewsForm } from './news-form';

describe('NewsForm', () => {
  it.each([
    ['saved', [['saved']], 1],
    ['failed', [], 0],
  ])(
    'AC6 AC7 announces and closes only after a successful addition (%s)',
    async (result, calls, closes) => {
      stubShowModal();
      const editor = { add: () => result, takenUrls: () => [] };
      TestBed.configureTestingModule({
        providers: [provideTestTranslate(), { provide: NewsEditor, useValue: editor }],
      });
      const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
      const fixture = TestBed.createComponent(NewsForm);
      const closed = vi.fn();
      fixture.componentInstance.closed.subscribe(closed);
      await fixture.whenStable();
      const element: HTMLElement = fixture.nativeElement;
      const values = ['https://news.test/', 'Noticias'];
      element.querySelectorAll('input').forEach((input, index) => {
        if (index >= values.length) return;
        input.value = values[index];
        input.dispatchEvent(new Event('input'));
      });
      element.querySelector('form')?.dispatchEvent(new Event('submit', { cancelable: true }));
      await fixture.whenStable();
      expect(announce.mock.calls).toEqual(calls);
      expect(closed).toHaveBeenCalledTimes(closes);
    },
  );
});
