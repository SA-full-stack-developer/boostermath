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

  it('stays open when a file picker inside it is cancelled', async () => {
    const { fixture, dialog } = await render();
    const cancel = new Event('cancel', { bubbles: true, cancelable: true });
    dialog()?.querySelector('input')?.dispatchEvent(cancel);
    await fixture.whenStable();
    expect(dialog()).not.toBeNull();
    expect(cancel.defaultPrevented).toBe(false);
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

  it('AC17 closes only when the press and the click both land outside the box', async () => {
    const { fixture, dialog } = await render();
    const box = dialog() as HTMLDialogElement;
    box.getBoundingClientRect = () => new DOMRect(100, 100, 200, 200);
    const pointer = (type: string, clientX: number, clientY: number, target: Element = box) =>
      target.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX, clientY }));
    const content = box.querySelector('input') as HTMLInputElement;
    pointer('pointerdown', 150, 150);
    pointer('click', 10, 10);
    pointer('pointerdown', 10, 10);
    pointer('click', 150, 150);
    pointer('pointerdown', 10, 10, content);
    pointer('click', 10, 10, content);
    await fixture.whenStable();
    expect(dialog()).not.toBeNull();
    for (const [x, y] of [
      [99, 150],
      [301, 150],
      [150, 99],
      [150, 301],
    ]) {
      if (!dialog()) break;
      pointer('pointerdown', x, y);
      pointer('click', x, y);
    }
    await fixture.whenStable();
    expect(dialog()).toBeNull();
  });

  describe('with a visual viewport', () => {
    class FakeViewport extends EventTarget {
      height = 740;
      offsetTop = 0;
      scale = 1;
    }

    let viewport: FakeViewport;
    let add: ReturnType<typeof vi.spyOn>;
    let remove: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
      viewport = new FakeViewport();
      add = vi.spyOn(viewport, 'addEventListener');
      remove = vi.spyOn(viewport, 'removeEventListener');
      Object.defineProperty(window, 'visualViewport', { configurable: true, value: viewport });
      Object.defineProperty(document.documentElement, 'clientHeight', {
        configurable: true,
        value: 740,
      });
    });

    afterEach(() => {
      Reflect.deleteProperty(window, 'visualViewport');
      Reflect.deleteProperty(document.documentElement, 'clientHeight');
      document.body.replaceChildren();
    });

    const open = async () => {
      const fixture = TestBed.createComponent(Host);
      document.body.appendChild(fixture.nativeElement);
      await fixture.whenStable();
      const element: HTMLElement = fixture.nativeElement;
      element.querySelector('button')?.click();
      await fixture.whenStable();
      return { fixture, dialog: element.querySelector('dialog') as HTMLDialogElement };
    };

    it('AC1 listens to the visual viewport resizing and scrolling', async () => {
      await open();
      expect(add).toHaveBeenCalledWith('resize', expect.any(Function));
      expect(add).toHaveBeenCalledWith('scroll', expect.any(Function));
    });

    it('AC1 keeps the dialog inside the visible area as the viewport changes', async () => {
      const { fixture, dialog } = await open();
      expect(dialog.style.getPropertyValue('--visible-bottom')).toBe('0px');
      viewport.height = 400;
      viewport.dispatchEvent(new Event('resize'));
      await fixture.whenStable();
      expect(dialog.style.getPropertyValue('--visible-bottom')).toBe('340px');
      viewport.offsetTop = 100;
      viewport.dispatchEvent(new Event('scroll'));
      await fixture.whenStable();
      expect(dialog.style.getPropertyValue('--visible-top')).toBe('100px');
      expect(dialog.style.getPropertyValue('--visible-bottom')).toBe('240px');
    });

    it('AC1 brings the focused control into view when the viewport shrinks', async () => {
      const { fixture, dialog } = await open();
      const input = dialog.querySelector('input') as HTMLInputElement;
      input.focus();
      const scroll = vi.fn();
      input.scrollIntoView = scroll;
      viewport.height = 400;
      viewport.dispatchEvent(new Event('resize'));
      await fixture.whenStable();
      expect(scroll).toHaveBeenCalledWith({ block: 'nearest' });
    });

    it('AC1 stops listening when the dialog is destroyed', async () => {
      const { fixture } = await open();
      fixture.componentInstance.isOpen.set(false);
      await fixture.whenStable();
      expect(remove).toHaveBeenCalledWith('resize', expect.any(Function));
      expect(remove).toHaveBeenCalledWith('scroll', expect.any(Function));
      expect(remove.mock.calls[0][1]).toBe(add.mock.calls[0][1]);
    });
  });
});
