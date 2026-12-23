// Builds the project covers in images/ (800x450). Code covers show real lines from the repositories.
//   cd tests/e2e && npm ci && cd ../..
//   node scripts/build-covers.mjs
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(path.join(root, 'tests/e2e/package.json'));
const { chromium } = require('@playwright/test');

const code = {
  manual: ['BUG-002.md', `# Navigation keeps Czech labels
# on the English pages

<nav aria-label="Hlavní navigace">

Expected: "Main navigation"
Severity: Medium`],
  sql: ['checks.sql', `-- a vehicle is stored only once
SELECT country, licence_plate,
       COUNT(*) AS occurrences
FROM vehicle
GROUP BY country, licence_plate
HAVING COUNT(*) > 1;`],
  portfoliotests: ['accessibility.spec.ts', `test('every image has alt text',
  async ({ page }) => {
    await expect(
      page.locator('img:not([alt])')
    ).toHaveCount(0);
});`],
  selenium: ['ValidityCheckTest.java', `HomePage home =
    new HomePage(driver()).open();
home.submitValidityCheck();

assertTrue(
    home.plateInputIsInvalid());`],
  'selenium-python': ['test_home.py', `def test_buy_button_opens_purchase(home):
    home.click_buy()

    assert home.heading() == \\
        "Informace o vozidle"`],
  ai: ['test_llm_evals.py', `def test_judge_rejects_a_weak_suite():
    verdict = judge_coverage(story, weak)

    assert verdict.score <= 2`],
  'playwright-course': ['ClientAppPO.spec.ts', `await loginPage.goTo();
await dashboardPage
  .searchProductAddCart(
    data.productName);
await dashboardPage
  .navigateToCart();`],
  payment: ['test_payments_api.py', `("99999.99",  "ACSC", None),
("100000.00", "ACSC", None),
# one cent over is rejected
("100000.01", "RJCT", "AM02"),`],
  rest: ['AuthTest.java', `client.createToken(username, password)
    .then()
    .statusCode(200)
    .body("token", nullValue())
    .body("reason",
          equalTo("Bad credentials"));`],
  postman: ['add-cases.csv', `case, a, b, expected, status
positive numbers, 3, 4, 7, 200
decimals, 3.15, 4.85, 8, 200
non-numeric a, abc, 3, , 400
empty b, 3, , , 400`],
};
const pages = {
  'web-design': 'https://veronika181.github.io/web-design/',
  calorie: 'https://veronika181.github.io/--Calorie-calculator-app--/',
  weather: 'https://veronikaweatherapp.netlify.app/',
};

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const highlight = (s) =>
  s.split(/((?:^|\n)(?:#|--)[^\n]*|"[^"\n]*"|'[^'\n]*'|\b(?:SELECT|COUNT|AS|FROM|GROUP|BY|HAVING|def|assert|await|async|new|None|Expected|Severity)\b|\b\d[\d.]*\b)/)
    .map((t, i) => (i % 2 ? `<i class="${/^\s*(#|--)/.test(t) ? 'c' : /^["']/.test(t) ? 's' : /^\d/.test(t) ? 'n' : 'k'}">${esc(t)}</i>` : esc(t)))
    .join('');
const html = (file, src) => `<style>
  *{margin:0;box-sizing:border-box} body{width:800px;height:450px;background:#13233B;padding:44px 0 0 48px;font-family:Consolas,monospace}
  div{height:406px;background:#0B1424;border:2px solid #29405E;border-right:0;border-bottom:0;border-radius:18px 0 0 0;overflow:hidden}
  p{padding:20px 32px;font-size:22px;color:#94A3B8;border-bottom:2px solid #1D304A}
  pre{padding:30px 32px;font:27px/1.55 Consolas,monospace;color:#E2E8F0} i{font-style:normal} .c{color:#94A3B8}.s{color:#99F6E4}.k{color:#5EEAD4}.n{color:#FCD34D}
</style><div><p>${file}</p><pre>${highlight(src)}</pre></div>`;

const only = process.argv.slice(2);
const wanted = (name) => !only.length || only.includes(name);
const browser = await chromium.launch();
await Promise.all([
  ...Object.entries(code).filter(([n]) => wanted(n)).map(async ([name, [file, src]]) => {
    const page = await browser.newPage({ viewport: { width: 800, height: 450 } });
    await page.setContent(html(file, src));
    await page.screenshot({ path: path.join(root, `images/cover-${name}.jpg`), type: 'jpeg', quality: 86 });
  }),
  ...Object.entries(pages).filter(([n]) => wanted(n)).map(async ([name, url]) => {
    const page = await browser.newPage({ viewport: { width: 1200, height: 675 }, deviceScaleFactor: 2 / 3, reducedMotion: 'reduce' });
    await page.goto(url, { waitUntil: 'networkidle' });
    if (name === 'weather') {
      await page.locator('.search input').fill('Praha');
      await page.keyboard.press('Enter');
      await page.waitForTimeout(2500);
    }
    await page.screenshot({ path: path.join(root, `images/cover-${name}.jpg`), type: 'jpeg', quality: 86 });
  }),
]);
await browser.close();
