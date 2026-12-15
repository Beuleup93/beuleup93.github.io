import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 0) < 1024;

async function noHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow, 'la page ne doit pas défiler horizontalement').toBeLessThanOrEqual(0);
}

test.describe('Accueil', () => {
  test('affiche la présentation, les thématiques et les derniers articles', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    const cards = page.getByRole('heading', { level: 3 }).locator('a.card-link');
    await expect(page.locator('#cats-title')).toBeVisible();
    await expect(page.locator('section[aria-labelledby="cats-title"] li.card')).toHaveCount(9);
    await expect(page.locator('section[aria-labelledby="latest-title"] li.card')).toHaveCount(6);
    await expect(cards.first()).toBeVisible();
    await noHorizontalOverflow(page);
  });

  test('grille de thématiques : 1, 2 ou 3 colonnes selon la largeur', async ({ page }) => {
    await page.goto('/');
    const cols = await page
      .locator('section[aria-labelledby="cats-title"] ul')
      .evaluate((el) => getComputedStyle(el).gridTemplateColumns.split(' ').length);
    const w = page.viewportSize()!.width;
    expect(cols).toBe(w >= 1024 ? 3 : w >= 640 ? 2 : 1);
  });

  test('pas de violation d’accessibilité (axe, WCAG AA)', async ({ page }) => {
    await page.goto('/');
    const res = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(res.violations).toEqual([]);
  });
});

test.describe('Navigation', () => {
  test('menu : burger sur mobile, barre horizontale sur desktop', async ({ page }) => {
    await page.goto('/');
    const nav = page.getByRole('navigation', { name: 'Navigation principale' });
    const burger = page.getByRole('button', { name: 'Menu' });
    if (isMobile(page)) {
      await expect(nav).toBeHidden();
      await burger.click();
      await expect(burger).toHaveAttribute('aria-expanded', 'true');
      await expect(nav).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(nav).toBeHidden();
    } else {
      await expect(burger).toBeHidden();
      await expect(nav.getByRole('link', { name: 'Articles' })).toBeVisible();
    }
  });

  test('menu Thématiques déroulant', async ({ page }) => {
    await page.goto('/');
    if (isMobile(page)) await page.getByRole('button', { name: 'Menu' }).click();
    const toggle = page.getByRole('button', { name: 'Thématiques' });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page
      .locator('#submenu-categories')
      .getByRole('link', { name: /DevOps/ })
      .click();
    await expect(page).toHaveURL(/\/thematiques\/devops\/$/);
  });

  test('zones tactiles d’au moins 44 px pour les contrôles de l’en-tête', async ({ page }) => {
    await page.goto('/');
    for (const loc of [
      page.getByRole('button', { name: 'Thème sombre' }),
      page.getByRole('link', { name: 'Rechercher' }).first(),
    ]) {
      const box = await loc.boundingBox();
      expect(box!.width).toBeGreaterThanOrEqual(43.5);
      expect(box!.height).toBeGreaterThanOrEqual(43.5);
    }
  });
});

