// Modèle « Dynamique » : bandeau sombre avec photo, vague turquoise,
// titres en pilules, dates en étiquettes. Inspiré du modèle turquoise
// « Prénom Nom » et du CV « Connor ».
const { esc, icon, photoHtml, groupExperiences, contactItems, langScore, list, tasks, shell } = require('../lib/common');

const DEFAULT = { fond: '#353b40', accent: '#1597a8', accent2: '#0b6f86', texte: '#2a2f33', papier: '#ffffff' };

module.exports = function dynamique(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const side = [];
  side.push(`<ul class="contact">${contactItems(d)
    .map(([i, v]) => `<li>${icon(i)}<span>${esc(v)}</span></li>`)
    .join('')}</ul>`);
  if (d.competences?.length) side.push(`<section><h3>Compétences</h3>${list(d.competences, 'sq')}</section>`);
  if (d.logiciels?.length) side.push(`<section><h3>Informatique</h3>${list(d.logiciels, 'sq')}</section>`);
  if (d.langues?.length)
    side.push(`<section><h3>Langues</h3>${d.langues
      .map((l) => {
        const s = Math.round(langScore(l) / 20);
        return `<div class="lang"><div class="lang-row"><span>${esc(l.nom)}</span><span class="pts">${[1, 2, 3, 4, 5]
          .map((k) => `<i class="${k <= s ? 'on' : ''}"></i>`)
          .join('')}</span></div><div class="lvl">${esc(l.niveau)}</div></div>`;
      })
      .join('')}</section>`);
  if (d.qualites?.length) side.push(`<section><h3>Qualités</h3>${list(d.qualites, 'sq')}</section>`);
  if (d.interets?.length) side.push(`<section><h3>Loisirs</h3>${list(d.interets, 'sq')}</section>`);

  const main = [];
  for (const g of groupExperiences(d)) {
    main.push(`<section><h2>${esc(g.title)}</h2>${g.items
      .map(
        (e) => `<div class="job"><div class="poste">${esc(e.poste)}</div><div class="job-head"><span>${esc(
          e.entreprise || '',
        )}${e.lieu ? `, ${esc(e.lieu)}` : ''}</span><span class="tag">${esc(e.dates)}</span></div>${tasks(e)}</div>`,
      )
      .join('')}</section>`);
  }
  if (d.formation?.length)
    main.push(`<section><h2>Formation</h2>${d.formation
      .map(
        (f) => `<div class="edu"><div class="poste">${esc(f.diplome)}</div><div class="job-head"><span>${esc(
          f.etablissement,
        )}${f.lieu ? `, ${esc(f.lieu)}` : ''}${f.mention ? ` · ${esc(f.mention)}` : ''}</span><span class="tag">${esc(
          f.dates,
        )}</span></div></div>`,
      )
      .join('')}</section>`);
  if (d.certifications?.length) main.push(`<section><h2>Certifications</h2>${list(d.certifications, 'tasks')}</section>`);

  const css = `
html.multi { background: linear-gradient(to right, ${c.fond} 70mm, ${c.papier} 70mm); }
body { font-family: 'Open Sans', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.42; }
.page { display: grid; grid-template-columns: 70mm 1fr; grid-template-rows: auto 1fr; }
header { grid-column: 1 / -1; background: ${c.fond}; color: #fff; position: relative; display: flex; gap: 8mm; align-items: center; padding: 8mm 10mm 15mm 9mm; }
.photo { width: 44mm; height: 44mm; border-radius: 50%; overflow: hidden; border: 1.2mm solid #fff; flex: none; background: #e5eef0; position: relative; z-index: 2; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-family: 'Raleway', sans-serif; font-size: 3rem; font-weight: 800; color: ${c.fond}; }
h1 { font-family: 'Raleway', sans-serif; font-size: 2.6rem; font-weight: 800; text-transform: uppercase; margin: 0; letter-spacing: .03em; line-height: 1.05; }
.role { font-family: 'Raleway', sans-serif; font-weight: 700; letter-spacing: .18em; font-size: 1.15rem; margin: .35rem 0 .6rem; color: #bfe9ef; }
.profil { font-size: .95em; text-align: justify; opacity: .92; }
.wave { position: absolute; left: 0; bottom: -1px; width: 100%; height: 14mm; z-index: 1; }
aside { color: #eef2f3; padding: 4mm 7mm 8mm 9mm; }
.contact { list-style: none; margin-bottom: 1.2rem; } .contact li { display: flex; gap: .6rem; align-items: center; margin-bottom: .45rem; word-break: break-word; } .contact .ic { color: ${c.accent}; width: 1.1rem; height: 1.1rem; }
aside h3 { font-family: 'Raleway', sans-serif; text-align: center; text-transform: uppercase; letter-spacing: .2em; font-size: 1.15rem; font-weight: 700; border: 2px solid ${c.accent}; border-radius: 99px; padding: .3rem .5rem; margin: 0 0 .7rem; }
aside section { margin-bottom: 1.2rem; }
.sq { list-style: none; } .sq li { padding-left: 1rem; position: relative; margin-bottom: .3rem; } .sq li::before { content: ''; position: absolute; left: 0; top: .5em; width: .38rem; height: .38rem; background: ${c.accent}; }
.lang { margin-bottom: .5rem; } .lang-row { display: flex; justify-content: space-between; align-items: center; }
.pts { display: flex; gap: .22rem; } .pts i { width: .62rem; height: .62rem; border-radius: 50%; border: 1.5px solid ${c.accent}; } .pts i.on { background: ${c.accent}; }
.lvl { font-size: .82em; opacity: .75; }
main { padding: 4mm 9mm 8mm 8mm; background: ${c.papier}; }
body.multi main { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
h2 { font-family: 'Raleway', sans-serif; text-align: center; color: #fff; text-transform: uppercase; letter-spacing: .16em; font-size: 1.25rem; font-weight: 800; background: linear-gradient(90deg, ${c.accent2}, ${c.accent}); border-radius: 99px; padding: .4rem 1rem; margin: 0 auto .8rem; width: 92%; }
main section { margin-bottom: 1rem; }
.job, .edu { margin-bottom: .75rem; }
.poste { color: ${c.accent2}; font-weight: 700; font-size: 1.05em; border-bottom: 1.5px solid ${c.accent}; padding-bottom: .1rem; }
.job-head { display: flex; justify-content: space-between; align-items: flex-start; gap: .6rem; margin: .2rem 0 .3rem; }
.tag { background: ${c.accent}; color: #fff; font-size: .82em; font-weight: 600; padding: .1rem .55rem; white-space: nowrap; }
.tasks { list-style: none; } .tasks li { padding-left: 1rem; position: relative; margin-bottom: .12rem; } .tasks li::before { content: ''; position: absolute; left: .1rem; top: .5em; width: .36rem; height: .36rem; background: ${c.fond}; } .tasks li.res { font-style: italic; color: ${c.accent2}; }`;

  const wave = `<svg class="wave" viewBox="0 0 210 14" preserveAspectRatio="none"><defs><linearGradient id="g" x1="0" x2="1"><stop offset="0" stop-color="${c.accent}"/><stop offset="1" stop-color="${c.accent2}"/></linearGradient></defs><path d="M0 6 C 50 16, 120 -2, 210 8 L210 14 L0 14 Z" fill="url(#g)"/><path d="M0 11 C 60 18, 130 4, 210 12 L210 14 L0 14 Z" fill="${c.papier}"/><path d="M0 14 L70 14 L70 11.5 C 40 13.5, 20 13, 0 11 Z" fill="${c.fond}"/></svg>`;
  const body = `<div class="page">
<header>${photoHtml(d, photo)}<div><h1>${esc(d.prenom)} ${esc(d.nom)}</h1><div class="role">${esc(d.titre)}</div>${
    d.profil ? `<p class="profil">${esc(d.profil)}</p>` : ''
  }</div>${wave}</header>
<aside class="fit">${side.join('')}</aside>
<main class="fit">${main.join('')}</main></div>`;

  return shell({
    title: `CV – ${d.prenom} ${d.nom}`,
    fonts: 'family=Raleway:wght@600;700;800&family=Open+Sans:ital,wght@0,400;0,600;0,700;1,400',
    css,
    body,
    fs,
  });
};
