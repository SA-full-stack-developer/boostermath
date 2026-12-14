import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LanguageService } from '@core/i18n/language.service';
import { SeoService } from '@core/seo/seo.service';
import { provideTranslateService } from '@ngx-translate/core';
import { Announcer } from '../../../services/announcer/announcer';
import { InputModality } from '../../../services/input-modality/input-modality';
import { SaveResult } from '../../form/save-notice/save-notice';
import { OwnPage } from './own-page';
import { stubShowModal } from '@testing/dialog';

describe('OwnPage', () => {
  const setup = async (hiddenCount = 1) => {
    stubShowModal();
    const hasFailed = signal(false);
    const language = signal('es');
    const reload = vi.fn(async () => hasFailed.set(false));
    const hide = vi.fn();
    const commits = {
      remove: vi.fn((): SaveResult => 'saved'),
      hide: vi.fn((): SaveResult => 'saved'),
      restore: vi.fn((): SaveResult => 'saved'),
    };
    TestBed.configureTestingModule({
      providers: [
        provideTranslateService(),
        { provide: CatalogStore, useValue: { reload } },
        { provide: LanguageService, useValue: { language } },
        { provide: SeoService, useValue: { hide } },
      ],
    });
    const focus = vi.spyOn(TestBed.inject(InputModality), 'focus');
    const announce = vi.spyOn(TestBed.inject(Announcer), 'announce');
    const fixture = TestBed.createComponent(OwnPage);
    fixture.componentRef.setInput('texts', {
      title: 'Mis juegos',
      metaTitle: 'Mis juegos | BoosterMath',
      failed: 'No se pudo cargar',
    });
    fixture.componentRef.setInput('commits', commits);
    fixture.componentRef.setInput('hiddenCount', hiddenCount);
    fixture.componentRef.setInput('restoreLabel', 'Restaurar ocultos');
    fixture.componentRef.setInput('hasFailed', hasFailed);
    await fixture.whenStable();
    const element: HTMLElement = fixture.nativeElement;
    const button = (name: string) =>
      [...element.querySelectorAll('button')].find((item) => item.textContent?.trim() === name) as
        HTMLButtonElement | undefined;
    const settle = async () => {
      await fixture.whenStable();
      return element.textContent;
    };
    return {
      fixture,
      element,
      button,
      settle,
      commits,
      hasFailed,
      language,
      reload,
      hide,
      focus,
      announce,
    };
  };

  it('hides the page from search engines with its own title and language', async () => {
    const { hide, language, fixture } = await setup();
    expect(hide).toHaveBeenLastCalledWith({
      texts: { title: 'Mis juegos | BoosterMath' },
      language: 'es',
    });
    language.set('en');
    await fixture.whenStable();
    expect(hide).toHaveBeenLastCalledWith({
      texts: { title: 'Mis juegos | BoosterMath' },
      language: 'en',
    });
  });

  it('offers to restore only when something is hidden', async () => {
    expect((await setup(2)).button('Restaurar ocultos')).toBeDefined();
  });

  it('offers nothing to restore when nothing is hidden', async () => {
    expect((await setup(0)).button('Restaurar ocultos')).toBeUndefined();
  });

  it('removes what is its own once confirmed and closes the question', async () => {
    const { fixture, button, commits, element } = await setup();
    fixture.componentInstance.pending.set({ key: 'k1', name: 'Mine', isOwn: true });
    await fixture.whenStable();
    expect(element.textContent).toContain('common.own.removeTitle');
    button('common.own.remove')?.click();
    await fixture.whenStable();
    expect(commits.remove).toHaveBeenCalledExactlyOnceWith('k1');
    expect(commits.hide).not.toHaveBeenCalled();
    expect(fixture.componentInstance.pending()).toBeNull();
    expect(element.querySelector('app-confirm-dialog')).toBeNull();
  });

  it('hides what comes from the catalog once confirmed', async () => {
    const { fixture, button, commits } = await setup();
    fixture.componentInstance.pending.set({ key: 'k2', name: 'Catalog', isOwn: false });
    await fixture.whenStable();
    button('common.own.hide')?.click();
    expect(commits.hide).toHaveBeenCalledExactlyOnceWith('k2');
    expect(commits.remove).not.toHaveBeenCalled();
    expect(fixture.componentInstance.pending()).toBeNull();
  });

  it('announces a failed or blocked change', async () => {
    const { fixture, button, commits, settle } = await setup();
    commits.hide.mockReturnValueOnce('failed');
    fixture.componentInstance.pending.set({ key: 'k', name: 'N', isOwn: false });
    await fixture.whenStable();
    button('common.own.hide')?.click();
    expect(await settle()).toContain('common.form.saveFailed');
    commits.remove.mockReturnValueOnce('blocked');
    fixture.componentInstance.pending.set({ key: 'k', name: 'N', isOwn: true });
    await fixture.whenStable();
    button('common.own.remove')?.click();
    expect(await settle()).toContain('common.form.blocked');
  });

  it('closes the question without changing anything when it is cancelled', async () => {
    const { fixture, button, commits } = await setup();
    fixture.componentInstance.pending.set({ key: 'k', name: 'N', isOwn: true });
    await fixture.whenStable();
    button('common.form.cancel')?.click();
    expect(fixture.componentInstance.pending()).toBeNull();
    expect(commits.remove).not.toHaveBeenCalled();
    expect(commits.hide).not.toHaveBeenCalled();
  });

  it('restores the hidden ones and moves the focus to the title', async () => {
    const { button, commits, focus, element } = await setup();
    button('Restaurar ocultos')?.click();
    expect(commits.restore).toHaveBeenCalledOnce();
    expect(focus).toHaveBeenCalledExactlyOnceWith(element.querySelector('h1'));
  });

  it('keeps the focus and announces it when restoring fails', async () => {
    const { button, commits, focus, settle } = await setup();
    commits.restore.mockReturnValueOnce('failed');
    button('Restaurar ocultos')?.click();
    expect(await settle()).toContain('common.form.saveFailed');
    expect(focus).not.toHaveBeenCalled();
  });

  it('shows the load failure and no retry once the catalog is there', async () => {
    const { fixture, hasFailed, button, element } = await setup();
    expect(button('common.retry')).toBeUndefined();
    hasFailed.set(true);
    await fixture.whenStable();
    expect(element.textContent).toContain('No se pudo cargar');
    expect(button('common.retry')).toBeDefined();
  });

  it('reloads the catalog and moves the focus to the title when it loads', async () => {
    const { fixture, hasFailed, button, reload, focus, element } = await setup();
    hasFailed.set(true);
    await fixture.whenStable();
    button('common.retry')?.click();
    await fixture.whenStable();
    expect(reload).toHaveBeenCalledOnce();
    expect(focus).toHaveBeenCalledExactlyOnceWith(element.querySelector('h1'));
  });

  it('keeps the focus when the reload fails again', async () => {
    const { fixture, hasFailed, button, reload, focus } = await setup();
    reload.mockImplementationOnce(async () => undefined);
    hasFailed.set(true);
    await fixture.whenStable();
    button('common.retry')?.click();
    await fixture.whenStable();
    expect(reload).toHaveBeenCalledOnce();
    expect(focus).not.toHaveBeenCalled();
  });

  it.each([
    [true, 'common.own.remove', 'deleted'],
    [false, 'common.own.hide', 'hidden'],
  ])('AC6 announces what was done to an entry (own: %s)', async (isOwn, label, kind) => {
    const { fixture, button, announce } = await setup();
    fixture.componentInstance.pending.set({ key: 'k', name: 'N', isOwn });
    await fixture.whenStable();
    button(label)?.click();
    expect(announce).toHaveBeenCalledExactlyOnceWith(kind);
  });

  it('AC6 announces the restored entries and AC7 stays silent when it fails', async () => {
    const { button, commits, announce } = await setup();
    commits.restore.mockReturnValueOnce('failed');
    button('Restaurar ocultos')?.click();
    expect(announce).not.toHaveBeenCalled();
    button('Restaurar ocultos')?.click();
    expect(announce).toHaveBeenCalledExactlyOnceWith('restored');
  });
});
