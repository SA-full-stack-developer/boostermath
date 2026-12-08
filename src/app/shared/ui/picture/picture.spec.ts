import { TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { Picture } from './picture';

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
});
