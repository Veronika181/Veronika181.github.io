// Builds both CV PDFs from their HTML sources:
//   cv/cv-en.html -> CV-Veronika-Ondrusova.pdf
//   cv/cv-cs.html -> CV-Veronika-Ondrusova-CZ.pdf
// Uses the Playwright that the e2e tests already install:
//   cd tests/e2e && npm ci && cd ../..
//   node cv/build-cv.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tests/e2e/package.json'));
const { chromium } = require('@playwright/test');

const cvs = [
  ['cv/cv-en.html', 'CV-Veronika-Ondrusova.pdf'],
  ['cv/cv-cs.html', 'CV-Veronika-Ondrusova-CZ.pdf'],
];

const browser = await chromium.launch();
for (const [source, output] of cvs) {
  const page = await browser.newPage();
  await page.goto(pathToFileURL(path.join(root, source)).href, { waitUntil: 'load' });
  await page.pdf({ path: path.join(root, output), format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.close();
  console.log(`Saved ${output}`);
}
await browser.close();
