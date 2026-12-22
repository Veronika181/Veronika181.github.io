// Ukáže, jestli je právě otevřeno. Počítá s pražským časem, ať je návštěvník kdekoli.
// Bez JavaScriptu zůstane v textu běžná otevírací doba.
function stavKavarny(ted) {
  const casti = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Prague', weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(ted).map((c) => [c.type, c.value]));
  const vikend = (den) => den === 'Sat' || den === 'Sun';
  const minuty = Number(casti.hour) * 60 + Number(casti.minute);
  const [od, do_] = vikend(casti.weekday) ? [540, 1020] : [450, 1080];
  const cas = (m) => `${Math.floor(m / 60)}.${String(m % 60).padStart(2, '0')}`;
  if (minuty >= od && minuty < do_) return { otevreno: true, text: `Teď otevřeno do ${cas(do_)}` };
  if (minuty < od) return { otevreno: false, text: `Zavřeno, otevíráme dnes v ${cas(od)}` };
  const zitraVikend = casti.weekday === 'Fri' || casti.weekday === 'Sat';
  return { otevreno: false, text: `Zavřeno, otevíráme zítra v ${cas(zitraVikend ? 540 : 450)}` };
}

const stav = document.getElementById('stav');
const vysledek = stavKavarny(new Date());
stav.textContent = vysledek.text;
stav.classList.toggle('status--open', vysledek.otevreno);
