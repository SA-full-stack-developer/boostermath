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
