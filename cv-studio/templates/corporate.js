// Modèle « Corporate » : bleu marine, blocs arrondis, barre de contact
// en pilule, nom en très grand. Inspiré des CV « Adeline » et « Jonathan ».
const { esc, icon, photoHtml, groupExperiences, contactItems, langScore, list, tasks, shell } = require('../lib/common');

const DEFAULT = { fond: '#26364f', accent: '#26364f', texte: '#2a2f38', papier: '#ffffff' };

module.exports = function corporate(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const side = [];
  if (d.formation?.length)
    side.push(`<section><h3>Formation</h3>${d.formation
      .map(
        (f) => `<div class="edu"><b>${esc(f.diplome)}</b><div>${esc(f.etablissement)}</div><div class="soft">${esc(
          f.dates,
        )}${f.lieu ? ` · ${esc(f.lieu)}` : ''}${f.mention ? ` · ${esc(f.mention)}` : ''}</div></div>`,
      )
      .join('')}</section>`);
  if (d.certifications?.length) side.push(`<section><h3>Certifications</h3>${list(d.certifications, 'bul')}</section>`);
  if (d.competences?.length) side.push(`<section><h3>Compétences</h3>${list(d.competences, 'plain')}</section>`);
  if (d.logiciels?.length) side.push(`<section><h3>Informatique</h3>${list(d.logiciels, 'plain')}</section>`);
  if (d.langues?.length)
    side.push(`<section><h3>Langues</h3><div class="langs">${d.langues
      .map((l) => {
        const s = langScore(l);
        return `<div class="lang"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.5" class="trk"/><circle cx="18" cy="18" r="15.5" class="val" stroke-dasharray="${(
          (s / 100) *
          97.4
        ).toFixed(1)} 97.4"/></svg><b>${esc(l.nom)}</b><span>${esc(l.niveau)}</span></div>`;
      })
      .join('')}</div></section>`);
  if (d.interets?.length) side.push(`<section><h3>Centres d'intérêt</h3>${list(d.interets, 'plain')}</section>`);

  const main = [];
  if (d.profil) main.push(`<section><h2>À propos</h2><p class="profil">${esc(d.profil)}</p></section>`);
  for (const g of groupExperiences(d)) {
    main.push(`<section><h2>${esc(g.title)}</h2>${g.items
      .map(
        (e) => `<div class="job"><div class="job-head"><b>${esc(e.poste)}</b><span class="date">${esc(
          e.dates,
        )}</span></div><div class="org">${esc(e.entreprise || '')}${e.lieu ? ` · ${esc(e.lieu)}` : ''}</div>${tasks(e)}</div>`,
      )
      .join('')}</section>`);
  }
  if (d.qualites?.length) main.push(`<section><h2>Qualités</h2><div class="chips">${d.qualites.map((q) => `<span>${esc(q)}</span>`).join('')}</div></section>`);
  if (d.references?.length)
    main.push(`<section><h2>Références</h2><div class="refs">${d.references
      .map(
        (r) => `<div><b>${esc(r.nom)}</b><div>${esc(r.fonction || '')}</div>${
          r.telephone ? `<div class="soft2">Tél. : ${esc(r.telephone)}</div>` : ''
        }${r.email ? `<div class="soft2">${esc(r.email)}</div>` : ''}</div>`,
      )
      .join('')}</div></section>`);

  const css = `
html.multi { background: linear-gradient(to right, ${c.fond} 72mm, ${c.papier} 72mm); }
body { font-family: 'Poppins', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.45; }
.page { display: grid; grid-template-columns: 72mm 1fr; grid-template-rows: auto auto 1fr; }
html { background: ${c.papier}; }
body.multi .bar { margin-left: 0; padding-left: calc(1.6rem + 7mm); border-radius: 0 99px 99px 0; }
.top-left { background: ${c.fond}; border-bottom-right-radius: 11mm; padding: 9mm 0 8mm; display: flex; justify-content: center; }
.photo { width: 40mm; height: 40mm; border-radius: 50%; overflow: hidden; border: 1.2mm solid rgba(255,255,255,.35); background: #dfe5ee; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-size: 3rem; font-weight: 700; color: ${c.fond}; }
.top-right { padding: 12mm 10mm 6mm 12mm; display: flex; flex-direction: column; justify-content: center; }
h1 { font-size: 2.85rem; line-height: 1.05; font-weight: 700; text-transform: uppercase; margin: 0; color: ${c.fond}; letter-spacing: .01em; }
.role { text-transform: uppercase; letter-spacing: .25em; font-size: 1.05rem; margin-top: .7rem; color: #4b5563; }
.bar { grid-column: 1 / -1; margin: 5mm 7mm; background: ${c.fond}; color: #fff; border-radius: 99px; padding: .7rem 1.6rem; display: flex; flex-wrap: wrap; justify-content: space-between; gap: .4rem 1.2rem; font-size: .92em; }
.bar span { display: flex; align-items: center; gap: .45rem; }
aside { background: ${c.fond}; color: #fff; border-top-right-radius: 11mm; padding: 9mm 7mm 8mm 8mm; }
body.multi aside { background: transparent; }
aside h3 { font-size: 1.35rem; font-weight: 600; letter-spacing: .12em; margin: 0 0 .6rem; padding-bottom: .4rem; border-bottom: 1px solid rgba(255,255,255,.5); }
aside section { margin-bottom: 1.3rem; }
.edu { margin-bottom: .6rem; } .edu b { font-weight: 600; } .soft { opacity: .8; font-size: .92em; }
.plain { list-style: none; } .plain li { margin-bottom: .32rem; }
.bul { padding-left: 1rem; } .bul li { margin-bottom: .25rem; }
.langs { display: grid; grid-template-columns: repeat(3, 1fr); gap: .5rem; text-align: center; }
.lang svg { width: 3.6rem; height: 3.6rem; transform: rotate(-90deg); display: block; margin: 0 auto .25rem; }
.lang circle { fill: none; stroke-width: 3.2; } .trk { stroke: rgba(255,255,255,.2); } .val { stroke: #fff; stroke-linecap: round; }
.lang b { display: block; font-size: .9em; font-weight: 600; } .lang span { display: block; font-size: .78em; opacity: .8; line-height: 1.2; }
main { padding: 7mm 10mm 8mm 9mm; }
body.multi main { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
h2 { font-size: 1.45rem; font-weight: 600; letter-spacing: .1em; color: ${c.fond}; margin: 0 0 .6rem; padding: .15rem 0 .35rem .9rem; border: 1.5px solid #c9d1dc; border-right: none; border-radius: 99px 0 0 99px; }
main section { margin-bottom: 1.1rem; }
.profil { text-align: justify; }
.job { margin-bottom: .8rem; }
.job-head { display: flex; justify-content: space-between; gap: .8rem; }
.job-head b { font-weight: 600; font-size: 1.08em; }
.date { font-weight: 600; white-space: nowrap; font-size: .92em; }
.org { color: #6b7280; margin-bottom: .2rem; }
.tasks { padding-left: 1.05rem; } .tasks li { margin-bottom: .12rem; } .tasks li.res { font-weight: 500; color: ${c.fond}; }
.chips { display: flex; flex-wrap: wrap; gap: .4rem; } .chips span { border: 1px solid ${c.fond}; border-radius: 99px; padding: .1rem .7rem; font-size: .92em; }
.refs { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem; } .refs b { font-size: 1.05em; } .soft2 { font-size: .88em; color: #4b5563; }`;

  const contacts = contactItems(d)
    .map(([i, v]) => `<span>${icon(i)}${esc(v)}</span>`)
    .join('');
  const body = `<div class="page">
<div class="top-left">${photoHtml(d, photo)}</div>
<div class="top-right"><h1>${esc(d.prenom)}<br>${esc(d.nom)}</h1><div class="role">${esc(d.titre)}</div></div>
<div class="bar">${contacts}</div>
<aside class="fit">${side.join('')}</aside>
<main class="fit">${main.join('')}</main></div>`;

  return shell({
    title: `CV – ${d.prenom} ${d.nom}`,
    fonts: 'family=Poppins:wght@400;500;600;700',
    css,
    body,
    fs,
  });
};
