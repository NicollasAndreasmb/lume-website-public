import { expect, test } from '@playwright/test';

test.describe('tema', () => {
  test('automático segue o sistema', async ({ page, browserName }) => {
    // No Firefox deste ambiente, emulateMedia não altera prefers-color-scheme;
    // o mesmo comportamento é verificado abaixo pela preferência nativa do sistema.
    test.skip(browserName === 'firefox', 'coberto pelo teste com ui.systemUsesDarkTheme');
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveClass(/dark/);
    await page.emulateMedia({ colorScheme: 'light' });
    await expect(page.locator('html')).not.toHaveClass(/dark/);
  });

  test('escolha manual persiste e é aplicada antes da primeira pintura', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.getByRole('button', { name: 'Tema escuro' }).click();
    await expect(page.locator('html')).toHaveClass(/dark/);

    await page.addInitScript(() => {
      document.addEventListener('DOMContentLoaded', () => {
        (window as unknown as { classAtDomReady: string }).classAtDomReady = document.documentElement.className;
      });
    });
    await page.reload();
    const classAtDomReady = await page.evaluate(() => (window as unknown as { classAtDomReady: string }).classAtDomReady);
    expect(classAtDomReady).toContain('dark');
    await expect(page.getByRole('button', { name: 'Tema escuro' })).toHaveAttribute('aria-pressed', 'true');
  });
});

test('tema automático no Firefox segue a preferência nativa do sistema', async ({ playwright, browserName, baseURL }) => {
  test.skip(browserName !== 'firefox', 'só Firefox (no Chromium, coberto por emulateMedia)');
  // Lança dois Firefox próprios (~15 s isolado); com os demais workers em paralelo,
  // o limite padrão de 30 s estourava sem relação com o comportamento testado.
  test.setTimeout(60_000);
  for (const [dark, expected] of [[1, 'dark'], [0, 'light']] as const) {
    const browser = await playwright.firefox.launch({ firefoxUserPrefs: { 'ui.systemUsesDarkTheme': dark } });
    const page = await browser.newPage();
    await page.goto(baseURL + '/');
    await expect(page.locator('html')).toHaveClass(new RegExp(expected));
    await browser.close();
  }
});

test('ficha da home: ao fim da animação, as cinco fontes ficam riscadas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/', { waitUntil: 'networkidle' });
  const strikes = page.locator('figure ul li > span[aria-hidden="true"]');
  await expect(strikes).toHaveCount(5);
  // Última fonte começa em 900 + 4*220 ms e dura 500 ms.
  await expect
    .poll(() => strikes.evaluateAll(els => els.map(el => el.getBoundingClientRect().width > 10)), { timeout: 5000 })
    .toEqual([true, true, true, true, true]);
});

test.describe('reduced motion', () => {
  test('conteúdo animado aparece no estado final e a tela do produto não gira', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    await expect(page.locator('#hero-title')).toBeVisible();
    const heroOpacity = await page.locator('#hero-title').evaluate(el => Number(getComputedStyle(el).opacity));
    expect(heroOpacity).toBe(1);
    const transform = await page
      .getByRole('img', { name: /Perfil de um paciente fictício/ })
      .evaluate(img => getComputedStyle(img.parentElement!.parentElement!).transform);
    expect(transform === 'none' || !/matrix3d/.test(transform)).toBe(true);
  });
});

