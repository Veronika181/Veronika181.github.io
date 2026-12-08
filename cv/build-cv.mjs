// Builds the Czech CV PDF from cv/cv-cs.html.
// Uses the Playwright that the e2e tests already install:
//   cd tests/e2e && npm ci && cd ../..
//   node cv/build-cv.mjs
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tests/e2e/package.json'));
const { chromium } = require('@playwright/test');

const source = pathToFileURL(path.join(root, 'cv/cv-cs.html')).href;
const output = path.join(root, 'CV-Veronika-Ondrusova-CZ.pdf');

const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto(source, { waitUntil: 'load' });
await page.pdf({ path: output, format: 'A4', printBackground: true, preferCSSPageSize: true });
await browser.close();
console.log(`Saved ${path.relative(root, output)}`);