test('page Projets : projets publics avec liens vers GitHub', async ({ page }) => {
  await page.goto('/projets/');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Ce que j’ai construit');
  const links = page.getByRole('link', { name: /Voir le code sur GitHub/ });
  expect(await links.count()).toBeGreaterThanOrEqual(10);
  await expect(links.first()).toHaveAttribute('href', /^https:\/\/github\.com\/Beuleup93\//);
  await expect(links.first()).toHaveAttribute('rel', /noopener/);
  const app = page.getByRole('link', { name: /Ouvrir l’application/ });
  await expect(app).toHaveAttribute('href', 'https://foyer-fr.duckdns.org');
  await expect(app).toHaveAttribute('rel', /noopener/);
});

test.describe('Article', () => {
  test('ouverture depuis la liste, TOC, code copiable, tableau défilable', async ({ page }) => {
    await page.goto('/thematiques/devops/');
    await page
      .getByRole('link', { name: 'Pipeline CI/CD minimal avec GitHub Actions' })
      .first()
      .click();
    await expect(page).toHaveURL(/\/articles\/pipeline-cicd-minimal-github-actions\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Pipeline CI\/CD minimal/);
    await expect(page.locator('article .badge').first()).toContainText('DevOps');
    await expect(page.getByText(/min de lecture/).first()).toBeVisible();

    if (isMobile(page) || page.viewportSize()!.width < 1280) {
      await expect(page.locator('details summary', { hasText: 'Sommaire' })).toBeVisible();
    } else {
      await expect(page.getByRole('navigation', { name: 'Sommaire', exact: true })).toBeVisible();
    }
    await expect(page.locator('.code-block .copy-btn').first()).toBeVisible();
    await noHorizontalOverflow(page);

    const line = await page.locator('.prose').evaluate((el) => {
      const ch = parseFloat(getComputedStyle(el).fontSize) * 0.5;
      return el.getBoundingClientRect().width / ch;
    });
    expect(line, 'largeur de lecture limitée').toBeLessThanOrEqual(150);
  });

  test('tableau avec défilement horizontal interne', async ({ page }) => {
    await page.goto('/articles/valider-la-qualite-des-donnees-avant-ingestion/');
    const wrap = page.locator('.table-wrap').first();
    await expect(wrap).toBeVisible();
    const { sw, cw } = await wrap.evaluate((el) => ({ sw: el.scrollWidth, cw: el.clientWidth }));
    if (page.viewportSize()!.width <= 480) expect(sw).toBeGreaterThan(cw);
    await noHorizontalOverflow(page);
  });

  test('diagramme Mermaid rendu à la demande', async ({ page }) => {
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await page.locator('.mermaid-block').first().scrollIntoViewIfNeeded();
    await expect(page.locator('.mermaid-block svg').first()).toBeVisible({ timeout: 15_000 });
    await noHorizontalOverflow(page);
  });

  test('partage, encadré auteur et barre de progression', async ({ page }) => {
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await expect(page.getByRole('link', { name: /^LinkedIn/ }).first()).toHaveAttribute(
      'href',
      /linkedin\.com\/sharing/,
    );
    await expect(page.getByRole('button', { name: 'Copier le lien' })).toBeVisible();
    await expect(page.getByRole('complementary', { name: 'À propos de l’auteur' })).toBeVisible();
    await page.mouse.wheel(0, 3000);
    await expect
      .poll(() =>
        page
          .locator('[data-reading-progress]')
          .evaluate((el) => (el as HTMLElement).style.transform),
      )
      .not.toBe('scaleX(0)');
  });

  test('navigation de série entre les articles du parcours ML', async ({ page }) => {
    await page.goto('/articles/reduction-de-dimension-acp-tsne-umap/');
    const nav = page.getByRole('navigation', { name: /Série : Parcours machine learning/ });
    await expect(nav).toContainText('partie 1 sur 3');
    await nav.getByRole('link', { name: /Évaluer un classifieur/ }).click();
    await expect(page).toHaveURL(/evaluer-un-classifieur/);
    await expect(
      page.getByRole('navigation', { name: /Série : Parcours machine learning/ }),
    ).toContainText('partie 2 sur 3');
  });

  test('articles liés et navigation précédent/suivant', async ({ page }) => {
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await expect(page.getByRole('navigation', { name: 'Navigation entre articles' })).toBeVisible();
  });

  test('accessibilité de la page article (axe)', async ({ page }) => {
    await page.goto('/articles/pipeline-cicd-minimal-github-actions/');
    const res = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag22aa'])
      .analyze();
    expect(res.violations).toEqual([]);
  });
});

test.describe('Recherche', () => {
  test('trouve un article et filtre par thématique', async ({ page }) => {
    await page.goto('/recherche/');
    await page.getByLabel('Votre recherche').fill('pipeline');
    const results = page.locator('#results li');
    await expect(results.first()).toBeVisible();
    await expect(page.locator('#status')).toContainText(/résultat/);
    const all = await results.count();
    expect(all).toBeGreaterThanOrEqual(2);

    await page.locator('[data-filters]').getByText('DevOps', { exact: true }).click();
    await expect(results).toHaveCount(1);
    await expect(results.first()).toContainText('Pipeline CI/CD');
  });

  test('aucun résultat', async ({ page }) => {
    await page.goto('/recherche/?q=jjjjjjjj');
    await expect(page.locator('#status')).toContainText('Aucun résultat');
  });
});

test.describe('Thème', () => {
  test('bascule, mémorisation et absence de flash', async ({ page }) => {
    await page.goto('/');
    const html = page.locator('html');
    const toggle = page.getByRole('button', { name: 'Thème sombre' });
    await expect(html).toHaveAttribute('data-theme', 'light');
    await expect(toggle).toHaveAttribute('aria-pressed', 'false');
    await toggle.click();
    await expect(html).toHaveAttribute('data-theme', 'dark');
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await expect(html).toHaveAttribute('data-theme', 'dark');
  });

  test('clair par défaut, même si le système est en sombre', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  for (const theme of ['dark', 'light']) {
    test(`thème ${theme} : contrastes AA`, async ({ page }) => {
      await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
      for (const path of [
        '/',
        '/thematiques/',
        '/a-propos/',
        '/projets/',
        '/articles/choisir-le-bon-graphique/',
        '/articles/quest-ce-quun-agent-ia/',
        '/articles/pipeline-cicd-minimal-github-actions/',
        '/articles/valider-la-qualite-des-donnees-avant-ingestion/',
        '/articles/python-ou-r-choisir-son-outil-data/',
        '/articles/cdisc-sdtm-adam-comprendre-les-bases/',
        '/articles/iam-aws-comprendre-et-securiser-les-acces/',
        '/articles/reduction-de-dimension-acp-tsne-umap/',
        '/articles/mlops-du-notebook-a-la-production/',
        '/articles/evaluer-un-classifieur-au-dela-de-laccuracy/',
        '/articles/arbres-de-decision-et-forets-aleatoires/',
      ]) {
        await page.goto(path);
        const res = await new AxeBuilder({ page }).withTags(['wcag2aa']).analyze();
        expect(res.violations, `${path} (${theme})`).toEqual([]);
      }
    });
  }
});

test.describe('Liens sociaux', () => {
  test('LinkedIn et GitHub s’ouvrent dans un nouvel onglet vers les bonnes URL', async ({
    page,
    context,
  }) => {
    await context.route(/linkedin\.com|github\.com/, (r) =>
      r.fulfill({ status: 200, contentType: 'text/html', body: '<title>ok</title>' }),
    );
    await page.goto('/a-propos/');
    for (const [name, url] of [
      ['LinkedIn', 'https://www.linkedin.com/in/saliou-ndao'],
      ['GitHub', 'https://github.com/Beuleup93'],
    ] as const) {
      const link = page
        .getByRole('main')
        .getByRole('link', { name: new RegExp(name) })
        .first();
      await expect(link).toHaveAttribute('href', url);
      const [popup] = await Promise.all([context.waitForEvent('page'), link.click()]);
      expect(popup.url()).toBe(url);
      await popup.close();
    }
  });
});

test.describe('Thématiques', () => {
  test('carte thématique → page de la thématique → filtrage de la liste', async ({ page }) => {
    await page.goto('/');
    await page
      .locator('section[aria-labelledby="cats-title"]')
      .getByRole('link', { name: 'Data' })
      .click();
    await expect(page).toHaveURL(/\/thematiques\/data\/$/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Data engineering');
    await expect(page.locator('ul.grid > li.card')).toHaveCount(1);
    const filter = page.getByRole('navigation', { name: 'Filtrer par thématique' });
    await expect(filter.getByRole('link', { name: /^Data/ })).toHaveAttribute(
      'aria-current',
      'page',
    );

    await filter.getByRole('link', { name: /^Toutes/ }).click();
    await expect(page).toHaveURL(/\/articles\/$/);
    await expect(page.locator('ul.grid > li.card')).toHaveCount(9);
    await expect(
      page
        .getByRole('navigation', { name: 'Filtrer par thématique' })
        .getByRole('link', { name: /^Toutes/ }),
    ).toHaveAttribute('aria-current', 'page');

    await page
      .getByRole('navigation', { name: 'Filtrer par thématique' })
      .getByRole('link', { name: /^IA|^Agents IA/ })
      .first()
      .click();
    await expect(page.locator('ul.grid > li.card')).toHaveCount(1);
  });

  test('page /thematiques et pages tags', async ({ page }) => {
    await page.goto('/thematiques/');
    await expect(page.locator('li.card')).toHaveCount(9);
    await page.goto('/tags/');
    await page.getByRole('link', { name: /#qualité/ }).click();
    await expect(page.locator('li.card')).toHaveCount(1);
  });

  test('flux RSS global et par thématique, robots et sitemap', async ({ request }) => {
    for (const url of ['/rss.xml', '/rss/devops.xml', '/robots.txt', '/sitemap-index.xml']) {
      const res = await request.get(url);
      expect(res.ok(), url).toBeTruthy();
    }
    expect(await (await request.get('/rss/devops.xml')).text()).toContain('Pipeline CI/CD minimal');
  });

  test('page 404', async ({ page }) => {
    const res = await page.goto('/cette-page-nexiste-pas/');
    expect(res?.status()).toBe(404);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Page introuvable');
  });
});

test.describe('SEO', () => {
  test('métadonnées et JSON-LD d’un article', async ({ page }) => {
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await expect(page.locator('link[rel=canonical]')).toHaveAttribute(
      'href',
      /\/articles\/quest-ce-quun-agent-ia\/$/,
    );
    await expect(page.locator('meta[property="og:type"]')).toHaveAttribute('content', 'article');
    const ld = await page.locator('script[type="application/ld+json"]').allTextContents();
    const posting = ld.map((t) => JSON.parse(t)).find((j) => j['@type'] === 'BlogPosting');
    expect(posting.articleSection).toBe('Agents IA');
    await page.goto('/thematiques/data/');
    const ld2 = (await page.locator('script[type="application/ld+json"]').allTextContents()).map(
      (t) => JSON.parse(t),
    );
    expect(ld2.some((j) => j['@type'] === 'BreadcrumbList')).toBe(true);
  });
});

test.describe('Commentaires (Giscus)', () => {
  test("section présente, mais rien n'est chargé avant le clic", async ({ page }) => {
    const requests: string[] = [];
    page.on('request', (r) => requests.push(r.url()));
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await expect(page.locator('[data-comments]')).toHaveCount(1);
    await expect(page.getByRole('button', { name: 'Afficher les commentaires' })).toBeVisible();
    expect(requests.filter((u) => u.includes('giscus'))).toEqual([]);
  });
});

test('notes et vues : affichage et envoi de la note (API simulée)', async ({ page }) => {
  let rated: unknown;
  await page.route('https://zaleexplains-stats.zaleexplains.workers.dev/**', async (route) => {
    const r = route.request();
    const headers = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
    if (r.method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: { ...headers, 'access-control-allow-headers': 'content-type' },
      });
    }
    if (r.url().endsWith('/rate')) rated = r.postDataJSON();
    return route.fulfill({
      headers,
      body: JSON.stringify({ views: 1234, count: 7, average: 4.3 }),
    });
  });
  await page.goto('/articles/quest-ce-quun-agent-ia/');
  await expect(page.locator('[data-views]')).toHaveText('1 234 vues');
  await expect(page.locator('[data-rating-summary]')).toContainText('4,3 / 5');
  await page.getByLabel('4 étoiles sur 5').check({ force: true });
  await expect(page.locator('[data-rating-summary]')).toContainText('votre note : 4');
  expect(rated).toMatchObject({ value: 4 });
});

test.describe('vues : une par jour, jamais pour le propriétaire', () => {
  const API = 'https://zaleexplains-stats.zaleexplains.workers.dev/**';
  const mock = async (page: Page, calls: string[]) => {
    // Un vrai navigateur n'est pas « webdriver » : on neutralise le drapeau d'automatisation pour tester la règle.
    await page.addInitScript(() =>
      Object.defineProperty(navigator, 'webdriver', { get: () => false }),
    );
    await page.route(API, (route) => {
      const r = route.request();
      const headers = { 'access-control-allow-origin': '*', 'content-type': 'application/json' };
      if (r.method() === 'OPTIONS')
        return route.fulfill({
          status: 204,
          headers: { ...headers, 'access-control-allow-headers': 'content-type' },
        });
      calls.push(`${r.method()} ${new URL(r.url()).pathname}`);
      return route.fulfill({ headers, body: JSON.stringify({ views: 3, count: 0, average: 0 }) });
    });
  };

  test('une seule vue comptée par jour et par navigateur', async ({ page }) => {
    const calls: string[] = [];
    await mock(page, calls);
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    await expect(page.locator('[data-views]')).toHaveText('3 vues');
    await page.reload();
    await expect(page.locator('[data-views]')).toHaveText('3 vues');
    expect(calls.filter((c) => c === 'POST /view')).toHaveLength(1);
  });

  test('le propriétaire (?proprietaire=1) ne compte jamais de vue', async ({ page }) => {
    const calls: string[] = [];
    await mock(page, calls);
    await page.goto('/articles/quest-ce-quun-agent-ia/?proprietaire=1');
    await expect(page.locator('[data-views]')).toHaveText('3 vues');
    await page.goto('/articles/quest-ce-quun-agent-ia/');
    expect(calls.filter((c) => c === 'POST /view')).toHaveLength(0);
  });
});
