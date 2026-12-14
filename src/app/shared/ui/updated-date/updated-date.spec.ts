import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { UpdatedDate } from './updated-date';

const render = async (date: string | undefined) => {
  TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  const fixture = TestBed.createComponent(UpdatedDate);
  fixture.componentRef.setInput('date', date);
  await fixture.whenStable();
  return fixture.nativeElement as HTMLElement;
};

describe('UpdatedDate', () => {
  it('shows the day and keeps it readable by machines', async () => {
    const time = (await render('2026-12-14')).querySelector('time[data-updated]');

    expect(time?.getAttribute('datetime')).toBe('2026-12-14');
    expect(time?.textContent).toContain('2026');
  });

  it.each([undefined, '', '2026-02-30', 'ayer'])('shows nothing for %s', async (date) => {
    expect((await render(date)).textContent?.trim()).toBe('');
  });
});
