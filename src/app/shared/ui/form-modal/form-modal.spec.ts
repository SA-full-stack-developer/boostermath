import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormModal } from './form-modal';

@Component({
  imports: [FormModal],
  template: `
    <button type="button" (click)="isOpen.set(true)">Abrir</button>
    @if (isOpen()) {
      <app-form-modal heading="Editar juego" (closed)="isOpen.set(false)">
        <input aria-label="Nombre" />
      </app-form-modal>
    }
  `,
})
class Host {
  readonly isOpen = signal(false);
}

describe('FormModal', () => {
  beforeEach(() => {
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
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

  it('AC13 closes with Escape and gives the focus back to what opened it', async () => {
    const { fixture, dialog, opener } = await render();
    dialog()?.dispatchEvent(new Event('cancel', { cancelable: true }));
    await fixture.whenStable();
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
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
});
