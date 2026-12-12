import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTranslateService } from '@ngx-translate/core';
import { SaveNotice, SaveResult, SaveSuccess } from './save-notice';

@Component({
  imports: [SaveNotice],
  template: '<app-save-notice [result]="result()" [notice]="notice()" />',
})
class Host {
  readonly result = signal<SaveResult | null>(null);
  readonly notice = signal<SaveSuccess | null>(null);
}

describe('SaveNotice', () => {
  const setup = async (result: SaveResult | null, notice: SaveSuccess | null = null) => {
    TestBed.configureTestingModule({ providers: [provideTranslateService(), provideRouter([])] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.result.set(result);
    fixture.componentInstance.notice.set(notice);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    const [error, success] = element.querySelectorAll('[role="status"]');
    return { fixture, error, success };
  };
  const render = async (result: SaveResult | null) =>
    (await setup(result)).error.textContent?.trim();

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

  it('AC9 announces the success with a link to the destination', async () => {
    const link = ['/juegos', 'pokemon', 'jungle'];
    const notice = { message: 'x.copied', params: {}, link, linkLabel: 'x.go' };
    const { fixture, error, success } = await setup('saved', notice);
    expect(error.textContent?.trim()).toBe('');
    expect(success.textContent).toContain('x.copied');
    expect(success.querySelector('a')?.getAttribute('href')).toBe('/juegos/pokemon/jungle');
    expect(success.querySelector('a')?.textContent?.trim()).toBe('x.go');
    fixture.componentInstance.notice.set(null);
    await fixture.whenStable();
    expect(success.textContent?.trim()).toBe('');
    expect(success.isConnected).toBe(true);
  });
});
