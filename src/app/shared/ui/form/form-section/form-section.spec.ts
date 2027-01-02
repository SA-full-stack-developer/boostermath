import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormSection } from './form-section';

@Component({
  imports: [FormSection],
  template: `
    <app-form-section heading="Precio">
      <input aria-label="PVP" />
    </app-form-section>
  `,
})
class Host {}

describe('FormSection', () => {
  const render = async () => {
    const fixture = TestBed.createComponent(Host);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  };

  it('5a-1 groups its fields under the heading as their accessible name', async () => {
    const group = (await render()).querySelector('fieldset');
    expect(group?.querySelector('legend')?.textContent?.trim()).toBe('Precio');
    expect(group?.querySelector('input[aria-label="PVP"]')).not.toBeNull();
  });

  it('5a-1 creates no heading element inside the window', async () => {
    expect((await render()).querySelector('h1, h2, h3, h4, h5, h6, [role="heading"]')).toBeNull();
  });
});
