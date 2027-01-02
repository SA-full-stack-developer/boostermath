import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideTestTranslate } from '@testing/translate';
import { SiteFooter } from './site-footer';

describe('SiteFooter', () => {
  beforeEach(() =>
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideTestTranslate()] }),
  );

  const render = async () => {
    const fixture = TestBed.createComponent(SiteFooter);
    await fixture.whenStable();
    const buttons: HTMLButtonElement[] = [...fixture.nativeElement.querySelectorAll('button')];
    const expanded = () => buttons.map((button) => button.getAttribute('aria-expanded'));
    const press = async (name: string) => {
      buttons.find((button) => button.textContent?.trim() === name)?.click();
      await fixture.whenStable();
    };
    return { expanded, press };
  };

  it('AC17 starts with the three blocks folded', async () => {
    const { expanded } = await render();
    expect(expanded()).toEqual(['false', 'false', 'false']);
  });

  it('AC17 opens and closes only the block that is pressed', async () => {
    const { expanded, press } = await render();
    await press('Información');
    expect(expanded()).toEqual(['false', 'true', 'false']);
    await press('Legal');
    expect(expanded()).toEqual(['false', 'true', 'true']);
    await press('Información');
    expect(expanded()).toEqual(['false', 'false', 'true']);
  });
});
