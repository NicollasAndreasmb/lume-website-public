import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/funcionalidades', '/demonstracao', '/para-clinicas', '/sobre', '/duvidas', '/contato', '/entrar'];
const WIDTHS = [320, 360, 375, 390, 430, 768, 820, 1024, 1280, 1440, 1920, 2560];

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 500) {
      window.scrollTo(0, y);
      await new Promise(resolve => setTimeout(resolve, 30));
    }
    window.scrollTo(0, 0);
  });
}

// Uma página por teste, todas as larguras no mesmo teste (reaproveita a aba).
for (const path of PAGES) {
  test(`sem rolagem horizontal nem texto cortado: ${path}`, async ({ page }) => {
    test.setTimeout(120_000); // 12 navegações por teste; o Firefox headless é mais lento
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(path);
      await scrollThrough(page);
      const result = await page.evaluate(() => {
        const viewport = document.documentElement.clientWidth;
        const insideScroller = (element: Element) => {
          for (let parent = element.parentElement; parent; parent = parent.parentElement) {
            const style = getComputedStyle(parent);
            if (['auto', 'scroll', 'hidden', 'clip'].includes(style.overflowX)) return true;
          }
          return false;
        };
        const offenders = [...document.querySelectorAll('body *')]
          .filter(element => {
            const rect = element.getBoundingClientRect();
            return rect.width > 0 && rect.right > viewport + 1 && !insideScroller(element);
          })
          .map(element => `${element.tagName.toLowerCase()}.${String(element.className).slice(0, 40)}`);
        // Títulos e botões não podem ter texto transbordando a própria caixa.
        const clipped = [...document.querySelectorAll('h1, h2, h3, a, button')]
          .filter(element => {
            const el = element as HTMLElement;
            return el.offsetParent !== null && el.clientWidth > 1 && el.scrollWidth > el.clientWidth + 2 && getComputedStyle(el).overflow !== 'visible';
          })
          .map(element => element.textContent?.trim().slice(0, 40));
        return { scrollWidth: document.documentElement.scrollWidth, viewport, offenders: offenders.slice(0, 5), clipped: clipped.slice(0, 5) };
      });
      expect(result.offenders, `${path} @ ${width}px`).toEqual([]);
      expect(result.clipped, `${path} @ ${width}px`).toEqual([]);
      expect(result.scrollWidth, `${path} @ ${width}px`).toBeLessThanOrEqual(result.viewport);
    }
  });
}

