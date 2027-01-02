import { TestBed } from '@angular/core/testing';
import { provideTestTranslate } from '@testing/translate';
import { EmptyState } from './empty-state';

describe('EmptyState', () => {
  it('4a-9 numbers the steps in order', async () => {
    TestBed.configureTestingModule({ providers: [provideTestTranslate()] });
    const fixture = TestBed.createComponent(EmptyState);
    fixture.componentRef.setInput('message', 'Nada');
    fixture.componentRef.setInput('steps', ['Uno', 'Dos', 'Tres']);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const rows = [...element.querySelectorAll('li')].map((row) =>
      [...row.querySelectorAll('span')].map((span) => span.textContent?.trim()),
    );
    expect(rows).toEqual([
      ['1', 'Uno'],
      ['2', 'Dos'],
      ['3', 'Tres'],
    ]);
  });
});
