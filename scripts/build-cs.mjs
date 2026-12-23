// Builds the Czech page cs/index.html from index.html, so both pages keep the same structure.
//   node scripts/build-cs.mjs           writes cs/index.html
//   node scripts/build-cs.mjs --check   fails when cs/index.html is out of date
// After a text change in index.html, change the pair below too. A missing pair stops the build.
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const target = path.join(root, 'cs/index.html');

// [English, Czech] – every occurrence is replaced, in this order.
const pairs = [
  // Head
  ['<html lang="en">', '<html lang="cs">'],
  ['Veronika Ondrušová, QA Engineer – manual &amp; automated testing: banking and payments (SEPA, SWIFT), Playwright, Selenium + Java, API, SQL and AI in testing.', 'Veronika Ondrušová, QA Engineer – manuální i automatizované testování: bankovnictví a platby (SEPA, SWIFT), Playwright, Selenium + Java, API, SQL a AI v testování.'],
  ['Veronika Ondrušová – QA Engineer | Manual & Automated Testing · Selenium · Playwright · API · AI', 'Veronika Ondrušová – QA Engineer | Manuální i automatizované testování · Selenium · Playwright · API · AI'],
  ['Test automation projects with live reports: Selenium + Java on Selenium Grid, Playwright, REST Assured and Postman API tests and an AI test assistant built with Claude.', 'Projekty s automatizovanými testy a online reporty: Selenium + Java, Playwright, testy API v REST Assured a Postmanu a AI asistent pro návrh testů.'],
  ['<meta property="og:url" content="https://veronika181.github.io/" />', '<meta property="og:url" content="https://veronika181.github.io/cs/" />'],
  ['<link rel="canonical" href="https://veronika181.github.io/" />', '<link rel="canonical" href="https://veronika181.github.io/cs/" />'],
  ['Manual & Automated Testing, Selenium, Playwright, API, AI</title>', 'Manuální i automatizované testování, Selenium, Playwright, API, AI</title>'],

  // Header
  ['Skip to content', 'Přejít na obsah'],
  ['aria-label="Main navigation"', 'aria-label="Hlavní navigace"'],
  ['class="nav__link">About<', 'class="nav__link">O mně<'],
  ['class="nav__link">Work Experience<', 'class="nav__link">Praxe<'],
  ['class="nav__link">Skills<', 'class="nav__link">Dovednosti<'],
  ['class="nav__link">Selected Projects<', 'class="nav__link">Projekty<'],
  ['class="nav__link">Contact<', 'class="nav__link">Kontakt<'],
  ['class="nav__link">Web Design<', 'class="nav__link">Webdesign<'],
  ['<a href="cs/" class="nav__lang" hreflang="cs" aria-label="CZ, Czech version">CZ</a>', '<a href="./" class="nav__lang" hreflang="en" aria-label="EN, anglická verze">EN</a>'],

  // Intro
  ['Open to new QA roles', 'Otevřená novým nabídkám v QA'],
  ['I find the bugs that hide between the UI, the API and the database.', 'Hledám chyby, které se schovávají mezi UI, API a databází.'],
  ['aria-label="Key facts"', 'aria-label="Ve zkratce"'],
  ['2+ years in QA', '2+ roky praxe v QA'],
  ['Banking &amp; public sector', 'Bankovnictví a státní správa'],
  ['Remote, or hybrid in Ostrava / Olomouc', 'Na dálku, nebo hybridně v Ostravě / Olomouci'],
  ['id="buttonText">Contact Me<', 'id="buttonText">Kontaktovat<'],
  ['<a href="CV-Veronika-Ondrusova.pdf" download class="btn btn-small btn-purple">Download My CV</a>', '<a href="CV-Veronika-Ondrusova-CZ.pdf" download class="btn btn-small btn-purple">Stáhnout životopis</a>'],
  ['CV also in <a href="CV-Veronika-Ondrusova-CZ.pdf" download hreflang="cs">Czech (PDF)</a>', 'Životopis také <a href="CV-Veronika-Ondrusova.pdf" download hreflang="en">anglicky (PDF)</a>'],
  ['aria-label="LinkedIn profile"', 'aria-label="Profil na LinkedInu"'],
  ['aria-label="GitHub profile"', 'aria-label="Profil na GitHubu"'],
  ['aria-label="Email"', 'aria-label="E-mail"'],
  ['aria-label="Phone number"', 'aria-label="Telefon"'],
  ['alt="Email icon"', 'alt="Ikona e-mailu"'],
  ['alt="Phone icon"', 'alt="Ikona telefonu"'],

  // About
  ['<span>About</span> Me', '<span>O</span> mně'],
  ['I test web and mobile apps by hand and with automated tests. I check the UI, the API and the data in the database, and I write clear bug reports.', 'Testuji webové a mobilní aplikace ručně i automatizovaně. Kontroluji UI, API i data v databázi a píšu srozumitelná hlášení chyb.'],
  ['>My story<', '>Můj příběh<'],
  ['I came to testing from the State Land Office, where every document had to be exact. Then I completed the Czechitas Digital Academy for testing and the PyLadies Python course.', 'K testování jsem přišla ze Státního pozemkového úřadu, kde musel být každý dokument přesný. Potom jsem absolvovala Digitální akademii testování v Czechitas a kurz Pythonu v PyLadies.'],
  ['I started at Creditas Bank, testing mobile and web banking and payments. Now I work at O2 IT Services on LPIS, the map system of the Czech Ministry of Agriculture. I test by hand, write automated tests in Java and Selenium, and use AI (Claude) to write and fix tests.', 'Začínala jsem v bance Creditas, kde jsem testovala mobilní a webové bankovnictví a platby. Teď pracuji v O2 IT Services na LPIS, mapovém systému Ministerstva zemědělství. Testuji ručně, píšu automatizované testy v Javě a Seleniu a s psaním a opravou testů mi pomáhá AI (Claude).'],
  ['I also design apps and websites. See my <a href="web-design/">web design portfolio</a>.', 'Navrhuji také aplikace a weby. Podívejte se na moje <a href="web-design/">portfolio webdesignu</a>.'],
  ['How I approach test automation', 'Jak přistupuji k automatizaci testů'],
  ['<strong>Risk first</strong> I automate the most important user steps first.', '<strong>Nejdřív rizika</strong> Jako první automatizuji nejdůležitější kroky uživatele.'],
  ['<strong>Easy to maintain</strong> When the page changes, I fix the test in one place.', '<strong>Snadná údržba</strong> Když se stránka změní, opravím test na jednom místě.'],
  ['<strong>Stable tests</strong> A failed test should mean a real problem.', '<strong>Stabilní testy</strong> Když test spadne, má to znamenat skutečný problém.'],
  ['<strong>Fast feedback</strong> Tests run on every change, not only before a release.', '<strong>Rychlá zpětná vazba</strong> Testy běží při každé změně, nejen před vydáním.'],
  ['<strong>Clear reports</strong> Every bug has steps, expected and actual result, and evidence.', '<strong>Jasná hlášení</strong> Každá chyba má kroky, očekávaný a skutečný výsledek a důkaz.'],

  // Work experience
  ['<span>Work</span> Experience', '<span>Pracovní</span> zkušenosti'],
  ['November 2024 – Present · Olomouc · Hybrid', 'listopad 2024 – dosud · Olomouc · hybridně'],
  ['I test LPIS, the map system of the Czech Ministry of Agriculture.', 'Testuji LPIS, mapový systém Ministerstva zemědělství.'],
  ['<strong>LPIS testing:</strong> map layers, land parcels and rules for farming subsidies.', '<strong>Testování systému LPIS:</strong> mapové vrstvy, hranice parcel a pravidla pro zemědělské dotace.'],
  ['<strong>UI, API and database checks:</strong> I use SQL and logs to check that the data matches everywhere.', '<strong>Kontrola UI, API a databáze:</strong> ověřuji, že data všude souhlasí, pomocí SQL a logů.'],
  ['<strong>Automated tests:</strong> Java and Selenium, Playwright, runs in Jenkins.', '<strong>Automatizované testy:</strong> Java a Selenium, Playwright, spouštění v Jenkinsu.'],
  ['<strong>Test design:</strong> main scenarios and edge cases, work with developers and analysts.', '<strong>Návrh testů:</strong> hlavní scénáře i hraniční případy, spolupráce s vývojáři a analytiky.'],
  ['<strong>AI in testing:</strong> I use Claude and Copilot to design tests, write new ones and fix failing ones.', '<strong>AI v testování:</strong> s Claudem a Copilotem navrhuji testy, píšu nové a opravuji padající.'],
  ['December 2023 – March 2024 · Olomouc · On&#8209;site', 'prosinec 2023 – březen 2024 · Olomouc · na pracovišti'],
  ['I tested mobile and web banking on iOS, Android and web.', 'Testovala jsem mobilní a webové bankovnictví na iOS, Androidu a webu.'],
  ['<strong>Payments:</strong> domestic, SEPA and SWIFT, QR payments, IBAN and BIC checks, notifications.', '<strong>Platby:</strong> tuzemské, SEPA a SWIFT, QR platby, kontrola IBAN a BIC, notifikace.'],
  ['<strong>Client onboarding and login:</strong> identity checks, data entry, security features.', '<strong>Založení klienta a přihlášení:</strong> ověření identity, zadávání údajů, bezpečnostní prvky.'],
  ['<strong>Forms and rules:</strong> error messages, field checks, edge cases.', '<strong>Formuláře a pravidla:</strong> chybové hlášky, kontrola polí, hraniční případy.'],
  ['<strong>Logs in Kibana:</strong> finding where a payment failed.', '<strong>Logy v Kibaně:</strong> dohledání, kde platba selhala.'],
  ['<strong>Azure DevOps:</strong> test cases, bug reports and retests.', '<strong>Azure DevOps:</strong> testovací případy, hlášení a přetestování chyb.'],
  ['alt="State Land Office CZ logo"', 'alt="Logo Státního pozemkového úřadu"'],
  ['GIS / Land Office Specialist – State Land Office CZ', 'Specialistka GIS / pozemkových úprav – Státní pozemkový úřad'],
  ['September 2021 – April 2022 · Opava · On&#8209;site', 'září 2021 – duben 2022 · Opava · na pracovišti'],
  ['<strong>GIS data:</strong> land parcels, map layers and land consolidation.', '<strong>Data GIS:</strong> hranice parcel, mapové vrstvy a pozemkové úpravy.'],
  ['<strong>Soil and landscape:</strong> soil quality codes (BPEJ), erosion, drought and soil types.', '<strong>Půda a krajina:</strong> BPEJ, eroze, sucho a klasifikace půd.'],
  ['<strong>Data checks:</strong> comparing maps, geometry and registry records.', '<strong>Kontrola dat:</strong> porovnání map, geometrie a záznamů v registrech.'],
  ['<strong>Landowners:</strong> documents and coordination of land changes.', '<strong>Komunikace s vlastníky:</strong> dokumentace a koordinace pozemkových úprav.'],

  // Education
  ['<span>Education</span>', '<span>Vzdělání</span>'],
  ['Czechitas – Digital Academy: Software Testing', 'Czechitas – Digitální akademie: Testování softwaru'],
  ['Intensive course focused on software quality and testing.', 'Intenzivní kurz zaměřený na kvalitu a testování softwaru.'],
  ["Beginner's Python programming course.", 'Začátečnický kurz programování v Pythonu.'],

  // Skills
  ['<h2 class="section__title"><span>Skills</span></h2>', '<h2 class="section__title"><span>Dovednosti</span></h2>'],
  ['<h3>Test Automation</h3>', '<h3>Automatizace testů</h3>'],
  ['<h3>Languages &amp; Data</h3>', '<h3>Jazyky a data</h3>'],
  ['<h3>API &amp; AI</h3>', '<h3>API a AI</h3>'],
  ['<h3>Manual Testing &amp; Delivery</h3>', '<h3>Manuální testování a nástroje</h3>'],
  ['Python basics (pytest)', 'Základy Pythonu (pytest)'],
  ['SQL (data validation)', 'SQL (kontrola dat)'],
  ['API Testing (REST Assured, Postman)', 'Testování API (REST Assured, Postman)'],
  ['Payments: SEPA (incl. instant), SWIFT', 'Platby: SEPA (i okamžité), SWIFT'],
  ['AI in Testing (Claude API, LLM evals)', 'AI v testování (Claude API, LLM evals)'],
  ['Test Design &amp; Exploratory Testing', 'Návrh testů a průzkumné testování'],
  ['Manual Testing &amp; Bug Reporting (JIRA)', 'Manuální testování a hlášení chyb (JIRA)'],
  ['Log Analysis (Kibana)', 'Analýza logů (Kibana)'],

  // Projects: headings and names (names are repeated in the link labels)
  ['<span>Selected</span> Projects', '<span>Vybrané</span> projekty'],
  ['<h3>Manual &amp; SQL Testing</h3>', '<h3>Manuální testování a SQL</h3>'],
  ['<h3>API Testing & Tools</h3>', '<h3>Testování API</h3>'],
  ['<h3>Web Development</h3>', '<h3>Tvorba webů</h3>'],
  ['<h3>More Projects</h3>', '<h3>Další projekty</h3>'],
  ['Manual Testing – eDálnice', 'Manuální testování – eDálnice'],
  ['SQL Data-Quality Checks', 'Kontrola kvality dat v SQL'],
  ['AI Test Assistant (Claude)', 'AI asistent pro návrh testů (Claude)'],
  ['Playwright Course Project (Udemy)', 'Playwright – projekt z kurzu (Udemy)'],
  ['Payment API Tests (SEPA)', 'Testy platebního API (SEPA)'],
  ['Web Design Portfolio', 'Portfolio webdesignu'],
  ['Calorie App', 'Kalkulačka živin'],
  ['Meal Planner app: daily plan with a calorie ring, macros and water tracking', 'Aplikace Jídelníček: denní plán s kaloriemi, živinami a pitným režimem'],
  ['Meal Planner', 'Jídelníček'],
  ['Weather App', 'Aplikace Počasí'],

  // Projects: descriptions
  ['Manual testing of the Czech motorway vignette website: test plan, 20 test cases and a final report. Two real bugs found.', 'Manuální testování webu s dálničními známkami: testovací plán, 20 testovacích případů a závěrečná zpráva. Našla jsem dvě skutečné chyby.'],
  ['11 SQL queries that find wrong data in a model e-shop database.', '11 SQL dotazů, které najdou chybná data v databázi modelového e-shopu.'],
  ['Automated tests of this website. They run every morning and after every change, in 5 browser setups.', 'Automatizované testy tohoto webu. Běží každé ráno a po každé změně v 5 nastaveních prohlížečů.'],
  ['Automated tests of the Czech motorway vignette website in Java, with a test report online.', 'Automatizované testy webu s dálničními známkami v Javě s online reportem.'],
  ['Claude writes test cases from a user story, and automated tests check the quality of its answers.', 'Claude píše testovací případy z uživatelského příběhu a automatizované testy kontrolují kvalitu jeho odpovědí.'],
  ['Tests of a simulated bank service: SEPA and instant payments, limits, duplicates and blocked accounts.', 'Testy simulované bankovní služby: SEPA a okamžité platby, limity, duplicity a blokované účty.'],
  ['API tests of a hotel booking demo service in Java, with a test report online.', 'Testy API ukázkové služby pro rezervaci hotelů v Javě s online reportem.'],
  ['API tests in Postman that run automatically, with a test report and a list of the bugs found.', 'Testy API v Postmanu, které se spouštějí automaticky, s reportem a seznamem nalezených chyb.'],
  ['My second portfolio: websites and apps from the first design to the finished page.', 'Moje druhé portfolio: weby a aplikace od prvního návrhu po hotovou stránku.'],
  ['A nutrient calculator: set your daily calories and get grams per meal, a daily plan and a shopping list. Checked by 79 automated tests.', 'Nastavíte si denní kalorie a dostanete gramáže jídel, denní plán a nákupní seznam. Hlídá ji 79 automatizovaných testů.'],
  ['A weekly meal planner with a shopping list and progress charts. It works offline and was built with AI (Claude). In Czech.', 'Týdenní jídelníček s nákupním seznamem a grafy. Funguje i bez internetu a vznikl s pomocí AI (Claude).'],
  ['Automated tests of the Czech motorway vignette website, written in Python.', 'Automatizované testy webu s dálničními známkami v Pythonu.'],
  ['Tests of web pages and APIs in JavaScript and TypeScript, written during a Udemy course.', 'Testy webů a API v JavaScriptu a TypeScriptu z kurzu na Udemy.'],
  ['Current weather and forecast for any city, on desktop and mobile.', 'Aktuální počasí a předpověď pro libovolné město, na počítači i v mobilu.'],

  // Projects: image descriptions
  ['Bug report: Czech navigation label on the English pages', 'Hlášení chyby: český popisek navigace na anglických stránkách'],
  ['SQL query that finds duplicate vehicles', 'SQL dotaz, který najde duplicitní vozidla'],
  ['Playwright test: every image has alt text', 'Test v Playwrightu: každý obrázek má popisek'],
  ['Selenium test in Java: validity check form', 'Test v Seleniu a Javě: formulář pro ověření platnosti'],
  ['Test of the AI judge in Python', 'Test AI hodnotitele v Pythonu'],
  ['Test data for the instant payment limit', 'Testovací data pro limit okamžité platby'],
  ['REST Assured test in Java: wrong password', 'Test v REST Assured a Javě: špatné heslo'],
  ['Test data for the Postman tests', 'Testovací data pro testy v Postmanu'],
  ['Home page of the web design portfolio', 'Úvodní stránka portfolia webdesignu'],
  ['Home page of the CalorieTracker app', 'Úvodní stránka aplikace CalorieTracker'],

  // Projects: links
  ['View documentation', 'Dokumentace'],
  ['Bug reports', 'Hlášení chyb'],
  ['View SQL', 'Ukázat SQL'],
  ['View code', 'Kód'],
  ['Daily runs', 'Denní běhy'],
  ['Allure report', 'Report testů'],
  ['Test report', 'Report testů'],
  ['Tested site', 'Testovaný web'],
  ['Test cases', 'Testovací případy'],
  ['View portfolio', 'Otevřít portfolio'],
  ['Live Demo', 'Vyzkoušet'],
  ['(opens in a new tab)', '(otevře se v nové kartě)'],

  // Contact
  ['<span>Contact</span> Me', '<span>Kontakt</span>'],
  ['I’m looking for a QA Engineer role with both manual and automated testing. Send me an email or a message on LinkedIn.', 'Hledám práci QA Engineer s manuálním i automatizovaným testováním. Napište mi e-mail nebo zprávu na LinkedInu.'],
  ['<strong>Email</strong>', '<strong>E-mail</strong>'],
  ['<strong>Phone</strong>', '<strong>Telefon</strong>'],
  ['aria-label="Copy email address"', 'aria-label="Kopírovat e-mailovou adresu"'],
  ['>Copy</button>', '>Kopírovat</button>'],
  ['subject=QA%20Engineer%20Opportunity&body=Hello%20Veronika%2C%0A%0AI%20would%20like%20to%20talk%20to%20you%20about%20a%20QA%20Engineer%20role.', `subject=${encodeURIComponent('Nabídka práce QA Engineer')}&body=${encodeURIComponent('Dobrý den,\n\nmám zájem s vámi probrat pozici QA Engineer.')}`],
  ['>Send Email<', '>Napsat e-mail<'],
  ['>Message on LinkedIn<', '>Napsat na LinkedIn<'],
  ['aria-label="Back to top"', 'aria-label="Zpět nahoru"'],
];

const source = (await readFile(path.join(root, 'index.html'), 'utf8')).replace(/\r\n/g, '\n');
let html = source;
for (const [en, cs] of pairs) {
  if (!html.includes(en)) throw new Error(`Text not found in index.html, update scripts/build-cs.mjs: ${en}`);
  html = html.replaceAll(en, () => cs);
}
// The page lives one folder deeper: every relative address gets ../
html = html
  .replace(/\b(href|src)="(?!https?:|mailto:|tel:|#|\/)(?:\.\/)?([^"]*)"/g, '$1="../$2"')
  .replace('<head>', '<head>\n  <!-- Generated from index.html by scripts/build-cs.mjs. Do not edit by hand. -->');

if (process.argv.includes('--check')) {
  const current = (await readFile(target, 'utf8')).replace(/\r\n/g, '\n');
  if (current !== html) throw new Error('cs/index.html is out of date. Run: node scripts/build-cs.mjs');
  console.log('cs/index.html is up to date');
} else {
  await mkdir(path.dirname(target), { recursive: true });
  await writeFile(target, html);
  console.log('Saved cs/index.html');
}
