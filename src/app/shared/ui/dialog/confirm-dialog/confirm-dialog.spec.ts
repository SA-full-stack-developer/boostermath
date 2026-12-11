import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { ConfirmDialog } from './confirm-dialog';
import { stubShowModal } from '@testing/dialog';

describe('ConfirmDialog', () => {
  const render = async () => {
    stubShowModal();
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(ConfirmDialog);
    fixture.componentRef.setInput('heading', 'Borrar juego');
    fixture.componentRef.setInput('message', 'Se borrará «Lorcana».');
    fixture.componentRef.setInput('confirmLabel', 'Borrar');
    const events: string[] = [];
    fixture.componentInstance.confirmed.subscribe(() => events.push('confirmed'));
    fixture.componentInstance.closed.subscribe(() => events.push('closed'));
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        (item) => item.textContent?.trim() === name,
      ) as HTMLButtonElement;
    return { element, events, button };
  };

  it('AC6 names what is lost and does nothing when cancelled', async () => {
    const { element, events, button } = await render();
    expect(element.textContent).toContain('Se borrará «Lorcana».');
    button('common.form.cancel').click();
    expect(events).toEqual(['closed']);
  });

  it('AC13 closes with Escape', async () => {
    const { element, events } = await render();
    element.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    expect(events).toEqual(['closed']);
  });

  it('AC6 confirms only with its own button', async () => {
    const { events, button } = await render();
    button('Borrar').click();
    expect(events).toEqual(['confirmed']);
  });
});
