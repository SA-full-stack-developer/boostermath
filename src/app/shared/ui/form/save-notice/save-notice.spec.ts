import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { SaveNotice, SaveResult } from './save-notice';

@Component({
  imports: [SaveNotice],
  template: '<app-save-notice [result]="result()" />',
})
class Host {
  readonly result = signal<SaveResult | null>(null);
}

describe('SaveNotice', () => {
  const render = async (result: SaveResult | null) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.result.set(result);
    await fixture.whenStable();
    const status = (fixture.nativeElement as HTMLElement).querySelector('[role="status"]');
    return status?.textContent?.trim();
  };

  it('AC10 announces that it could not save', async () => {
    expect(await render('failed')).toBe('common.form.saveFailed');
  });

  it('AC7 announces that the action is no longer possible', async () => {
    expect(await render('blocked')).toBe('common.form.blocked');
  });

  it('keeps an empty live region after saving', async () => {
    expect(await render('saved')).toBe('');
  });

  it('keeps an empty live region before saving', async () => {
    expect(await render(null)).toBe('');
  });
});
