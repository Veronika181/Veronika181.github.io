// Seznam návrhů v galerii (stránka navrhy/index.html).
// Nový návrh: zkopíruj složku _sablona, přejmenuj ji (např. "kavarna")
// a přidej sem jeden záznam. Nejnovější návrh dej nahoru.
const NAVRHY = [
  {
    slug: 'plechacek',
    title: 'Plecháček',
    subtitle: 'Practice concept: website for a made-up café',
    cover: 'plechacek/cover.jpg',
    coverAlt: 'Café website with a large blue headline and a white enamel mug with a blue rim',
    tags: ['Web design', 'Practice concept'],
    year: 2026,
  },
  {
    slug: 'stansein',                       // název složky návrhu
    title: 'STANSEIN',
    subtitle: 'Brand and packaging for a clothing e-shop',
    cover: 'stansein/cover.jpg',            // titulní obrázek (nejlépe na šířku)
    coverAlt: 'STANSEIN brand materials: thank-you card, clothing tag, printed tape, mailing bag, stickers and a gift box',
    tags: ['Branding', 'Print design', 'E-shop'],
    year: 2026,
  },
];

// Vykreslení karet do galerie
const grid = document.getElementById('navrhy-grid');
if (grid) {
  grid.innerHTML = NAVRHY.map((n) => `
    <a class="design-card" href="${n.slug}/">
      <img src="${n.cover}" alt="${n.coverAlt}" loading="lazy" />
      <span class="design-card__body">
        <span class="design-card__year">${n.year}</span>
        <span class="design-card__title">${n.title}</span>
        <span class="design-card__sub">${n.subtitle}</span>
        <span class="tags">${n.tags.map((t) => `<span>${t}</span>`).join('')}</span>
      </span>
    </a>`).join('');
  const count = document.getElementById('navrhy-count');
  if (count) count.textContent = NAVRHY.length === 1 ? '1 design' : `${NAVRHY.length} designs`;
}
