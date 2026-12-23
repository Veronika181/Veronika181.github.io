import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SITE_URL = 'https://veronika181.github.io/';

test.describe('Page basics', () => {
  test('loads without console errors', async ({ page }) => {
    const errors = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => msg.type() === 'error' && errors.push(msg.text()));

    await page.goto('/');

    await expect(page).toHaveTitle(/QA Engineer/);
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('QA Engineer');
    // Google Fonts may be blocked offline – ignore network errors from third parties.
    expect(errors.filter((e) => !e.includes('fonts.g'))).toEqual([]);
  });

  test('has absolute canonical and social preview metadata', async ({ page }) => {
    await page.goto('/');

    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', SITE_URL);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute('content', `${SITE_URL}images/og-image.jpg`);
    await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /.{50,}/);
  });
});

test.describe('Czech version', () => {
  test('is built from the current English page', () => {
    const script = fileURLToPath(new URL('../../../scripts/build-cs.mjs', import.meta.url));
    expect(execFileSync(process.execPath, [script, '--check'], { encoding: 'utf8' })).toContain('up to date');
  });

  test('language switch leads to Czech and back', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('link', { name: 'CZ, Czech version' }).click();
    await expect(page).toHaveURL(/\/cs\/$/);
    await expect(page.locator('html')).toHaveAttribute('lang', 'cs');

    await page.getByRole('link', { name: 'EN, anglická verze' }).click();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  });
});

test.describe('Links and assets', () => {
  test('every local link, image and the manifest exists', async ({ page, request }) => {
    await page.goto('/');

    const urls = await page.evaluate(() => {
      const attrs = [
        ...[...document.querySelectorAll('a[href]')].map((a) => a.getAttribute('href')),
        ...[...document.querySelectorAll('img[src]')].map((i) => i.getAttribute('src')),
        ...[...document.querySelectorAll('link[rel="manifest"], link[rel="icon"], link[rel="stylesheet"]')].map((l) => l.getAttribute('href')),
      ];
      return [...new Set(attrs.filter((u) => !/^(https?:|mailto:|tel:|#)/.test(u)))];
    });

    expect(urls.length).toBeGreaterThan(5);
    for (const url of urls) {
      const res = await request.get(url);
      expect.soft(res.status(), url).toBe(200);
    }
  });

  test('every in-page anchor points to an existing element', async ({ page }) => {
    await page.goto('/');

    const missing = await page.evaluate(() =>
      [...document.querySelectorAll('a[href^="#"]')]
        .map((a) => a.getAttribute('href'))
        .filter((h) => h.length > 1 && !document.querySelector(h)),
    );
    expect(missing).toEqual([]);
  });

  test('external links open safely in a new tab', async ({ page }) => {
    await page.goto('/');

    const unsafe = await page.evaluate(() =>
      [...document.querySelectorAll('a[target="_blank"]')]
        .filter((a) => !/noopener/.test(a.rel))
        .map((a) => a.href),
    );
    expect(unsafe).toEqual([]);
  });

  test('CV can be downloaded', async ({ page }) => {
    await page.goto('/');

    const [download] = await Promise.all([
      page.waitForEvent('download'),
      page.getByRole('link', { name: 'Download My CV' }).first().click(),
    ]);
    expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  });

  test('contact links use one consistent e-mail address', async ({ page }) => {
    await page.goto('/');

    const emails = await page.locator('a[href^="mailto:"]').evaluateAll((links) =>
      [...new Set(links.map((a) => a.getAttribute('href').replace('mailto:', '').split('?')[0]))],
    );
    expect(emails).toHaveLength(1);
  });
});

test.describe('Navigation', () => {
  test('desktop menu links scroll to their sections', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Desktop navigation only');
    await page.goto('/');

    for (const name of ['About', 'Work Experience', 'Skills', 'Selected Projects', 'Contact']) {
      const link = page.getByRole('link', { name, exact: true });
      const target = await link.getAttribute('href');
      await link.click();
      await expect(page).toHaveURL(new RegExp(`${target}$`));
      await expect(page.locator(target)).toBeInViewport();
    }
  });

  test('mobile menu opens, navigates and closes', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile navigation only');
    await page.goto('/');

    const toggle = page.getByRole('button', { name: 'Menu' });
    const menu = page.locator('#nav-menu');

    await expect(menu).toBeHidden();
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toBeVisible();

    await menu.getByRole('link', { name: 'Contact' }).click();
    await expect(menu).toBeHidden();
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(page.locator('#contact')).toBeInViewport();
  });

  test('mobile menu closes with Escape', async ({ page, isMobile }) => {
    test.skip(!isMobile, 'Mobile navigation only');
    await page.goto('/');

    await page.getByRole('button', { name: 'Menu' }).click();
    await expect(page.locator('#nav-menu')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(page.locator('#nav-menu')).toBeHidden();
  });

  test('skip link moves focus to main content', async ({ page, isMobile }) => {
    test.skip(isMobile, 'Keyboard navigation is a desktop scenario');
    await page.goto('/');

    await page.keyboard.press('Tab');
    const skip = page.getByRole('link', { name: 'Skip to content' });
    await expect(skip).toBeFocused();
    await page.keyboard.press('Enter');
    await expect(page).toHaveURL(/#main$/);
  });
});

test.describe('Accessibility', () => {
  test('has no serious or critical axe violations', async ({ page }) => {
    // Sections fade in from opacity 0 – measure the final state, not the animation.
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
    const serious = results.violations
      .filter((v) => ['serious', 'critical'].includes(v.impact))
      .map((v) => `${v.id}: ${v.help} (${v.nodes.length}×) → ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(', ')}`);
    expect(serious).toEqual([]);
  });

  test('every image has alt text', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('img:not([alt])')).toHaveCount(0);
  });
});

test.describe('Reduced motion', () => {
  test('content is visible immediately when animations are disabled', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');

    const opacity = await page.locator('#about').evaluate((el) => getComputedStyle(el).opacity);
    expect(opacity).toBe('1');
  });
});

test.describe('Layout', () => {
  test('page does not scroll horizontally', async ({ page }) => {
    await page.goto('/');

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
