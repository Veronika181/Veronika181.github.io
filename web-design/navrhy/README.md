# Návrhy (galerie)

Galerie návrhů: https://veronika181.github.io/web-design/navrhy/

Každý návrh má vlastní složku s obrázky a stránkou `index.html`. Seznam návrhů v galerii je v souboru `navrhy.js`.

## Jak přidat nový návrh

1. Zkopíruj složku `_sablona` a přejmenuj ji, třeba na `kavarna` (malá písmena, bez diakritiky a mezer).
2. Do nové složky nahraj obrázky (JPG, nejlépe do šířky 1600 px).
3. V `kavarna/index.html` přepiš texty, barvy a obrázky. Smaž řádek s `noindex` a všechny výskyty `NAZEV-SLOZKY` nahraď názvem složky.
4. Do `navrhy.js` přidej nahoru záznam:

   ```js
   {
     slug: 'kavarna',
     title: 'Kavárna U Lípy',
     subtitle: 'Website for a small café',
     cover: 'kavarna/cover.jpg',
     coverAlt: 'Popis titulního obrázku',
     tags: ['Web design', 'Figma'],
     year: 2027,
   },
   ```

5. Nahraj na GitHub. Galerie se aktualizuje sama.
