// Builds images/og-image.jpg (1200x630 share preview) from scripts/og-image.html.
// Uses the Playwright that the e2e tests already install:
//   cd tests/e2e && npm ci && cd ../..
//   node scripts/build-og-image.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tests/e2e/package.json'));
const { chromium } = require('@playwright/test');

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(pathToFileURL(path.join(root, 'scripts/og-image.html')).href, { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.screenshot({ path: path.join(root, 'images/og-image.jpg'), type: 'jpeg', quality: 88 });
await browser.close();
console.log('Saved images/og-image.jpg');
