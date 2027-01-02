import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Picture } from './picture';

@Component({
  imports: [Picture],
  template: '<app-picture [sources]="[]"><b>Flowing Fists</b></app-picture>',
})
class FallbackHost {}

describe('Picture', () => {
  it('AC10 tries each source and ends in a gap', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Picture);
    const element: HTMLElement = fixture.nativeElement;
    fixture.componentRef.setInput('sources', ['', 'https://a.test/1', 'https://a.test/2']);
    await fixture.whenStable();
    const image = () => element.querySelector('img');
    expect(image()?.src).toBe('https://a.test/1');
    image()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(image()?.src).toBe('https://a.test/2');
    image()?.dispatchEvent(new Event('error'));
    await fixture.whenStable();
    expect(image()).toBeNull();
    expect(element.querySelector('span')).not.toBeNull();
  });

  it('4a-4 shows the projected fallback instead of the default one', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(FallbackHost);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent.trim()).toBe('Flowing Fists');
  });

  it('4a-4 keeps the default fallback when nothing is projected', async () => {
    TestBed.configureTestingModule({ providers: [provideTranslateService()] });
    const fixture = TestBed.createComponent(Picture);
    fixture.componentRef.setInput('sources', []);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent.trim()).toBe('common.noImage');
  });
});
