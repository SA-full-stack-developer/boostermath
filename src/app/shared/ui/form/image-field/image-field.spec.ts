import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { provideTranslateService } from '@ngx-translate/core';
import { ImageField } from './image-field';

@Component({
  imports: [FormField, ImageField],
  template: `<app-image-field label="Imagen" [formField]="entry.image" />`,
})
class Host {
  readonly model = signal({ image: '' });
  readonly entry = form(this.model);
}

@Component({
  imports: [FormField, ImageField],
  template: `<app-image-field label="Imagen" [isHero]="true" [formField]="entry.image" />`,
})
class HeroHost extends Host {}

const sizes: number[][] = [];

describe('ImageField', () => {
  beforeEach(() => {
    sizes.length = 0;
    vi.stubGlobal(
      'createImageBitmap',
      vi.fn(async () => ({ width: 480, height: 240, close: vi.fn() })),
    );
    vi.stubGlobal(
      'OffscreenCanvas',
      class {
        constructor(
          readonly width: number,
          readonly height: number,
        ) {
          sizes.push([width, height]);
        }
        getContext() {
          return { drawImage: vi.fn() };
        }
        async convertToBlob() {
          return new Blob(['x'], { type: 'image/webp' });
        }
      },
    );
  });

  afterEach(() => vi.unstubAllGlobals());

  const render = async (image = '') => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Host);
    fixture.componentInstance.model.set({ image });
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const link = element.querySelector('input[type="url"]') as HTMLInputElement;
    const file = element.querySelector('input[type="file"]') as HTMLInputElement;
    const upload = async (picked: File) => {
      Object.defineProperty(file, 'files', { value: [picked], configurable: true });
      file.dispatchEvent(new Event('change'));
      const before = fixture.componentInstance.model().image;
      await vi.waitFor(() => {
        const status = element.querySelector('[role="status"]')?.textContent?.trim();
        expect(status || fixture.componentInstance.model().image !== before).toBeTruthy();
      });
      await fixture.whenStable();
    };
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find(
        (item) => (item.getAttribute('aria-label') ?? item.textContent?.trim()) === name,
      );
    return { fixture, element, host: fixture.componentInstance, link, file, upload, button };
  };

  it('AC4 refuses image data written as a link', async () => {
    const { fixture, element, host, link } = await render();
    const before = host.model().image;
    link.value = 'data:image/png;base64,AAAA';
    link.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.model().image).toBe(before);
    expect(link.getAttribute('aria-invalid')).toBe('true');
    expect(element.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'El enlace debe empezar por http:// o https://.',
    );
  });

  it('AC5 takes a link', async () => {
    const { fixture, host, link } = await render();
    link.value = 'https://example.com/logo.png';
    link.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    expect(host.model().image).toBe('https://example.com/logo.png');
  });

  it('AC5 stores an uploaded picture shrunk to the stored side and says it stays here', async () => {
    const { host, element, link, file, upload } = await render();
    expect(file.accept).toBe('image/png,image/jpeg,image/webp,image/gif');
    await upload(new File(['x'], 'logo.png', { type: 'image/png' }));
    expect(sizes).toEqual([[240, 120]]);
    expect(host.model().image).toMatch(/^data:image\/webp;base64,/);
    expect(link.value).toBe('');
    expect(element.textContent).toContain('common.image.uploaded');
  });

  it('AC5 rejects an SVG and keeps the current image', async () => {
    const { host, element, upload } = await render('https://example.com/old.png');
    await upload(new File(['<svg/>'], 'logo.svg', { type: 'image/svg+xml' }));
    expect(host.model().image).toBe('https://example.com/old.png');
    expect(element.querySelector('[role="status"]')?.textContent?.trim()).toBe(
      'Solo se admiten imágenes PNG, JPEG, WebP o GIF.',
    );
    const link = element.querySelector('input[type="url"]') as HTMLInputElement;
    expect(link.getAttribute('aria-invalid')).toBe('true');
    expect(link.getAttribute('aria-describedby')).toBe(
      element.querySelector('[role="status"]')?.id,
    );
  });

  it('AC5 removes the image', async () => {
    const { fixture, host, button } = await render('https://example.com/old.png');
    button('common.image.remove')?.click();
    await fixture.whenStable();
    expect(host.model().image).toBe('');
    expect(button('common.image.remove')).toBeUndefined();
  });

  describe('as a header', () => {
    const renderHero = async (image = '') => {
      TestBed.configureTestingModule({ providers: [provideTranslateService()] });
      const fixture = TestBed.createComponent(HeroHost);
      fixture.componentInstance.model.set({ image });
      document.body.append(fixture.nativeElement);
      await fixture.whenStable();
      const element: HTMLElement = fixture.nativeElement;
      const link = element.querySelector('input[type="url"]') as HTMLInputElement;
      const row = () => link.closest('[data-testid="image-link-row"]') as HTMLElement;
      const press = async (name: string) => {
        [...element.querySelectorAll('button')]
          .find((item) => (item.getAttribute('aria-label') ?? item.textContent?.trim()) === name)
          ?.click();
        await fixture.whenStable();
      };
      const field = fixture.debugElement.children[0].componentInstance as ImageField;
      return { fixture, element, host: fixture.componentInstance, link, row, press, field };
    };

    afterEach(() => document.body.replaceChildren());

    it('keeps the link and upload hidden until asked for', async () => {
      const { row, press } = await renderHero('https://example.com/a.png');
      expect(row().classList).toContain('image-field__row--closed');
      await press('common.image.change');
      expect(row().classList).not.toContain('image-field__row--closed');
      await press('common.image.change');
      expect(row().classList).toContain('image-field__row--closed');
    });

    it('offers to add an image when there is none and removes the one there is', async () => {
      const { element, host, press } = await renderHero('https://example.com/a.png');
      await press('common.image.remove');
      expect(host.model().image).toBe('');
      expect(element.textContent).toContain('common.image.add');
      expect(element.querySelector('[aria-label="common.image.remove"]')).toBeNull();
    });

    it('opens to take the focus, and focuses at once when it is already open', async () => {
      const { fixture, link, row, field } = await renderHero();
      field.focus();
      await fixture.whenStable();
      expect(row().classList).not.toContain('image-field__row--closed');
      expect(document.activeElement).toBe(link);
      link.blur();
      field.focus();
      expect(document.activeElement).toBe(link);
    });
  });
});
