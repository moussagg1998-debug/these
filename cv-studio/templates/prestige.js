// Modèle « Prestige » : colonne bleu roi en dégradé, grand cartouche
// arrondi avec le nom en lettres à empattements, photo ronde, frise.
// Inspiré du CV « Charlotte Newman ».
const { esc, icon, photoHtml, groupExperiences, contactItems, list, tasks, shell } = require('../lib/common');

const titleCase = (s) => String(s || '').toLowerCase().replace(/(^|[\s'-])\p{L}/gu, (m) => m.toUpperCase());
const DEFAULT = { fond: '#1b2f78', fond2: '#101c4a', texte: '#27304a', papier: '#ffffff' };

module.exports = function prestige(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const side = [];
  side.push(`<section><h3>Contact</h3><ul class="contact">${contactItems(d)
    .map(([i, v]) => `<li><span class="bubble">${icon(i)}</span><span>${esc(v)}</span></li>`)
    .join('')}</ul></section>`);
  if (d.competences?.length) side.push(`<section><h3>Compétences</h3>${list(d.competences, 'bul')}</section>`);
  if (d.formation?.length)
    side.push(`<section><h3>Formation</h3>${d.formation
      .map(
        (f) => `<div class="edu"><b>${esc(f.diplome)}</b><div>${esc(f.etablissement)}${f.lieu ? `, ${esc(f.lieu)}` : ''}</div><div class="soft">${esc(
          f.dates,
        )}${f.mention ? ` · ${esc(f.mention)}` : ''}</div></div>`,
      )
      .join('')}</section>`);
  if (d.langues?.length) side.push(`<section><h3>Langues</h3>${list(d.langues.map((l) => `${l.nom} : ${l.niveau}`), 'bul')}</section>`);
  if (d.logiciels?.length) side.push(`<section><h3>Informatique</h3>${list(d.logiciels, 'bul')}</section>`);
  if (d.interets?.length) side.push(`<section><h3>Loisirs</h3>${list(d.interets, 'bul')}</section>`);

  const main = [];
  if (d.profil) main.push(`<section><h2>Profil</h2><p class="profil">${esc(d.profil)}</p></section>`);
  for (const g of groupExperiences(d))
    main.push(`<section><h2>${esc(g.title)}</h2>${g.items
      .map(
        (e) => `<div class="job"><div class="poste">${esc(e.poste)}</div><div class="org">${esc(e.entreprise || '')}${
          e.lieu ? `, ${esc(e.lieu)}` : ''
        }</div><div class="date">${esc(e.dates)}</div>${tasks(e)}</div>`,
      )
      .join('')}</section>`);
  if (d.qualites?.length) main.push(`<section><h2>Qualités</h2><p>${d.qualites.map(esc).join(' · ')}</p></section>`);
  if (d.certifications?.length) main.push(`<section><h2>Certifications</h2>${list(d.certifications, 'tasks')}</section>`);
  if (d.references?.length)
    main.push(`<section><h2>Références</h2>${d.references
      .map((r) => `<div class="job"><div class="poste">${esc(r.nom)}</div><div class="org">${esc([r.fonction, r.telephone].filter(Boolean).join(' · '))}</div></div>`)
      .join('')}</section>`);

  const grad = `linear-gradient(90deg, ${c.fond2}, ${c.fond})`;
  const css = `
body { font-family: 'Poppins', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.45; }
html { background: ${c.papier}; }
html.multi { background: linear-gradient(to right, ${c.fond2} 74mm, ${c.papier} 74mm); }
.page { display: grid; grid-template-columns: 74mm 1fr; padding-top: 80mm; }
.col-bg { position: absolute; left: 0; top: 0; bottom: 0; width: 74mm; background: ${grad}; }
body.multi .col-bg { display: none; }
.band { position: absolute; left: 74mm; right: 0; top: 13mm; height: 58mm; background: ${c.fond}; }
.stadium { position: absolute; left: 6mm; right: 5mm; top: 9mm; height: 66mm; border-radius: 33mm; background: ${grad}; border: 1mm solid #fff; }
.name { position: absolute; left: 18mm; top: 17mm; color: #fff; font-family: 'Playfair Display', Georgia, serif; font-weight: 800; font-size: 3.7rem; line-height: .98; z-index: 2; max-width: 112mm; }
.role { position: absolute; left: 44mm; top: 59mm; background: #fff; color: ${c.fond}; border-radius: 99px; padding: .25rem 1.6rem .25rem 1.4rem; font-size: 1.55rem; z-index: 2; white-space: nowrap; }
.photo { position: absolute; right: 9mm; top: 12mm; width: 62mm; height: 62mm; border-radius: 50%; overflow: hidden; border: 2mm solid #fff; background: #dfe4f2; z-index: 3; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-family: 'Playfair Display', serif; font-weight: 800; font-size: 4rem; color: ${c.fond}; }
.deco1 { position: absolute; right: 0; top: 150mm; width: 8mm; height: 55mm; background: ${c.fond}; }
.deco2 { position: absolute; right: 0; bottom: 0; width: 16mm; height: 10mm; background: ${c.fond}; }
aside { position: relative; color: #fff; padding: 4mm 7mm 8mm 10mm; }
aside h3 { font-size: 1.35rem; font-weight: 700; text-transform: uppercase; margin: 0 0 .55rem; letter-spacing: .02em; }
aside section { margin-bottom: 1rem; }
.contact { list-style: none; } .contact li { display: flex; gap: .6rem; align-items: center; margin-bottom: .5rem; word-break: break-word; font-size: .95em; }
.bubble { width: 1.9rem; height: 1.9rem; border-radius: 50%; background: #fff; color: ${c.fond}; display: flex; align-items: center; justify-content: center; flex: none; } .bubble .ic { width: 1rem; height: 1rem; }
.bul { padding-left: 1.1rem; } .bul li { margin-bottom: .2rem; }
.edu { margin-bottom: .7rem; } .edu b { text-transform: uppercase; font-size: .92em; display: block; } .soft { opacity: .8; font-size: .92em; }
main { position: relative; padding: 6mm 15mm 8mm 13mm; }
main::before { content: ''; position: absolute; left: 8mm; top: 8mm; bottom: 10mm; width: 1px; background: #4b5563; }
h2 { position: relative; color: ${c.fond}; font-size: 1.5rem; font-weight: 700; text-transform: uppercase; margin: 0 0 .45rem; }
h2::before { content: ''; position: absolute; left: calc(-5mm - .4rem); top: .55em; width: .65rem; height: .65rem; border-radius: 50%; border: 1.5px solid #4b5563; background: #fff; }
main section { margin-bottom: 1.15rem; }
.profil { text-align: justify; }
.job { margin-bottom: .75rem; }
.poste { font-weight: 700; text-transform: uppercase; color: ${c.fond2}; font-size: .95em; }
.org { color: #4b5563; } .date { color: #6b7280; font-size: .9em; margin-bottom: .2rem; }
.tasks { padding-left: 1.1rem; } .tasks li { margin-bottom: .12rem; } .tasks li.res { color: ${c.fond}; font-weight: 600; }`;

  const body = `<div class="page"><div class="col-bg"></div><div class="band"></div><div class="stadium"></div>
<div class="name">${esc(titleCase(d.prenom))}<br>${esc(titleCase(d.nom))}</div><div class="role">${esc(d.titre)}</div>${photoHtml(d, photo)}
<div class="deco1"></div><div class="deco2"></div>
<aside class="fit">${side.join('')}</aside>
<main class="fit">${main.join('')}</main></div>`;

  return shell({
    title: `CV – ${d.prenom} ${d.nom}`,
    fonts: 'family=Playfair+Display:wght@700;800&family=Poppins:wght@400;600;700',
    css,
    body,
    fs,
  });
};
