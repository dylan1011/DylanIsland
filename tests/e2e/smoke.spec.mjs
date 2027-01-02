import { test, expect } from '@playwright/test';

// Set E2E_OFFLINE_FONTS=1 on machines without internet (fonts fall back to system fonts).
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
    localStorage.setItem('dylan-island-v1', JSON.stringify({ tm: 'day', wx: 'clear', skyTip: 1 }));
  });
  if (process.env.E2E_OFFLINE_FONTS) {
    await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
  }
});

test('island boots with security headers, no JS errors and no CSP violations', async ({ page }) => {
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  const res = await page.goto('/');
  const h = res.headers();
  expect(h['content-security-policy']).toContain("script-src 'self'");
  expect(h['x-frame-options']).toBe('DENY');
  expect(h['x-content-type-options']).toBe('nosniff');
  await expect.poll(() => page.evaluate(() => window.__islandBooted === true)).toBe(true);
  // The portfolio page is the landing view; "Visit my island" goes to #island and opens the how-to-play guide.
  await expect(page.locator('#site')).toBeVisible();
  await page.click('#site #toIsland');
  await expect(page.locator('#welcome')).toBeVisible();
  await expect(page.locator('#welCtl')).toContainText(/Joystick|W A S D/);
  await page.click('#welPlay');
  await expect(page.locator('#welcome')).toBeHidden();
  await page.waitForTimeout(800);
  expect(await page.evaluate(() => window.__csp)).toEqual([]);
  expect(errors).toEqual([]);
});

test('sound panel: music and effects can be switched off and a track picked', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.__islandBooted === true)).toBe(true);
  await page.click('#site #toIsland');
  await page.click('#welPlay');
  await page.click('#bSound');
  await expect(page.locator('#audov')).toBeVisible();
  await page.click('[data-trk="piano"]');
  await page.click('[data-mus="0"]');
  await page.click('[data-snd="0"]');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('dylan-island-v1')));
  expect(saved.track).toBe('piano');
  expect(saved.music).toBe(false);
  expect(saved.sound).toBe(false);
});

// The portfolio page lives in a shadow root on #site. Playwright CSS locators reach inside it;
// inSite runs fn(host, arg) in the page, and fn reads host.shadowRoot.
const inSite = (page, fn, arg) => page.locator('#site').evaluate(fn, arg);
const shown = (page, sel) => inSite(page, (h, s) => [...h.shadowRoot.querySelectorAll(s)].filter((e) => e.offsetParent !== null).length, sel);
const ready = async (page) => {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.__islandBooted === true)).toBe(true);
  await expect(page.locator('#site')).toBeVisible();
};

test('portfolio: content, theme is saved, project details open with a live demo', async ({ page }) => {
  await ready(page);
  const site = page.locator('#site');
  await expect(site.locator('h1')).toHaveText('Dylan Butelho');
  await expect(site.locator('#jobGrid')).toContainText('iConsult Collaborative');
  await expect(site.locator('#jobGrid')).toContainText('Vervali Systems');
  // Work cards show only the role and the company.
  await expect(site.locator('#jobGrid li')).toHaveCount(0);
  await expect(site.locator('.ribbon .r1')).toBeAttached();

  await site.locator('#themeBtn').click();
  await expect(site).toHaveAttribute('data-mode', 'dark');
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('dylan-qv-v1')).theme)).toBe('dark');
  await page.reload();
  await expect.poll(() => page.evaluate(() => document.getElementById('site').getAttribute('data-mode'))).toBe('dark');

  // LedgerBull is the first card, so it shows at every screen width.
  await site.locator('[data-demo="ledgerbull"]').click();
  await expect(site.locator('#drawer')).toBeVisible();
  await expect(site.locator('#dTitle')).toHaveText('LedgerBull');
  await expect.poll(() => inSite(page, (h) => { const d = h.shadowRoot.getElementById('dDemo'); return !!(d && d.shadowRoot && d.shadowRoot.childElementCount); })).toBe(true);
  await page.keyboard.press('Escape');
  await expect(site.locator('#drawer')).toBeHidden();
  await expect(site).toBeVisible();
});

