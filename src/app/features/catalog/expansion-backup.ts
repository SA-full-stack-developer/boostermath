import { computed, inject, linkedSignal } from '@angular/core';
import { BackupService } from '@core/data/backup/backup.service';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { LIBRARY } from '@core/data/user/user-data';
import { injectTexts } from '@core/i18n/inject-texts';

type Status = 'downloaded' | 'failed' | 'reset' | 'changed' | 'notSaved' | 'noCatalog';

const ERRORS: Status[] = ['failed', 'notSaved', 'noCatalog'];

export const injectExpansionBackup = (id: () => string, name: () => string) => {
  const backup = inject(BackupService);
  const catalog = inject(CatalogStore);
  const texts = injectTexts(({ data, catalog }) => ({
    missing: data.missing,
    results: { ...data.result, reset: catalog.expansion.resetDone },
  }));

  const perExpansion = <T>() =>
    linkedSignal<string, T | null>({ source: id, computation: () => null });
  const status = perExpansion<{ status: Status }>();
  const missingKeys = perExpansion<string[]>();
  const blocks = perExpansion<ReturnType<BackupService['resetBlocks']>>();

  return {
    canWrite: backup.canWrite,
    isCatalogMissing: computed(() => !backup.canWrite() && !catalog.isLoading()),
    result: computed(() => {
      const done = status()?.status;
      return done
        ? {
            message: texts().results[done],
            isError: ERRORS.includes(done),
          }
        : null;
    }),
    missing: computed(() =>
      (missingKeys() ?? []).map((key) => (key === LIBRARY.key ? texts().missing.library : name())),
    ),
    reset: computed(() => {
      const seen = blocks();
      return seen
        ? {
            lost: seen.expansions.map(({ name }) => name),
            isLibraryBlocked: seen.isLibraryBlocked,
          }
        : undefined;
    }),

    export({ isConfirmed = false } = {}) {
      const done = backup.exportExpansion(id(), { isConfirmed });
      const isAsking = done !== 'failed' && done.missing.length > 0 && !isConfirmed;
      missingKeys.set(isAsking ? done.missing : null);
      status.set(isAsking ? null : { status: done === 'failed' ? 'failed' : 'downloaded' });
    },

    cancel() {
      missingKeys.set(null);
    },

    askReset() {
      status.set(null);
      blocks.set(backup.resetBlocks(id()));
    },

    confirmReset() {
      const seen = blocks();
      if (!seen) return;
      const done = backup.resetExpansion(id(), seen);
      blocks.set(done === 'changed' ? backup.resetBlocks(id()) : null);
      status.set({
        status: done === 'saved' ? 'reset' : done === 'failed' ? 'notSaved' : done,
      });
    },

    close() {
      blocks.set(null);
      if (status()?.status === 'changed') status.set(null);
    },
  };
};
