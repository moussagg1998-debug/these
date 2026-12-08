#!/usr/bin/env node
// Génère un CV (HTML + PDF A4 + aperçu PNG) à partir d'un fichier JSON.
//
//   node cv-studio/generate.js chemin/donnees.json [--modele elegant|corporate|dynamique|vague|prestige|ocean|tous] [--sortie dossier]
//
// Le texte est réduit automatiquement pour tenir sur 1 page ; s'il y a
// vraiment trop de contenu, le CV passe proprement sur 2 pages.
const fs = require('fs');
const path = require('path');
const { photoSrc } = require('./lib/common');

const MODELES = ['elegant', 'corporate', 'dynamique', 'vague', 'prestige', 'ocean'];
const BASE_FS = 10; // taille du texte de départ (pt)
const MIN_FS = 8.4; // en dessous, on préfère 2 pages

function args() {
  const a = process.argv.slice(2);
  const o = { file: null, modele: null, sortie: null };
  for (let i = 0; i < a.length; i++) {
    if (a[i] === '--modele') o.modele = a[++i];
    else if (a[i] === '--sortie') o.sortie = a[++i];
    else o.file = a[i];
  }
  if (!o.file) {
    console.error('Usage : node cv-studio/generate.js donnees.json [--modele elegant|corporate|dynamique|vague|prestige|ocean|tous] [--sortie dossier]');
    process.exit(1);
  }
  return o;
}

const slug = (s) =>
  String(s)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

async function render(browser, html, outBase) {
  const htmlPath = `${outBase}.html`;
  fs.writeFileSync(htmlPath, html);
  const page = await browser.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 2 });
  await page.goto('file://' + htmlPath, { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);

  const overflows = () =>
    page.evaluate(() => {
      const bad = (el) => el.scrollHeight > el.clientHeight + 1;
      const pg = document.querySelector('.page');
      return bad(pg) || [...document.querySelectorAll('.fit')].some(bad);
    });

  let size = BASE_FS;
  while ((await overflows()) && size > MIN_FS) {
    size = Math.round((size - 0.2) * 10) / 10;
    await page.evaluate((s) => (document.documentElement.style.fontSize = s + 'pt'), size);
  }
  let pages = 1;
  if (await overflows()) {
    size = 9.4;
    await page.evaluate((s) => {
      document.documentElement.style.fontSize = s + 'pt';
      document.body.classList.add('multi');
      document.documentElement.classList.add('multi');
      const st = document.createElement('style');
      st.id = 'multi-pages';
      st.textContent = '@page { margin: 12mm 0 10mm; } @page :first { margin-top: 0; }';
      document.head.appendChild(st);
    }, size);
    pages = 2;
  }
  // On fige la taille trouvée dans le HTML, pour qu'il s'imprime pareil ailleurs.
  const finalHtml = html
    .replace(/html \{ font-size: [\d.]+pt; \}/, `html { font-size: ${size}pt; }`)
    .replace('<body>', pages > 1 ? '<body class="multi">' : '<body>')
    .replace('<html lang="fr">', pages > 1 ? '<html lang="fr" class="multi">' : '<html lang="fr">')
    .replace('</style>', pages > 1 ? '@page { margin: 12mm 0 10mm; } @page :first { margin-top: 0; }\n</style>' : '</style>');
  fs.writeFileSync(htmlPath, finalHtml);

  await page.pdf({ path: `${outBase}.pdf`, format: 'A4', printBackground: true, preferCSSPageSize: true });
  await page.screenshot({ path: `${outBase}.png`, clip: { x: 0, y: 0, width: 794, height: 1123 } });
  await page.close();
  return { size, pages };
}

(async () => {
  const o = args();
  const file = path.resolve(o.file);
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  const baseDir = path.dirname(file);
  const outDir = path.resolve(o.sortie || baseDir);
  fs.mkdirSync(outDir, { recursive: true });
  const choix = o.modele || data.modele || 'elegant';
  const modeles = choix === 'tous' ? MODELES : [choix];
  for (const m of modeles) if (!MODELES.includes(m)) throw new Error(`Modèle inconnu : ${m} (choix : ${MODELES.join(', ')}, tous)`);

  const { chromium } = require('playwright');
  const browser = await chromium.launch();
  const photo = photoSrc(data, baseDir);
  for (const m of modeles) {
    const html = require(`./templates/${m}`)(data, photo, BASE_FS);
    const outBase = path.join(outDir, `cv-${slug(`${data.prenom}-${data.nom}`)}-${m}`);
    const { size, pages } = await render(browser, html, outBase);
    console.log(`✅ ${path.relative(process.cwd(), outBase)}.pdf  (modèle ${m}, texte ${size} pt, ${pages} page${pages > 1 ? 's' : ''})`);
  }
  await browser.close();
})().catch((e) => {
  console.error('❌', e.message);
  process.exit(1);
});