for (const path of PAGES) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`acessibilidade (axe) ${path} — tema ${colorScheme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme, reducedMotion: 'reduce' });
      await page.goto(path);
      await scrollThrough(page);
      await page.waitForTimeout(400);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice']).analyze();
      const violations = results.violations.map(v => `${v.id} (${v.impact}): ${v.nodes.map(n => n.target.join(' ')).slice(0, 3).join(' | ')}`);
      expect(violations).toEqual([]);
    });
  }
}

test('metadados próprios por página', async ({ page }) => {
  const titles = new Set<string>();
  for (const path of PAGES) {
    await page.goto(path);
    const title = await page.title();
    expect(title, path).toMatch(/L\.U\.M\.E\./);
    titles.add(title);
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR');
    await expect(page.locator('h1'), path).toHaveCount(1);
    const canonical = await page.locator('link[rel="canonical"]').getAttribute('href');
    expect(new URL(canonical!).pathname.replace(/\/$/, '') || '/', path).toBe(path);
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute('content', new RegExp(`${path === '/' ? '/?' : path}$`));
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', /opengraph-image/);
    expect(await page.locator('meta[name="description"]').getAttribute('content'), path).toBeTruthy();
  }
  expect(titles.size).toBe(PAGES.length);
});

test('SEO: arquivos públicos, sitemap, 404 e dados estruturados', async ({ page, request }) => {
  expect((await request.get('/opengraph-image')).status()).toBe(200);
  // Ícones da aba vêm da convenção de arquivos do Next (src/app/favicon.ico,
  // icon.png, apple-icon.png): os três precisam estar declarados e responder 200.
  await page.goto('/');
  const icons = await page.locator('link[rel~="icon"], link[rel="apple-touch-icon"]').evaluateAll(links =>
    links.map(link => (link as HTMLLinkElement).href),
  );
  for (const name of ['favicon.ico', 'icon', 'apple-icon']) {
    expect(icons.some(href => new URL(href).pathname.startsWith(`/${name}`)), name).toBe(true);
  }
  for (const href of icons) expect((await request.get(href)).status(), href).toBe(200);
  const favicon = await request.get('/favicon.ico');
  expect(favicon.status()).toBe(200);
  expect(favicon.headers()['content-type']).toContain('image/');
  expect(await (await request.get('/robots.txt')).text()).toContain('Sitemap:');
  const sitemap = await (await request.get('/sitemap.xml')).text();
  for (const path of PAGES.slice(1)) expect(sitemap).toContain(path);

  const missing = await request.get('/pagina-inexistente');
  expect(missing.status()).toBe(404);
  expect(await missing.text()).not.toContain('rel="canonical"');

  await page.goto('/duvidas');
  const jsonLd = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent())!);
  expect(jsonLd['@type']).toBe('FAQPage');
  expect(jsonLd.mainEntity.length).toBeGreaterThan(5);
});

test('nenhuma imagem quebrada nem referência à marca excluída', async ({ page, request }) => {
  const failed: string[] = [];
  page.on('response', response => {
    const type = response.request().resourceType();
    if (response.status() >= 400 && (type === 'image' || type === 'stylesheet' || type === 'font')) failed.push(`${response.status()} ${response.url()}`);
  });
  for (const path of PAGES) {
    // O HTML servido não cita a marca gráfica (o logo funciona sem ela).
    expect(await (await request.get(path)).text(), path).not.toContain('lume-bulb');
    await page.goto(path, { waitUntil: 'networkidle' });
    await scrollThrough(page);
    await page.waitForLoadState('networkidle');
    const broken = await page.evaluate(() =>
      [...document.images].filter(img => img.currentSrc && img.complete && img.naturalWidth === 0).map(img => img.currentSrc),
    );
    expect(broken, path).toEqual([]);
    // Nem o DOM após a hidratação (img, srcset, preload) aponta para a marca.
    const brandRefs = await page.evaluate(() =>
      [...document.querySelectorAll('img, link, source')]
        .flatMap(el => ['src', 'srcset', 'href', 'imagesrcset'].map(attr => el.getAttribute(attr) ?? ''))
        .filter(url => url.includes('lume-bulb') || url.includes('%2Fbrand%2F') || url.includes('/brand/')),
    );
    expect(brandRefs, path).toEqual([]);
  }
  // Ícones (favicon, icon, apple-icon): ver o teste de SEO.
  expect(failed).toEqual([]);
});

for (const viewport of [{ width: 390, height: 844 }, { width: 1280, height: 800 }]) {
  for (const colorScheme of ['light', 'dark'] as const) {
    test(`logo íntegro sem a marca gráfica — ${viewport.width}px, tema ${colorScheme}`, async ({ page }) => {
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme });
      await page.goto('/sobre');
      const header = page.getByRole('banner');
      const logo = header.getByRole('link', { name: 'L.U.M.E., página inicial' });
      await expect(logo).toBeVisible();
      await expect(logo).toHaveAttribute('href', '/');
      await expect(logo.getByText('L.U.M.E.', { exact: true })).toBeVisible();
      // Fallback textual: nenhuma imagem dentro do logo, nem quebrada no cabeçalho.
      await expect(logo.locator('img')).toHaveCount(0);
      const brokenInHeader = await header.locator('img').evaluateAll(imgs =>
        imgs.filter(img => !(img as HTMLImageElement).complete || (img as HTMLImageElement).naturalWidth === 0).length,
      );
      expect(brokenInHeader).toBe(0);
      // Alinhado ao centro da barra, com a mesma altura de antes (36px).
      const [logoBox, barBox] = await Promise.all([logo.boundingBox(), header.locator('> div').first().boundingBox()]);
      expect(logoBox!.height).toBeGreaterThanOrEqual(36);
      expect(Math.abs(logoBox!.y + logoBox!.height / 2 - (barBox!.y + barBox!.height / 2))).toBeLessThanOrEqual(1);
      expect(logoBox!.x).toBeGreaterThanOrEqual(barBox!.x);
      // Texto legível: cor do nome diferente do fundo do cabeçalho/página.
      const colors = await logo.evaluate(el => ({ text: getComputedStyle(el).color, bg: getComputedStyle(document.body).backgroundColor }));
      expect(colors.text).not.toBe(colors.bg);
      await logo.click();
      await expect(page).toHaveURL(/\/$/);
    });
  }
}

// Enquanto o envio pelo site não está disponível, nenhuma chamada pode prometer
// atendimento ou resposta, mas o caminho até /contato continua em toda página.
test('chamadas de contato: link preservado, rótulo neutro e nenhuma promessa de resposta', async ({ request }) => {
  const NEUTRAL_LABELS = new Set(['Contato', 'Informações de contato']);
  const PROMISES = [/responde(?:rá)? pelo e.?mail/i, /retornaremos/i, /Solicitar uma apresentação/i, /Começar pela conversa/i, /Vamos conversar/i, /depois do contato/i, /Falar com a equipe/i];
  // Lê o HTML servido, sem abrir o navegador: ele já traz cabeçalho, corpo e
  // rodapé, as respostas recolhidas (<details>), os metadados (descrição, Open
  // Graph, Twitter) e os dados estruturados do FAQ.
  for (const path of PAGES) {
    const response = await request.get(path);
    expect(response.status(), path).toBe(200);
    const html = await response.text();
    const labels = [...html.matchAll(/<a\b[^>]*\bhref="\/contato"[^>]*>([\s\S]*?)<\/a>/g)].map(([, inner]) =>
      inner.replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim(),
    );
    expect(labels.length, path).toBeGreaterThan(0);
    for (const label of labels) expect(NEUTRAL_LABELS.has(label), `${path}: "${label}"`).toBe(true);
    expect(html, path).toMatch(/<meta name="description" content="[^"]+"/);
    for (const promise of PROMISES) expect(html, `${path}: ${promise}`).not.toMatch(promise);
  }
});

test('cabeçalhos de segurança', async ({ request }) => {
  const headers = (await request.get('/')).headers();
  expect(headers['content-security-policy']).toContain("frame-ancestors 'none'");
  expect(headers['x-frame-options']).toBe('DENY');
  expect(headers['x-content-type-options']).toBe('nosniff');
  expect(headers['cross-origin-opener-policy']).toBe('same-origin');
  // includeSubDomains só depois dos pré-requisitos de docs/DEPLOY.md (seção HSTS).
  expect(headers['strict-transport-security']).toBe('max-age=63072000');
  expect(headers['x-powered-by']).toBeUndefined();
});

test('nenhuma violação de CSP nem erro no console ao navegar', async ({ page }) => {
  const problems: string[] = [];
  page.on('console', message => message.type() === 'error' && problems.push(message.text()));
  page.on('pageerror', error => problems.push(error.message));
  // Inclui pedidos que o navegador faz sozinho, como /favicon.ico.
  page.on('response', response => response.status() >= 400 && problems.push(`${response.status()} ${response.url()}`));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', event => console.error(`CSP: ${event.violatedDirective} ${event.blockedURI}`));
  });
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: 'networkidle' });
    await scrollThrough(page);
  }
  expect(problems).toEqual([]);
});

// Orientação paisagem, tablets e densidade de pixels alta, com toque.
const DEVICES = [
  { name: 'celular paisagem 844x390', viewport: { width: 844, height: 390 } },
  { name: 'celular grande paisagem 932x430', viewport: { width: 932, height: 430 } },
  { name: 'tablet retrato 820x1180', viewport: { width: 820, height: 1180 } },
  { name: 'tablet paisagem 1180x820', viewport: { width: 1180, height: 820 } },
  { name: 'celular 390x844 @3x', viewport: { width: 390, height: 844 }, deviceScaleFactor: 3 },
];

for (const device of DEVICES) {
  test.describe(`dispositivo: ${device.name}`, () => {
    test.skip(({ browserName }) => browserName === 'firefox', 'isMobile não suportado no Firefox');
    test.use({ viewport: device.viewport, deviceScaleFactor: device.deviceScaleFactor ?? 1, hasTouch: true, isMobile: true });

    test('todas as páginas: sem rolagem lateral, título proporcional e imagens sem distorção', async ({ page }) => {
      for (const path of PAGES) {
        await page.goto(path, { waitUntil: 'networkidle' });
        await scrollThrough(page);
        const r = await page.evaluate(() => {
          const h1 = document.querySelector('h1')!.getBoundingClientRect();
          const distorted = [...document.images]
            .filter(img => img.complete && img.naturalWidth > 0 && img.getBoundingClientRect().width > 40)
            .filter(img => {
              const fit = getComputedStyle(img).objectFit;
              if (fit === 'cover' || fit === 'contain') return false; // proporção preservada pelo object-fit
              const box = img.getBoundingClientRect();
              return Math.abs(box.width / box.height - img.naturalWidth / img.naturalHeight) > 0.02;
            })
            .map(img => img.currentSrc.slice(-40));
          return { scrollWidth: document.documentElement.scrollWidth, viewport: document.documentElement.clientWidth, h1Height: h1.height, vh: innerHeight, distorted };
        });
        expect(r.scrollWidth, path).toBeLessThanOrEqual(r.viewport);
        expect(r.h1Height, `${path}: título ocupa demais a tela`).toBeLessThanOrEqual(r.vh * 0.75);
        expect(r.distorted, path).toEqual([]);
      }
    });
  });
}

test.describe('áreas de toque', () => {
  test.skip(({ browserName }) => browserName === 'firefox', 'isMobile não suportado no Firefox');
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  // Controles com no mínimo 44x44 px. Exceção: os marcadores A/B/C sobre a captura,
  // que têm um equivalente maior na lista ao lado (WCAG 2.5.8, "equivalente").
  const SELECTOR = 'button, [role=tab], a[class*="rounded-full"], summary, input:not([type=checkbox]):not([tabindex="-1"]), select, textarea';
  const tooSmall = (page: Page) =>
    page.evaluate(
      sel =>
        [...document.querySelectorAll(sel)]
          .filter(el => {
            const r = el.getBoundingClientRect();
            return r.width > 0 && getComputedStyle(el).visibility !== 'hidden' && !el.getAttribute('aria-label')?.startsWith('Destaque') && (r.width < 44 || r.height < 44);
          })
          .map(el => `${(el.getAttribute('aria-label') || el.textContent || '').trim().slice(0, 30)} ${Math.round(el.getBoundingClientRect().width)}x${Math.round(el.getBoundingClientRect().height)}`),
      SELECTOR,
    );

  test('controles de todas as páginas e do menu móvel têm pelo menos 44 px', async ({ page }) => {
    for (const path of PAGES) {
      await page.goto(path, { waitUntil: 'networkidle' });
      await page.keyboard.press('Tab'); // torna visível o link "Pular para o conteúdo"
      expect(await tooSmall(page), path).toEqual([]);
    }
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Abrir menu' }).tap();
    await expect(page.locator('#mobile-menu')).toBeVisible();
    expect(await tooSmall(page), 'menu móvel').toEqual([]);
  });
});

test('teclado: todo elemento focado por Tab tem indicador de foco visível', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of PAGES) {
    await page.goto(path, { waitUntil: 'networkidle' });
    const invisible: string[] = [];
    for (let i = 0; i < 18; i++) {
      await page.keyboard.press('Tab');
      const info = await page.evaluate(() => {
        const el = document.activeElement as HTMLElement | null;
        if (!el || el === document.body) return null;
        const cs = getComputedStyle(el);
        const visible = (cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0) || cs.boxShadow !== 'none';
        return { visible, label: (el.getAttribute('aria-label') || el.textContent || el.tagName).trim().slice(0, 30) };
      });
      if (info && !info.visible) invisible.push(info.label);
    }
    expect(invisible, path).toEqual([]);
  }
});
