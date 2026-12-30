import { TestBed } from '@angular/core/testing';
import { Mascot } from './mascot';

const render = async (inputs: Record<string, string> = {}) => {
  const fixture = TestBed.createComponent(Mascot);
  for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
  await fixture.whenStable();
  return (fixture.nativeElement as HTMLElement).querySelector('img');
};

describe('Mascot', () => {
  it('is a decorative grinning ghost by default', async () => {
    const image = await render();

    expect(image?.getAttribute('src')).toBe('/brand-ghost.webp');
    expect(image?.getAttribute('alt')).toBe('');
  });

  it('draws the mood it is given', async () => {
    const image = await render({ mood: 'angry' });

    expect(image?.getAttribute('src')).toBe('/brand-ghost-angry.webp');
  });
});
