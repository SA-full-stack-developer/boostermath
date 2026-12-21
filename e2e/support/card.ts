import { Page, expect } from '@playwright/test';

const FACE = { front: '(Anverso de|Front of)', back: '(Reverso de|Back of)' };

const escape = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const productCard = (page: Page, name: string, face: keyof typeof FACE = 'front') =>
  page.getByRole('group', { name: new RegExp(`^${FACE[face]} ${escape(name)}$`) });

export const flipCard = async (page: Page, name: string) => {
  const front = productCard(page, name, 'front');
  const toBack = front.getByRole('button', {
    name: new RegExp(`^(Ver el reverso de|Show the back of) ${escape(name)}$`),
  });
  await toBack.click();
  await expect(front).toHaveAttribute('inert', '');
  await expect(productCard(page, name, 'back')).toBeVisible();
};

export const showFrontButton = (page: Page, name: string) =>
  productCard(page, name, 'back').getByRole('button', {
    name: new RegExp(`^(Ver el anverso de|Show the front of) ${escape(name)}$`),
  });

export const unflipCard = async (page: Page, name: string) => {
  await showFrontButton(page, name).click();
  await expect(productCard(page, name, 'back')).toHaveAttribute('inert', '');
};

export const cardDialog = (page: Page, name: string) =>
  page.getByRole('dialog', { name: new RegExp(`^(Hallazgos|Findings) · ${escape(name)}$`) });

const EMPTY = '(Añadir hallazgo…|Add a finding…)';

export const findingsButton = (page: Page, name: string, total?: number) => {
  const withName = `${total ?? '\\d+'} (de|for) ${escape(name)}`;
  const empty = `0 ${EMPTY}`;
  const tail = total === 0 ? empty : total === undefined ? `(${withName}|${empty})` : withName;
  return productCard(page, name, 'back').getByRole('button', {
    name: new RegExp(`^(Hallazgos|Findings) · ${tail}$`),
  });
};

export const openFindings = async (page: Page, name: string, total?: number) => {
  await flipCard(page, name);
  await findingsButton(page, name, total).click();
  await expect(cardDialog(page, name)).toBeVisible();
};
