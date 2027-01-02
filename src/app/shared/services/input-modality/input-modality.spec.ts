import { TestBed } from '@angular/core/testing';
import { InputModality } from './input-modality';

describe('InputModality', () => {
  let modality: InputModality;
  let button: HTMLButtonElement;

  beforeEach(() => {
    modality = TestBed.inject(InputModality);
    button = document.createElement('button');
    document.body.append(button);
  });

  afterEach(() => {
    button.remove();
    document.dispatchEvent(new KeyboardEvent('keydown'));
  });

  it('starts as not by pointer', () => {
    expect(modality.isByPointer).toBe(false);
  });

  it('is by pointer after a pointerdown', () => {
    document.dispatchEvent(new PointerEvent('pointerdown'));
    expect(modality.isByPointer).toBe(true);
  });

  it('is not by pointer after a keydown following a pointerdown', () => {
    document.dispatchEvent(new PointerEvent('pointerdown'));
    document.dispatchEvent(new KeyboardEvent('keydown'));
    expect(modality.isByPointer).toBe(false);
  });

  it('AC3 remembers the button under the pointer, also from its content', () => {
    const label = document.createElement('span');
    button.append(label);
    label.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(modality.pressedButton).toBe(button);
  });

  it('AC3 forgets the pressed button after the keyboard or a press outside a button', () => {
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    document.dispatchEvent(new KeyboardEvent('keydown'));
    expect(modality.pressedButton).toBeNull();
    button.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    document.body.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true }));
    expect(modality.pressedButton).toBeNull();
  });

  it('AC3 keeps the clicked button when its handler clicks a file picker', () => {
    const picker = document.createElement('input');
    picker.type = 'file';
    document.body.append(picker);
    button.click();
    picker.click();
    picker.remove();
    expect(modality.pressedButton).toBe(button);
  });

  it('AC3 does not take the implicit submission of a form as a clicked button', () => {
    const form = document.createElement('form');
    const submit = document.createElement('button');
    form.addEventListener('submit', (event) => event.preventDefault());
    form.append(submit);
    document.body.append(form);
    submit.click();
    form.remove();
    expect(modality.pressedButton).toBeNull();
  });

  it('focuses without scrolling after a pointer', () => {
    const focus = vi.spyOn(button, 'focus');
    document.dispatchEvent(new PointerEvent('pointerdown'));
    modality.focus(button);
    expect(focus).toHaveBeenCalledWith({ preventScroll: true });
  });

  it('focuses with scrolling after the keyboard', () => {
    const focus = vi.spyOn(button, 'focus');
    document.dispatchEvent(new KeyboardEvent('keydown'));
    modality.focus(button);
    expect(focus).toHaveBeenCalledWith({ preventScroll: false });
  });

  it('ignores a missing element', () => {
    expect(() => modality.focus(null)).not.toThrow();
    expect(() => modality.focus(undefined)).not.toThrow();
  });
});
