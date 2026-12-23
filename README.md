# Portfolio – Veronika Ondrušová, QA Engineer

[![E2E tests](https://github.com/Veronika181/Veronika181.github.io/actions/workflows/e2e.yml/badge.svg)](https://github.com/Veronika181/Veronika181.github.io/actions/workflows/e2e.yml)

Personal portfolio website showcasing my QA work experience, skills and projects (Selenium + Java, Playwright, API testing, CI/CD).

**Live:** https://veronika181.github.io/

## Built with

- HTML, CSS and vanilla JavaScript
- Responsive layout with a mobile navigation menu
- Hosted on GitHub Pages

## Sections

- **About** – key QA skills
- **Featured highlights** – automation framework, Playwright tests, CV download
- **Work experience** – O2 IT Services, Creditas Bank, State Land Office CZ
- **Skills** and **Selected projects** – test automation, web development, API testing
- **Contact** – e-mail, phone and LinkedIn

## Running locally

Open `index.html` in any modern browser – no build step is needed.

The Czech page `cs/index.html` is generated. After a change in `index.html` run `node scripts/build-cs.mjs`.

## Automated tests

The site is covered by a [Playwright](https://playwright.dev) suite in [`tests/e2e`](tests/e2e), run by GitHub Actions on every push and pull request – on desktop Chrome and an emulated Pixel 7:

- no console errors, valid canonical and social-preview metadata
- every local link, image, the CV and the manifest return 200; every in-page anchor exists
- desktop navigation, mobile menu (open, navigate, close, Escape) and the skip link
- accessibility scan with axe-core (no serious or critical WCAG 2 A/AA violations), alt texts, reduced-motion support
- no horizontal scrolling

Run locally:

```bash
cd tests/e2e
npm ci
npx playwright install chromium
npx playwright test
```

<img width="1750" height="1054" alt="Portfolio preview" src="https://github.com/user-attachments/assets/ec7a3f34-1674-4f91-8fc2-a90a581757bd" />
