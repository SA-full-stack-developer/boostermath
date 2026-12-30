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

    expect(all('circle')).toHaveLength(11);
    expect(all('circle[stroke-dasharray="22 338"]')).toHaveLength(5);
    expect(all('app-mascot')).toHaveLength(2);
  });

  it.each([
    { variant: 'mini', selector: 'circle', count: 2 },
    { variant: 'radar', selector: 'circle', count: 24 },
    { variant: 'pulse', selector: 'circle[pathLength]', count: 6 },
    { variant: 'lock', selector: 'circle[style*="--from"]', count: 6 },
    { variant: 'boot', selector: 'g[style*="animation-delay"]', count: 6 },
  ] as const)('draws the $variant variant', async ({ variant, selector, count }) => {
    const all = await render(variant);

    expect(all(selector)).toHaveLength(count);
    expect(all('app-mascot')).toHaveLength(0);
  });

  it('turns slower when asked', async () => {
    const all = await render('gear', 5);

    expect(all('circle')[0].style.animationDuration).toBe('70s');
  });
});
