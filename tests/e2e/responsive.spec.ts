import { expect, test } from '@playwright/test';

/** Aucune page ne doit provoquer de défilement horizontal, de 320 à 2560 px. */
const widths = [320, 375, 768, 1024, 1280, 1920, 2560];
const paths = [
  '/',
  '/articles/',
  '/thematiques/',
  '/tags/',
  '/recherche/',
  '/a-propos/',
  '/projets/',
  '/articles/pipeline-cicd-minimal-github-actions/',
  '/articles/valider-la-qualite-des-donnees-avant-ingestion/',
  '/articles/quest-ce-quun-agent-ia/',
  '/articles/cdisc-sdtm-adam-comprendre-les-bases/',
  '/articles/python-ou-r-choisir-son-outil-data/',
  '/articles/choisir-le-bon-graphique/',
  '/articles/evaluer-un-classifieur-au-dela-de-laccuracy/',
  '/articles/arbres-de-decision-et-forets-aleatoires/',
];

test.describe('Pas de défilement horizontal de la page', () => {
  // Les projets Playwright couvrent déjà 375/768/1280 ; ce test balaye toute la plage une seule fois
  test.beforeEach(({ page: _ }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-1280', 'balayage unique');
  });
  for (const w of widths) {
    test(`largeur ${w}px`, async ({ page }) => {
      await page.setViewportSize({ width: w, height: 900 });
      for (const p of paths) {
        await page.goto(p);
        // Les blocs dépliables (ex. détail de Foyer) comptent aussi, une fois ouverts
        await page.evaluate(() =>
          document.querySelectorAll('details').forEach((d) => (d.open = true)),
        );
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
        );
        expect(overflow, `${p} à ${w}px`).toBeLessThanOrEqual(0);
      }
    });
  }
});
