import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SaveResult } from '../save-notice/save-notice';
import { FormActions } from './form-actions';

@Component({
  imports: [FormActions],
  template: `
    <form (submit)="submitted.set(submitted() + 1); $event.preventDefault()">
      <app-form-actions [result]="result()" (cancelled)="cancelled.set(cancelled() + 1)" />
    </form>
  `,
})
class Host {
  readonly result = signal<SaveResult | null>(null);
  readonly cancelled = signal(0);
  readonly submitted = signal(0);
}

describe('FormActions', () => {
  const render = async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      Array.from(element.querySelectorAll('button')).find(
        (candidate) => candidate.textContent?.trim() === name,
      ) as HTMLButtonElement;
    return { fixture, element, button };
  };

  it('AC10 cancels without submitting the form', async () => {
    const { fixture, button } = await render();
    button('common.form.cancel').click();
    expect(fixture.componentInstance.cancelled()).toBe(1);
    expect(fixture.componentInstance.submitted()).toBe(0);
  });

  it('AC10 submits the form it sits in', async () => {
    const { fixture, button } = await render();
    button('common.form.save').click();
    expect(fixture.componentInstance.submitted()).toBe(1);
    expect(fixture.componentInstance.cancelled()).toBe(0);
  });

  it('AC10 announces the result of the save', async () => {
    const { fixture, element } = await render();
    fixture.componentInstance.result.set('failed');
    await fixture.whenStable();
    expect(element.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'common.form.saveFailed',
    );
  });
});
