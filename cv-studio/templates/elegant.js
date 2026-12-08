// Modèle « Élégant » : colonne sombre, accents dorés, grande photo ronde,
// frise chronologique. Inspiré des CV « Jemima » et « Sania ».
const {
  esc,
  icon,
  photoHtml,
  groupExperiences,
  contactItems,
  list,
  tasks,
  shell,
} = require('../lib/common');

const DEFAULT = { fond: '#1f272d', accent: '#c49a5a', texte: '#2b2f33', papier: '#faf8f4' };

module.exports = function elegant(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const side = [];
  side.push(
    `<section><h3>Contact</h3><ul class="contact">${contactItems(d)
      .map(([i, v]) => `<li><span class="bubble">${icon(i)}</span><span>${esc(v)}</span></li>`)
      .join('')}</ul></section>`,
  );
  if (d.competences?.length)
    side.push(`<section><h3>Compétences</h3>${list(d.competences, 'dots')}</section>`);
  if (d.qualites?.length)
    side.push(`<section><h3>Qualités</h3>${list(d.qualites, 'dots')}</section>`);
  if (d.interets?.length)
    side.push(`<section><h3>Centres d'intérêt</h3>${list(d.interets, 'dots')}</section>`);
  // Option : « languesAGauche »: true place les langues dans la colonne sombre.
  if (d.languesAGauche && d.langues?.length)
    side.push(
      `<section><h3>Langues</h3>${list(
        d.langues.map((l) => `${l.nom} : ${l.niveau}`),
        'dots',
      )}</section>`,
    );
  // Option : « informatiqueAGauche »: true place les logiciels dans la colonne sombre.
  if (d.informatiqueAGauche && d.logiciels?.length)
    side.push(`<section><h3>Informatique</h3>${list(d.logiciels, 'dots')}</section>`);

  const main = [];
  for (const g of groupExperiences(d)) {
    main.push(
      `<section><h2>${esc(g.title)}</h2><div class="timeline">${g.items
        .map(
          (e) =>
            `<div class="job"><div class="job-head"><div><b>${esc(e.poste)}</b>${
              e.entreprise
                ? ` <span class="org">– ${esc(e.entreprise)}${e.lieu ? `, ${esc(e.lieu)}` : ''}</span>`
                : ''
            }</div><span class="date">${esc(e.dates)}</span></div>${tasks(e)}</div>`,
        )
        .join('')}</div></section>`,
    );
  }
  if (d.formation?.length)
    main.push(
      `<section><h2>Formation</h2><div class="edu-grid">${d.formation
        .map(
          (f) =>
            `<div class="edu"><span class="ring">${icon('cap')}</span><div><b>${esc(f.diplome)}</b><div>${esc(
              f.etablissement,
            )}${f.lieu ? `, ${esc(f.lieu)}` : ''}</div><div class="muted">${esc(f.dates)}${
              f.mention ? ` · ${esc(f.mention)}` : ''
            }</div></div></div>`,
        )
        .join('')}</div></section>`,
    );
  const extra = [];
  if (!d.languesAGauche && d.langues?.length)
    extra.push(
      `<div class="edu"><span class="ring">${icon('lang')}</span><div><b>Langues</b>${list(
        d.langues.map((l) => `${l.nom} : ${l.niveau}`),
      )}</div></div>`,
    );
  if (!d.informatiqueAGauche && d.logiciels?.length)
    extra.push(
      `<div class="edu"><span class="ring">${icon('monitor')}</span><div><b>Informatique</b>${list([
        d.logiciels.join(', '),
      ])}</div></div>`,
    );
  if (d.certifications?.length)
    extra.push(
      `<div class="edu"><span class="ring">${icon('award')}</span><div><b>Certifications</b>${list(
        d.certifications,
      )}</div></div>`,
    );
  if (extra.length)
    main.push(
      `<section><h2>Informations complémentaires</h2><div class="edu-grid">${extra.join('')}</div></section>`,
    );

  const css = `
html.multi { background: linear-gradient(to right, ${c.fond} 68mm, ${c.papier} 68mm); }
body { font-family: 'Lato', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.42; }
html { background: ${c.papier}; }
.page { display: grid; grid-template-columns: 68mm 1fr; }
aside { background: ${c.fond}; border-right: 1.2mm solid ${c.accent}; color: #ece6dc; padding: 72mm 7mm 8mm 8mm; position: relative; }
body.multi aside { background: transparent; border-right-color: transparent; }
.photo { position: absolute; top: 7mm; left: 6mm; width: 60mm; height: 60mm; border-radius: 50%; border: 1.3mm solid ${c.accent}; overflow: hidden; background: #e9e1d4; z-index: 2; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-family: 'Montserrat', sans-serif; font-size: 3.4rem; font-weight: 700; color: ${c.fond}; }
aside h3 { font-family: 'Montserrat', sans-serif; font-size: 1.25rem; font-weight: 600; text-transform: uppercase; color: ${c.accent}; margin: 0 0 .5rem; padding-bottom: .35rem; border-bottom: 1px solid ${c.accent}; }
aside section { margin-bottom: 1.4rem; }
aside li { margin-bottom: .32rem; }
.dots { list-style: none; } .dots li { padding-left: .9rem; position: relative; } .dots li::before { content: ''; position: absolute; left: 0; top: .55em; width: .32rem; height: .32rem; border-radius: 50%; background: #ece6dc; }
.contact { list-style: none; } .contact li { display: flex; gap: .55rem; align-items: center; word-break: break-word; }
.bubble { width: 1.75rem; height: 1.75rem; border-radius: 50%; background: ${c.accent}; color: ${c.fond}; display: flex; align-items: center; justify-content: center; flex: none; }
.bubble .ic { width: .95rem; height: .95rem; }
main { padding: 11mm 11mm 8mm 10mm; position: relative; }
body.multi main { -webkit-box-decoration-break: clone; box-decoration-break: clone; }
h1 { font-family: 'Montserrat', sans-serif; font-weight: 600; font-size: 2.9rem; line-height: 1.05; margin: 0; text-transform: uppercase; color: ${c.fond}; letter-spacing: .02em; }
h1 span { color: ${c.accent}; }
.role { font-family: 'Montserrat', sans-serif; text-transform: uppercase; letter-spacing: .08em; font-size: 1.3rem; margin: .5rem 0 .8rem; padding-bottom: .8rem; border-bottom: 1px solid ${c.accent}; }
.profil { text-align: justify; line-height: 1.6; }
h2 { font-family: 'Montserrat', sans-serif; font-weight: 600; font-size: 1.3rem; text-transform: uppercase; color: ${c.accent}; margin: 1.15rem 0 .65rem; padding-bottom: .3rem; border-bottom: 1px solid ${c.accent}; }
.timeline { border-left: 1px solid ${c.accent}; margin-left: .3rem; padding-left: 1.1rem; }
.job { position: relative; margin-bottom: .75rem; }
.job::before { content: ''; position: absolute; left: -1.48rem; top: .28rem; width: .7rem; height: .7rem; border-radius: 50%; background: ${c.accent}; }
.job-head { display: flex; justify-content: space-between; gap: .8rem; margin-bottom: .2rem; }
.job-head b { text-transform: uppercase; font-weight: 700; color: ${c.fond}; }
.org { text-transform: uppercase; font-size: .92em; }
.date { color: ${c.accent}; font-size: .9em; white-space: nowrap; }
.tasks { padding-left: 1rem; } .tasks li { margin-bottom: .12rem; } .tasks li.res { font-style: italic; color: ${c.fond}; }
.edu-grid { display: grid; grid-template-columns: 1fr 1fr; gap: .6rem 1.2rem; }
.edu { display: flex; gap: .6rem; }
.ring { width: 2rem; height: 2rem; border-radius: 50%; border: 1.5px solid ${c.accent}; color: ${c.accent}; display: flex; align-items: center; justify-content: center; flex: none; }
.ring .ic { width: 1rem; height: 1rem; }
.edu b { text-transform: uppercase; font-size: .95em; color: ${c.fond}; }
.edu ul { padding-left: .9rem; }
.muted { color: #7a7368; font-size: .92em; }`;

  const body = `<div class="page">
<aside class="fit">${photoHtml(d, photo)}${side.join('')}</aside>
<main class="fit"><h1>${esc(d.prenom)} <span>${esc(d.nom)}</span></h1><div class="role">${esc(d.titre)}</div>
${d.profil ? `<p class="profil">${esc(d.profil)}</p>` : ''}${main.join('')}</main></div>`;

  return shell({
    title: `CV – ${d.prenom} ${d.nom}`,
    fonts: 'family=Montserrat:wght@500;600;700&family=Lato:ital,wght@0,400;0,700;1,400',
    css,
    body,
    fs,
  });
};