test('hero: "Visit my island" has the pointing arrow and opens the island', async ({ page }) => {
  await ready(page);
  const btn = page.locator('#site #heroIsland');
  await expect(btn).toHaveText(/Visit my island/);
  await expect(page.locator('#site .isl-go .isl-arrow')).toBeVisible();
  await btn.click();
  await expect(page).toHaveURL(/#island$/);
  await expect(page.locator('#site')).toBeHidden();
  await expect(page.locator('#welcome')).toBeVisible();
});

test('portfolio: LedgerBull is shipped and links to its live site', async ({ page }) => {
  await ready(page);
  const card = page.locator('#site .pc', { hasText: 'LedgerBull' });
  await expect(card).toContainText('Shipped');
  await expect(card.locator('a[href="https://ledgerbull.vercel.app/"]')).toHaveCount(1);
  expect(await page.locator('#site').textContent()).not.toMatch(/reconcil/i);
});

test('portfolio: each card section shows its first row, View more shows the rest', async ({ page }) => {
  await ready(page);
  for (const [grid, card] of [['#pgrid', '.pc'], ['#skillGrid', '.key'], ['#hows', '.how']]) {
    const tops = await inSite(page, (h, a) => [...h.shadowRoot.querySelectorAll(a.g + ' > ' + a.c)].filter((e) => e.offsetParent !== null).map((e) => e.offsetTop), { g: grid, c: card });
    expect(new Set(tops).size, `${grid} shows one row`).toBe(1);
    const total = await inSite(page, (h, a) => h.shadowRoot.querySelectorAll(a.g + ' > ' + a.c).length, { g: grid, c: card });
    const btn = page.locator(`#site button[aria-controls="${grid.slice(1)}"]`);
    if (tops.length === total) { await expect(btn).toBeHidden(); continue; }
    await expect(btn).toHaveAttribute('aria-expanded', 'false');
    await btn.click();
    expect(await shown(page, `${grid} > ${card}`)).toBe(total);
    await expect(btn).toHaveText(/View less/);
    await btn.click();
    expect(await shown(page, `${grid} > ${card}`)).toBe(tops.length);
  }
});

test('portfolio: command palette opens with Ctrl+K and jumps to a project', async ({ page }) => {
  await ready(page);
  await page.keyboard.press('Control+k');
  const pal = page.locator('#site #pal');
  await expect(pal).toBeVisible();
  await page.keyboard.type('ledger');
  await page.keyboard.press('Enter');
  await expect(pal).toBeHidden();
  await expect(page.locator('#site #dTitle')).toHaveText('LedgerBull');
  // Tab stays inside the open panel.
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
  expect(await inSite(page, (h) => h.shadowRoot.getElementById('drawer').contains(h.shadowRoot.activeElement))).toBe(true);
});

test('portfolio: no sideways scroll, and How I work steps scroll inside their dialog', async ({ page }) => {
  await ready(page);
  expect(await page.evaluate(() => { const h = document.getElementById('site'); return h.scrollWidth - h.clientWidth; })).toBeLessThanOrEqual(1);
  await page.locator('#site #walk').click();
  const wf = page.locator('#site #wf');
  await expect(wf).toBeVisible();
  // The page behind the dialog does not scroll while it is open.
  await expect.poll(() => page.evaluate(() => document.getElementById('site').style.overflow)).toBe('hidden');
  const fits = await inSite(page, (h) => { const o = h.shadowRoot.getElementById('wf'); return o.scrollHeight <= o.clientHeight + 1 || window.getComputedStyle(o).overflowY === 'auto'; });
  expect(fits).toBe(true);
  await page.keyboard.press('Escape');
  await expect(wf).toBeHidden();
  await expect.poll(() => page.evaluate(() => document.getElementById('site').style.overflow)).toBe('');
});

test('text resume works without the 3D engine', async ({ page }) => {
  await page.goto('/?static=1');
  await expect(page.locator('html')).toHaveClass(/static-mode/);
  await expect(page.locator('#resume h1')).toHaveText('Dylan Clement Butelho');
  await expect(page.locator('#resume h2')).toHaveCount(7);
  expect(await page.evaluate(() => window.__islandBooted)).toBeFalsy();
  await expect(page.locator('#site')).toBeHidden();
  await page.goto('/resume');
  await expect(page).toHaveURL(/static=1/);
});

test('health check and 404 page', async ({ request, page }) => {
  const health = await request.get('/api/health');
  expect(health.ok()).toBeTruthy();
  expect((await health.json()).status).toBe('ok');
  const res = await page.goto('/this-page-does-not-exist');
  expect(res.status()).toBe(404);
  await expect(page.locator('h1')).toHaveText('Lost at sea');
});

test('wardrobe: option rows lay out with no overlapping buttons', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => page.evaluate(() => window.__islandBooted === true)).toBe(true);
  await page.click('#site #toIsland');
  await page.click('#welPlay');
  await page.click('#bWard');
  await expect(page.locator('#wardrobe')).toBeVisible();
  const overlaps = await page.evaluate(() => {
    const r = [...document.querySelectorAll('#wOpts button')].map((b) => b.getBoundingClientRect());
    let n = 0;
    for (let i = 0; i < r.length; i++) for (let j = i + 1; j < r.length; j++) {
      const a = r[i], b = r[j];
      if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) n++;
    }
    return n;
  });
  expect(overlaps).toBe(0);
  await page.click('#wOpts [data-k="sh"][data-v="1"]');
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('dylan-island-v1')));
  expect(saved.look.sh).toBe(1);
});
