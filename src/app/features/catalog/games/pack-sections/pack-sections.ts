import { Component, computed, inject, input } from '@angular/core';
import { logosIn } from '@core/data/catalog/catalog';
import { CatalogStore } from '@core/data/catalog/catalog.store';
import { groupExpansions } from '@core/data/library/collection-view';
import { releaseDay } from '@core/data/library/library-view';
import { UserDataRepository } from '@core/data/user/user-data.repository';
import { LanguageService } from '@core/i18n/language.service';
import { TranslatePipe } from '@ngx-translate/core';
import { DayPipe } from '@shared/pipes/day.pipe';
import { Picture } from '@shared/ui/picture/picture';
import { ProductCount } from '../../shared/product-count/product-count';
import { BoosterPack } from '../booster-pack/booster-pack';

@Component({
  selector: 'app-pack-sections',
  imports: [BoosterPack, DayPipe, Picture, ProductCount, TranslatePipe],
  templateUrl: './pack-sections.html',
  styleUrl: './pack-sections.scss',
})
export class PackSections {
  readonly game = input.required<NonNullable<ReturnType<CatalogStore['findGame']>>>();

  protected readonly language = inject(LanguageService).language;
  private readonly _catalog = inject(CatalogStore);
  private readonly _library = inject(UserDataRepository).library.value;

  protected readonly sections = computed(() =>
    groupExpansions(this.game()).map(({ collection, expansions }) => ({
      collection,
      logos: collection ? logosIn(this.language(), collection) : [],
      expansions: expansions.map((expansion) => ({
        ...expansion,
        date: releaseDay(expansion),
        count: this._catalog.view(expansion).products.length,
        isLast: this._library().lastExpansions[this.game().id] === expansion.id,
      })),
    })),
  );

  protected readonly hasTitles = computed(() =>
    this.sections().some(({ collection }) => collection),
  );
}
