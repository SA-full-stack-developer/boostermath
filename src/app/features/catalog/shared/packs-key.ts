import { injectTranslate } from '@core/i18n/inject-translate';

export const packsKey = (count: number) => {
  if (count === 0) return 'catalog.product.packsNone';
  if (count === 1) return 'catalog.product.packsOne';
  return 'catalog.product.packsMany';
};

export const injectPacksLabel = () => {
  const translate = injectTranslate();

  return (count: number) => translate(packsKey(count), { count });
};
