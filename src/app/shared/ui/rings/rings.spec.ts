import { TestBed } from '@angular/core/testing';
import { Rings } from './rings';

describe('Rings', () => {
  const render = async (variant?: ReturnType<Rings['variant']>, slowness?: number) => {
    const fixture = TestBed.createComponent(Rings);
    if (variant) fixture.componentRef.setInput('variant', variant);
    if (slowness) fixture.componentRef.setInput('slowness', slowness);
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;
    return (selector: string) => [...element.querySelectorAll<SVGElement>(selector)];
  };

  it('spins the rings with their lights and the winking ghost by default', async () => {
    const all = await render();

    expect(all('.rings__turn')).toHaveLength(6);
    expect(all('.rings__light')).toHaveLength(5);
    expect(all('app-mascot')).toHaveLength(2);
  });

  it.each([
    { variant: 'mini', selector: '.rings__turn', count: 2 },
    { variant: 'radar', selector: '.rings__blip', count: 24 },
    { variant: 'pulse', selector: '.rings__flash', count: 6 },
    { variant: 'lock', selector: '.rings__lock', count: 6 },
    { variant: 'boot', selector: '.rings__boot', count: 6 },
  ] as const)('draws the $variant variant', async ({ variant, selector, count }) => {
    const all = await render(variant);

    expect(all(selector)).toHaveLength(count);
    expect(all('app-mascot')).toHaveLength(0);
  });

  it('turns slower when asked', async () => {
    const all = await render('gear', 5);

    expect(all('.rings__turn')[0].style.animationDuration).toBe('70s');
  });
});
