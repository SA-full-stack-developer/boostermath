import { TestBed } from '@angular/core/testing';
import { TranslateService } from '@ngx-translate/core';
import { stubShowModal } from '@testing/dialog';
import { provideTestTranslate } from '@testing/translate';
import { firstValueFrom } from 'rxjs';
import { ResetDialog } from './reset-dialog';

describe('ResetDialog', () => {
  it.each([true, false])('says that the damaged library is not touched (%s)', async (isBlocked) => {
    stubShowModal();
    TestBed.configureTestingModule({ providers: [provideTestTranslate()] });
    await firstValueFrom(TestBed.inject(TranslateService).use('es'));
    const fixture = TestBed.createComponent(ResetDialog);
    const inputs = {
      heading: 'Restablecer',
      message: 'Mensaje',
      confirmLabel: 'Confirmar',
      lost: [],
      isLibraryBlocked: isBlocked,
    };
    for (const [name, value] of Object.entries(inputs)) fixture.componentRef.setInput(name, value);
    await fixture.whenStable();
    const text: string = fixture.nativeElement.textContent;

    expect(text.includes('no se pueden leer, así que no se tocan')).toBe(isBlocked);
  });
});
