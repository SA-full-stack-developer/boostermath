import { Service, computed, inject, signal } from '@angular/core';
import { BackupService, DOUBTFUL_RATES } from '@core/data/backup/backup.service';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { viewExpansions } from '@core/data/library/library-view';
import { RATES } from '@core/data/rates/rates';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { CALENDAR, LIBRARY, NEWS, expansionDefinition } from '@core/data/user/user-data';
import { injectTexts } from '@core/i18n/inject-texts';

type Preview = Exclude<Awaited<ReturnType<BackupService['preview']>>, string>;

type Question =
  | { kind: 'import'; file: File; preview: Preview }
  | { kind: 'reset'; blocks: ReturnType<BackupService['resetBlocks']> };

type Status =
  | 'downloaded'
  | 'imported'
  | 'reset'
  | 'changed'
  | 'failed'
  | 'notSaved'
  | Extract<Awaited<ReturnType<BackupService['preview']>>, string>;

const SUCCESSES: Status[] = ['downloaded', 'imported', 'reset', 'changed'];

const statusOf = <S extends Status>(done: 'saved' | 'failed' | 'noCatalog', success: S) =>
  done === 'saved' ? success : done === 'failed' ? 'notSaved' : done;

@Service({ autoProvided: false })
export class DataEditor {
  private readonly _backup = inject(BackupService);
  private readonly _catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library;
  private readonly _texts = injectTexts(({ data }) => data.missing);
  private readonly _missingKeys = signal<string[]>([]);

  private readonly _question = signal<Question | null>(null);

  private _turn = 0;

  readonly hasLegacy = this._backup.hasLegacy;
  readonly canWrite = this._backup.canWrite;
  readonly isCatalogMissing = computed(() => !this.canWrite() && !this._catalog.isLoading());
  readonly result = signal<{ status: Status } | null>(null);
  readonly isError = computed(() => {
    const result = this.result();
    return !!result && !SUCCESSES.includes(result.status);
  });
  readonly summary = computed(() => {
    const question = this._question();
    return question?.kind === 'import' ? question.preview.summary : undefined;
  });
  readonly lines = computed(() => {
    const summary = this.summary();
    if (!summary) return [];
    const texts = this._texts();
    const lists = {
      'data.summary.added': summary.added,
      'data.summary.merged': summary.merged,
      'data.summary.replaced': [
        ...summary.replacedExpansions,
        ...summary.replacedLists.map((list) => texts[list]),
      ],
      'data.summary.currencies': summary.currencies,
    };
    const { findings, marks } = summary.discarded;
    return [
      ...Object.entries(lists)
        .filter(([, items]) => items.length)
        .map(([key, items]) => ({ key, params: { items: items.join(', ') } })),
      { key: 'data.summary.findings', params: { count: summary.addedFindings } },
      ...(summary.hasCalendar ? [{ key: 'data.summary.calendar', params: {} }] : []),
      ...(summary.hasNews ? [{ key: 'data.summary.news', params: {} }] : []),
      ...(findings || marks
        ? [{ key: 'data.summary.discarded', params: { findings, marks } }]
        : []),
    ];
  });
  readonly reset = computed(() => {
    const question = this._question();
    return question?.kind === 'reset'
      ? {
          lost: question.blocks.expansions.map(({ name }) => name),
          isLibraryBlocked: question.blocks.isLibraryBlocked,
        }
      : undefined;
  });
  readonly isAsking = computed(() => this._missingKeys().length > 0);
  readonly hasDoubtfulRates = computed(() => this._missingKeys().includes(DOUBTFUL_RATES));
  readonly missing = computed(() => {
    const texts = this._texts();
    const prefix = expansionDefinition('').key;
    const names = new Map<string, string>([
      [LIBRARY.key, texts.library],
      [CALENDAR.key, texts.calendar],
      [NEWS.key, texts.news],
      [RATES.key, texts.rates],
      ...viewExpansions(this._catalog.source(), this._library.value()).map(
        ({ id, name }) => [expansionDefinition(id).key, name] as const,
      ),
    ]);
    return this._missingKeys()
      .filter((key) => key !== DOUBTFUL_RATES)
      .map((key) => names.get(key) ?? key.slice(prefix.length));
  });

  exportAll({ isConfirmed = false } = {}) {
    const done = this._backup.exportAll({ isConfirmed });
    if (done === 'failed') this._finish('failed');
    else if (done.missing.length && !isConfirmed) {
      this._missingKeys.set(done.missing);
      this.result.set(null);
    } else this._finish('downloaded');
  }

  downloadLegacy() {
    this._finish(this._backup.downloadLegacy() === 'saved' ? 'downloaded' : 'failed');
  }

  cancel() {
    this._missingKeys.set([]);
  }

  async preview(file: File) {
    this.result.set(null);
    const turn = ++this._turn;
    const preview = await this._backup.preview(file);
    if (turn !== this._turn) return;
    if (typeof preview === 'string') this._settle(preview);
    else this._question.set({ kind: 'import', file, preview });
  }

  async confirmImport() {
    const question = this._question();
    if (question?.kind !== 'import') return;
    const done = this._backup.apply(question.preview);
    if (done !== 'changed') {
      this._settle(statusOf(done, 'imported'));
      return;
    }
    const preview = await this._backup.preview(question.file);
    if (this._question() !== question) return;
    if (typeof preview === 'string') this._settle(preview);
    else {
      this._question.set({ ...question, preview });
      this.result.set({ status: 'changed' });
    }
  }

  askReset() {
    this._turn++;
    this.result.set(null);
    this._question.set({ kind: 'reset', blocks: this._backup.resetBlocks() });
  }

  confirmReset() {
    const question = this._question();
    if (question?.kind !== 'reset') return;
    const done = this._backup.resetAll(question.blocks);
    if (done !== 'changed') {
      this._settle(statusOf(done, 'reset'));
      return;
    }
    this._question.set({ kind: 'reset', blocks: this._backup.resetBlocks() });
    this.result.set({ status: 'changed' });
  }

  close() {
    this._question.set(null);
    if (this.result()?.status === 'changed') this.result.set(null);
  }

  private _settle(status: Status) {
    this._question.set(null);
    this.result.set({ status });
  }

  private _finish(status: 'downloaded' | 'failed') {
    this._missingKeys.set([]);
    this.result.set({ status });
  }
}