test.describe('navegação multipáginas', () => {
  const ROUTES = [
    { label: 'Funcionalidades', path: '/funcionalidades', heading: /O que a equipe encontra/ },
    { label: 'Demonstração', path: '/demonstracao', heading: /Conheça as telas/ },
    { label: 'Para clínicas', path: '/para-clinicas', heading: /Como a sua clínica/ },
    { label: 'Sobre', path: '/sobre', heading: /histórico de um paciente/ },
    { label: 'Dúvidas', path: '/duvidas', heading: /Perguntas que/ },
  ];

  test('cabeçalho leva a cada página e marca a página atual', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: 'Principal', exact: true });
    for (const route of ROUTES) {
      await nav.getByRole('link', { name: route.label }).click();
      await expect(page).toHaveURL(new RegExp(`${route.path}$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(route.heading);
      await expect(nav.getByRole('link', { name: route.label })).toHaveAttribute('aria-current', 'page');
    }
    await page.getByRole('banner').getByRole('link', { name: 'Contato', exact: true }).click();
    await expect(page).toHaveURL(/\/contato$/);
  });

  test('menu móvel abre, prende o foco, fecha com Esc e navega', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/', { waitUntil: 'networkidle' });
    const toggle = page.getByRole('button', { name: 'Abrir menu' });
    await toggle.click();
    const menu = page.locator('#mobile-menu');
    await expect(menu).toBeVisible();
    await expect(menu.getByRole('link').first()).toBeFocused();

    // Shift+Tab a partir do primeiro link vai para o botão de fechar; Tab de novo volta ao menu.
    await page.keyboard.press('Shift+Tab');
    await expect(page.getByRole('button', { name: 'Fechar menu' })).toBeFocused();
    await page.keyboard.press('Shift+Tab');
    await expect(menu.getByRole('button', { name: /Tema automático/ })).toBeFocused();

    await page.keyboard.press('Escape');
    await expect(menu).toBeHidden();
    await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeFocused();

    await page.getByRole('button', { name: 'Abrir menu' }).click();
    await menu.getByRole('link', { name: /Para clínicas/ }).click();
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/\/para-clinicas$/);
  });

  test('link para pular ao conteúdo é o primeiro foco', async ({ page }) => {
    await page.goto('/');
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: 'Pular para o conteúdo' })).toBeFocused();
  });

  test('funcionalidades: navegação por frente marca a seção visível', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/funcionalidades', { waitUntil: 'networkidle' });
    const nav = page.getByRole('navigation', { name: 'Frentes do produto' });
    await nav.getByRole('link', { name: /Evolução/ }).click();
    await expect(page).toHaveURL(/#evolucao$/);
    await expect(nav.getByRole('link', { name: /Evolução/ })).toHaveAttribute('aria-current', 'location');
  });
});

test.describe('demonstração — indicadores das telas', () => {
  const activeImage = (page: import('@playwright/test').Page) => page.getByRole('tabpanel').locator('img:not([aria-hidden="true"])');

  test('mouse: passar sobre o indicador troca a tela sem clicar', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demonstracao', { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tab');
    await expect(tabs).toHaveCount(6);
    await tabs.nth(2).hover();
    await expect(tabs.nth(2)).toHaveAttribute('aria-selected', 'true');
    await expect(activeImage(page)).toHaveAttribute('src', /perfil-objetivos/);
    await expect(page.getByRole('heading', { level: 2, name: /a partir do paciente/ })).toBeVisible();
    await tabs.nth(4).click();
    await expect(tabs.nth(4)).toHaveAttribute('aria-selected', 'true');
    await expect(activeImage(page)).toHaveAttribute('src', /agenda/);
  });

  test('teclado: foco e setas selecionam; destaques por letra', async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto('/demonstracao', { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tab');
    await tabs.first().focus();
    await page.keyboard.press('ArrowRight');
    await expect(tabs.nth(1)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(1)).toBeFocused();
    await expect(activeImage(page)).toHaveAttribute('src', /pacientes/);
    await page.keyboard.press('End');
    await expect(tabs.nth(5)).toHaveAttribute('aria-selected', 'true');
    await expect(tabs.nth(5)).toHaveAccessibleName('06 — Relatórios');
    const hotspot = page.getByRole('button', { name: 'Destaque A: Paciente e período' });
    // Os destaques acabaram de ser recriados (pop-in) e o foco pode ter iniciado uma
    // rolagem suave: sob carga, o Firefox às vezes clicava numa posição já desatualizada.
    await hotspot.evaluate(async el => {
      await Promise.all(el.getAnimations().map(animation => animation.finished));
      const frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
      for (let y = -1; y !== window.scrollY; await frame()) y = window.scrollY;
    });
    await hotspot.click();
    await expect(hotspot).toHaveAttribute('aria-pressed', 'true');
  });
});

test.describe('demonstração em dispositivo touch', () => {
  // O Firefox do Playwright não emula isMobile; o toque é coberto no Chromium.
  test.skip(({ browserName }) => browserName === 'firefox', 'isMobile não suportado no Firefox');
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test('tocar no indicador seleciona a tela', async ({ page }) => {
    await page.goto('/demonstracao', { waitUntil: 'networkidle' });
    const tabs = page.getByRole('tab');
    await tabs.nth(3).tap();
    await expect(tabs.nth(3)).toHaveAttribute('aria-selected', 'true');
    await expect(page.getByRole('tabpanel').locator('img:not([aria-hidden="true"])')).toHaveAttribute('src', /registro-atendimento/);
    const box = await tabs.nth(3).boundingBox();
    expect(box!.width).toBeGreaterThanOrEqual(44);
    expect(box!.height).toBeGreaterThanOrEqual(44);
  });

  test('tocar num destaque fixa; tocar de novo desfixa', async ({ page }) => {
    await page.goto('/demonstracao', { waitUntil: 'networkidle' });
    const hotspot = page.getByRole('button', { name: /^Destaque A:/ });
    await hotspot.tap();
    await expect(hotspot).toHaveAttribute('aria-pressed', 'true');
    await hotspot.tap();
    await expect(hotspot).toHaveAttribute('aria-pressed', 'false');
  });
});

test.describe('acesso ao sistema', () => {
  test('leva ao login do SaaS e aproveita só o slug do link da clínica', async ({ page }) => {
    await page.goto('/entrar', { waitUntil: 'networkidle' });
    const loginLink = page.getByRole('link', { name: 'Ir para o login' });
    const saasUrl = (await loginLink.getAttribute('href'))!;
    expect(saasUrl).toMatch(/^https:\/\//);

    await page.getByLabel(/Tem o link da sua clínica/).fill('não é um link');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page.locator('#clinic-link-error')).toContainText('Não reconhecemos');

    await page.route(`${new URL(saasUrl).origin}/**`, route => route.fulfill({ status: 200, contentType: 'text/html', body: '<title>SaaS simulado</title>' }));
    await page.getByLabel(/Tem o link da sua clínica/).fill('https://outro-site.example/c/Clinica-Exemplo');
    await page.getByRole('button', { name: 'Continuar' }).click();
    await expect(page).toHaveURL(`${new URL(saasUrl).origin}/c/clinica-exemplo`);
  });
});

test.describe('formulário de contato', () => {
  // O servidor de testes roda sem provedor de e-mail. Para exercitar o
  // formulário liberado, simula só a consulta GET /api/contact como
  // configurada; o POST continua indo ao servidor real, salvo quando o teste
  // o intercepta explicitamente.
  async function simulateConfigured(page: import('@playwright/test').Page) {
    await page.route('**/api/contact', route =>
      route.request().method() === 'GET'
        ? route.fulfill({ status: 200, contentType: 'application/json', body: '{"configured":true}' })
        : route.fallback(),
    );
  }

  test('valida no navegador e foca o primeiro campo com erro', async ({ page }) => {
    await simulateConfigured(page);
    await page.goto('/contato', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
    await page.getByRole('button', { name: 'Enviar mensagem' }).click();
    await expect(page.getByLabel('Nome', { exact: true })).toBeFocused();
    await expect(page.getByLabel('Nome', { exact: true })).toHaveAttribute('aria-invalid', 'true');
    await expect(page.locator('#contact-email-error')).toHaveText('Informe um e-mail válido.');
    await expect(page.locator('#contact-consent-error')).toBeVisible();
  });

  async function fillValid(page: import('@playwright/test').Page) {
    await page.getByLabel('Nome', { exact: true }).fill('Pessoa Teste');
    await page.getByLabel('E-mail corporativo').fill('pessoa@example.com');
    await page.getByLabel('Telefone').fill('11987654321');
    await page.getByLabel('Nome da clínica').fill('Clínica Exemplo');
    await page.getByLabel('Cidade').fill('Cidade Exemplo');
    await page.getByLabel('Estado').selectOption('SP');
    await page.getByLabel('Quantidade de profissionais').selectOption('1 a 5');
    await page.getByLabel('Interesse').selectOption('Conhecer a plataforma');
    await page.getByLabel('Mensagem').fill('Gostaria de conhecer a plataforma.');
    await page.getByLabel(/Autorizo o uso/).check();
  }

  test('sem provedor configurado, mostra a indisponibilidade no lugar do formulário', async ({ page, request }) => {
    // O servidor real informa só o booleano, sem cache.
    const status = await request.get('/api/contact');
    expect(status.status()).toBe(200);
    expect(status.headers()['cache-control']).toBe('no-store');
    expect(await status.json()).toEqual({ configured: false });

    await page.goto('/contato', { waitUntil: 'networkidle' });
    const panel = page.getByRole('region', { name: 'O envio de mensagens ainda não está disponível' });
    await expect(panel).toBeVisible();
    await expect(panel.getByRole('heading', { level: 2 })).toHaveText('O envio de mensagens ainda não está disponível');
    // Nenhum campo para preencher nem botão de envio.
    await expect(page.locator('form')).toHaveCount(0);
    await expect(page.locator('input, select, textarea')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toHaveCount(0);
    await expect(page.getByText('Mensagem enviada')).toHaveCount(0);
    // A página não promete resposta nem próximos passos de um envio.
    await expect(page.getByText('Envie uma mensagem.')).toHaveCount(0);
    await expect(page.getByText('Depois do envio')).toHaveCount(0);
    await expect(page.getByText('O contato por este site ainda não está disponível.')).toBeVisible();
    // Caminhos alternativos no próprio site.
    const links = panel.getByRole('link');
    await expect(links).toHaveCount(3);
    await panel.getByRole('link', { name: 'Ver as telas do sistema' }).click();
    await expect(page).toHaveURL(/\/demonstracao$/);
  });

  test('se o envio deixar de estar configurado após o carregamento, o 503 vira aviso e nunca sucesso', async ({ page }) => {
    // Página carregada como configurada; o POST real responde 503 not_configured.
    await simulateConfigured(page);
    await page.goto('/contato', { waitUntil: 'networkidle' });
    await expect(page.locator('#contact-unavailable')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
    await fillValid(page);
    await page.waitForTimeout(3200);
    const [response] = await Promise.all([
      page.waitForResponse(r => r.url().endsWith('/api/contact') && r.request().method() === 'POST'),
      page.getByRole('button', { name: 'Enviar mensagem' }).click(),
    ]);
    expect(response.status()).toBe(503);
    expect(await response.json()).toMatchObject({ ok: false, error: 'not_configured' });
    await expect(page.locator('form [role="alert"]')).toContainText('ainda não está disponível');
    await expect(page.getByText('Mensagem enviada')).toHaveCount(0);
  });

  test('mostra sucesso somente quando o servidor confirma o envio', async ({ page }) => {
    await page.route('**/api/contact', route =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: route.request().method() === 'GET' ? '{"configured":true}' : '{"ok":true}',
      }),
    );
    await page.goto('/contato', { waitUntil: 'networkidle' });
    await expect(page.getByRole('button', { name: 'Enviar mensagem' })).toBeEnabled();
    await fillValid(page);
    await page.getByRole('button', { name: 'Enviar mensagem' }).click();
    await expect(page.getByRole('heading', { name: 'Mensagem enviada' })).toBeFocused();
  });

  test('o campo antispam não é alcançável nem visível', async ({ page }) => {
    await simulateConfigured(page);
    await page.goto('/contato', { waitUntil: 'networkidle' });
    const honeypot = page.locator('#contact-website');
    await expect(honeypot).toHaveAttribute('tabindex', '-1');
    const box = await honeypot.boundingBox();
    expect(box === null || box.x + box.width <= 0).toBe(true);
  });
});

test('dúvidas: acordeão abre por teclado', async ({ page }) => {
  await page.goto('/duvidas', { waitUntil: 'networkidle' });
  const first = page.locator('details').first();
  await first.locator('summary').focus();
  await page.keyboard.press('Enter');
  await expect(first).toHaveAttribute('open', '');
  await expect(first.getByText(/As decisões clínicas e pedagógicas/)).toBeVisible();
});
