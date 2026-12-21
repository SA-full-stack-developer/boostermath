import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Announcer } from '../../../services/announcer/announcer';
import { FormModal } from './form-modal';
import { InputModality } from '../../../services/input-modality/input-modality';
import { stubShowModal } from '@testing/dialog';

@Component({
  imports: [FormModal],
  template: `
    @if (hasOpener()) {
      <button type="button" (click)="isOpen.set(true)">Abrir</button>
    }
    @if (isOpen()) {
      <app-form-modal heading="Editar juego" (closed)="isOpen.set(false)">
        <input aria-label="Nombre" />
      </app-form-modal>
    }
    @if (hasLateOpener()) {
      <button type="button" (click)="isOpen.set(true)">Restaurar</button>
    }
  `,
})
class Host {
  readonly isOpen = signal(false);
  readonly hasOpener = signal(true);
  readonly hasLateOpener = signal(true);
}

@Component({
  imports: [FormModal],
  template: `
    <button type="button" (click)="isOpen.set(true)">Abrir</button>
    @if (isOpen()) {
      <app-form-modal heading="Editar hallazgo" (closed)="isOpen.set(false)">
        @if (hasControls()) {
          <input aria-label="Tienda" />
          @if (hasDelete()) {
            <button type="button" (click)="isConfirming.set(true); hasDelete.set(false)">
              Borrar
            </button>
          }
        }
      </app-form-modal>
    }
    @if (isConfirming()) {
      <app-form-modal heading="Confirmar" (closed)="isConfirming.set(false)">
        <button type="button">Cancelar</button>
      </app-form-modal>
    }
  `,
})
class Stack {
  readonly isOpen = signal(false);
  readonly isConfirming = signal(false);
  readonly hasControls = signal(true);
  readonly hasDelete = signal(true);
}

describe('FormModal', () => {
  beforeEach(() => {
    stubShowModal();
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
  });

  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const opener = element.querySelector('button') as HTMLButtonElement;
    opener.focus();
    opener.click();
    await fixture.whenStable();
    return { fixture, element, opener, dialog: () => element.querySelector('dialog') };
  };

  it('AC13 opens as a modal named by its heading', async () => {
    const { dialog } = await render();
    expect(HTMLDialogElement.prototype.showModal).toHaveBeenCalledOnce();
    expect(dialog()?.getAttribute('aria-label')).toBe('Editar juego');
    expect(dialog()?.querySelector('h2')?.textContent?.trim()).toBe('Editar juego');
    expect(dialog()?.querySelector('input')).not.toBeNull();
  });

  const announced = (dialog: HTMLDialogElement | null) =>
    dialog?.querySelector('[role="status"]')?.textContent?.trim();

  it('AC6 reads inside the dialog a confirmation that is still pending when it opens', async () => {
    TestBed.inject(Announcer).announce('saved');
    const { dialog } = await render();
    await vi.waitFor(() => expect(announced(dialog())).toBe('Guardado'));
  });

  it('AC6 does not open showing an earlier confirmation', async () => {
    const announcer = TestBed.inject(Announcer);
    announcer.announce('deleted');
    await vi.waitFor(() => expect(announcer.message()).toBe('Borrado'));
    const { dialog } = await render();
    expect(announced(dialog())).toBe('');
  });

  it('AC13 closes with Escape and gives the focus back to what opened it', async () => {
    const { fixture, dialog, opener } = await render();
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('AC3 gives the focus back to the clicked button when the click did not focus it', async () => {
    TestBed.inject(InputModality);
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const opener = element.querySelector('button') as HTMLButtonElement;
    opener.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    opener.click();
    await fixture.whenStable();
    element.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(opener);
    document.dispatchEvent(new KeyboardEvent('keydown'));
    fixture.nativeElement.remove();
  });

  it('AC3 gives the focus back to the last clicked button when no pointer pressed it', async () => {
    TestBed.inject(InputModality);
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const [other, opener] = element.querySelectorAll('button');
    other.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    opener.click();
    await fixture.whenStable();
    element.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(opener);
    document.dispatchEvent(new KeyboardEvent('keydown'));
    fixture.nativeElement.remove();
  });

  it('AC5 gives the focus to the focused element when the pressed button is no longer visible', async () => {
    TestBed.inject(InputModality);
    const fixture = TestBed.createComponent(Host);
    document.body.appendChild(fixture.nativeElement);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const [pressed, focused] = element.querySelectorAll('button');
    pressed.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    focused.focus();
    fixture.componentInstance.isOpen.set(true);
    await fixture.whenStable();
    pressed.dataset['isInvisible'] = '';
    element.querySelector('dialog')?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(focused);
    document.dispatchEvent(new KeyboardEvent('keydown'));
    fixture.nativeElement.remove();
  });

  it('AC13 gives the focus to the page title when what opened it is gone', async () => {
    const title = document.createElement('h1');
    title.textContent = 'Pokémon';
    document.body.appendChild(title);
    const { fixture, dialog, opener } = await render();
    opener.remove();
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(document.activeElement).toBe(title);
    title.remove();
  });

  it('AC2 gives the focus to the page title when what opened it goes away as it closes', async () => {
    const title = document.createElement('h1');
    title.textContent = 'Pokémon';
    document.body.appendChild(title);
    const { fixture, element, dialog } = await render();
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    const restore = element.querySelectorAll('button')[1];
    restore.focus();
    restore.click();
    await fixture.whenStable();
    fixture.componentInstance.isOpen.set(false);
    fixture.componentInstance.hasLateOpener.set(false);
    await fixture.whenStable();
    expect(document.activeElement).toBe(title);
    title.remove();
  });

  describe('with a close button', () => {
    const open = async (change: (stack: Stack) => void = () => undefined) => {
      const fixture = TestBed.createComponent(Stack);
      change(fixture.componentInstance);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      const element: HTMLElement = fixture.nativeElement;
      element.querySelector('button')?.click();
      await fixture.whenStable();
      return { fixture, element };
    };

    afterEach(() => document.body.replaceChildren());

    it('AC17 closes from the X like Escape', async () => {
      const { fixture, element } = await open();
      const close = element.querySelector<HTMLButtonElement>('dialog button[aria-label]');
      expect(close?.getAttribute('aria-label')).toBeTruthy();
      close?.click();
      await fixture.whenStable();
      expect(element.querySelector('dialog')).toBeNull();
    });

    it('AC17 opens with the focus on the first control of the content, not on the X', async () => {
      const { element } = await open();
      expect(document.activeElement).toBe(element.querySelector('input'));
    });

    it('AC17 opens with the focus on the X when the content has no control', async () => {
      const { element } = await open((stack) => stack.hasControls.set(false));
      expect(document.activeElement).toBe(element.querySelector('dialog button[aria-label]'));
    });

    it('AC17 gives the focus to the first control of the dialog below when what opened it is gone', async () => {
      const title = document.createElement('h1');
      document.body.appendChild(title);
      const { fixture, element } = await open();
      const remove = element.querySelectorAll('dialog')[0].querySelectorAll('button')[1];
      remove.focus();
      remove.click();
      await fixture.whenStable();
      const [, confirm] = element.querySelectorAll('dialog');
      confirm.querySelector<HTMLButtonElement>('button[aria-label]')?.click();
      await fixture.whenStable();
      expect(document.activeElement).toBe(element.querySelector('dialog input'));
      expect(document.activeElement).not.toBe(title);
    });
  });
});
