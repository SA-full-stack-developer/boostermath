import { DICTIONARIES } from '@testing/dictionaries';
import { footerGroups } from './page-links';

describe('footerGroups', () => {
  it('AC17 groups the pages in three blocks, in the order of the site pages', () => {
    expect(
      footerGroups(DICTIONARIES.es).map(({ key, label, links }) => ({
        key,
        label,
        links: links.map(({ path, label: text }) => [path, text]),
      })),
    ).toEqual([
      {
        key: 'tools',
        label: 'Herramientas',
        links: [
          ['/calculadora', 'Calculadora'],
          ['/glosario', 'Glosario'],
        ],
      },
      {
        key: 'info',
        label: 'Información',
        links: [
          ['/faq', 'Preguntas frecuentes'],
          ['/metodologia', 'Metodología'],
          ['/sobre', 'Sobre BoosterMath'],
        ],
      },
      {
        key: 'legal',
        label: 'Legal',
        links: [
          ['/aviso-legal', 'Aviso legal'],
          ['/privacidad', 'Privacidad'],
          ['/cookies', 'Cookies y almacenamiento'],
          ['/condiciones', 'Condiciones de uso'],
        ],
      },
    ]);
  });

  it('AC10 names the blocks in English', () => {
    expect(footerGroups(DICTIONARIES.en).map(({ label }) => label)).toEqual([
      'Tools',
      'Information',
      'Legal',
    ]);
  });
});
