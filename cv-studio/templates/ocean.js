// Modèle « Océan » : colonne ardoise, rubans bleu-vert en dégradé qui
// débordent de la colonne, en-tête arrondi, niveaux en petits blocs.
// Inspiré du CV « Jhony Killer ».
const { esc, icon, photoHtml, groupExperiences, contactItems, langScore, label, score, hobbyIcon, tasks, shell } = require('../lib/common');

const DEFAULT = { fond: '#22363b', accent: '#5f97a6', accent2: '#3f7483', texte: '#2a3236', papier: '#ffffff' };

module.exports = function ocean(d, photo, fs) {
  const c = { ...DEFAULT, ...(d.couleurs || {}) };
  const blocks = (v) => {
    const n = Math.max(1, Math.round(v / 20));
    return `<span class="blocks">${[1, 2, 3, 4, 5].map((k) => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  };
  const side = [];
  side.push(`<section><h3>Contact</h3><ul class="contact">${contactItems(d)
    .map(([i, v]) => `<li><span class="ring">${icon(i)}</span><span>${esc(v)}</span></li>`)
    .join('')}</ul></section>`);
  if (d.langues?.length)
    side.push(`<section><h3>Langues</h3><ul class="lvl">${d.langues
      .map((l) => `<li><span>${esc(l.nom)}</span>${blocks(langScore(l))}</li>`)
      .join('')}</ul></section>`);
  if (d.competences?.length)
    side.push(`<section><h3>Compétences</h3><ul class="lvl">${d.competences
      .map((x) => (score(x) != null ? `<li><span>${esc(label(x))}</span>${blocks(score(x))}</li>` : `<li class="sq">${esc(label(x))}</li>`))
      .join('')}</ul></section>`);
  if (d.logiciels?.length) side.push(`<section><h3>Informatique</h3><ul class="lvl">${d.logiciels.map((x) => `<li class="sq">${esc(label(x))}</li>`).join('')}</ul></section>`);
  if (d.qualites?.length) side.push(`<section><h3>Qualités</h3><ul class="lvl">${d.qualites.map((x) => `<li class="sq">${esc(x)}</li>`).join('')}</ul></section>`);
  if (d.interets?.length)
    side.push(`<section><h3>Loisirs</h3><div class="hobbies">${d.interets
      .map((h) => `<div><span class="disc">${icon(hobbyIcon(h))}</span><small>${esc(h)}</small></div>`)
      .join('')}</div></section>`);

  const main = [];
  const h2 = (ic, t) => `<h2>${icon(ic)}<span>${esc(t)}</span></h2>`;
  if (d.profil) main.push(`<section>${h2('user', 'Profil')}<p class="profil">${esc(d.profil)}</p></section>`);
  if (d.formation?.length)
    main.push(`<section>${h2('cap', 'Formation')}${d.formation
      .map(
        (f) => `<div class="item"><div class="when">${esc(f.dates)}</div><div class="what">${esc(f.diplome)}</div><div>${esc(f.etablissement)}${
          f.lieu ? `, ${esc(f.lieu)}` : ''
        }${f.mention ? ` · ${esc(f.mention)}` : ''}</div></div>`,
      )
      .join('')}</section>`);
  for (const g of groupExperiences(d))
    main.push(`<section>${h2('monitor', g.title)}${g.items
      .map(
        (e) => `<div class="item"><div class="when">${esc(e.dates)}</div><div class="what">${esc(e.poste)}</div><div class="org">${esc(e.entreprise || '')}${
          e.lieu ? `, ${esc(e.lieu)}` : ''
        }</div>${tasks(e)}</div>`,
      )
      .join('')}</section>`);
  if (d.certifications?.length) main.push(`<section>${h2('award', 'Certifications')}<ul class="tasks">${d.certifications.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`);
  if (d.references?.length)
    main.push(`<section>${h2('users', 'Références')}${d.references
      .map((r) => `<div class="item"><div class="what">${esc(r.nom)}</div><div>${esc([r.fonction, r.telephone].filter(Boolean).join(' · '))}</div></div>`)
      .join('')}</section>`);

  const grad = `linear-gradient(90deg, ${c.accent}, ${c.accent2})`;
  const css = `
body { font-family: 'Open Sans', 'Inter', sans-serif; color: ${c.texte}; font-size: 1rem; line-height: 1.45; }
html { background: ${c.papier}; }
html.multi { background: linear-gradient(to right, ${c.accent} 7mm, ${c.fond} 7mm, ${c.fond} 79mm, ${c.papier} 79mm); }
.page { display: grid; grid-template-columns: 79mm 1fr; }
.strip { position: absolute; left: 0; top: 0; bottom: 0; width: 7mm; background: linear-gradient(180deg, ${c.accent}, ${c.accent2}); }
.col { position: absolute; left: 7mm; top: 0; bottom: 0; width: 72mm; background: ${c.fond}; }
body.multi .strip, body.multi .col { display: none; }
.head { position: absolute; left: 79mm; right: 0; top: 0; height: 46mm; background: linear-gradient(120deg, ${c.accent2}, ${c.accent}); border-bottom-right-radius: 22mm; }
.ident { position: absolute; left: 88mm; top: 11mm; right: 10mm; color: #fff; z-index: 2; }
h1 { margin: 0; font-family: 'Barlow', sans-serif; font-weight: 500; font-size: 2.9rem; letter-spacing: .04em; text-transform: uppercase; line-height: 1.05; }
.role { font-family: 'Barlow', sans-serif; font-weight: 500; font-size: 1.6rem; letter-spacing: .06em; text-transform: uppercase; opacity: .95; }
.photo { position: absolute; left: 15mm; top: 9mm; width: 52mm; height: 52mm; border-radius: 50%; overflow: hidden; background: #d9e6ea; z-index: 2; }
.photo img { width: 100%; height: 100%; object-fit: cover; }
.photo.initials { display: flex; align-items: center; justify-content: center; font-family: 'Barlow', sans-serif; font-size: 3.6rem; font-weight: 600; color: ${c.fond}; }
.c1 { position: absolute; left: 12mm; top: 6mm; width: 9mm; height: 9mm; border-radius: 50%; background: ${c.accent}; opacity: .55; z-index: 3; }
.c2 { position: absolute; left: 56mm; top: 44mm; width: 15mm; height: 15mm; border-radius: 50%; background: ${c.accent}; opacity: .6; z-index: 3; }
.c3 { position: absolute; right: 14mm; bottom: 12mm; width: 26mm; height: 26mm; border-radius: 50%; background: ${c.accent}; opacity: .12; }
.c4 { position: absolute; right: 8mm; bottom: 34mm; width: 8mm; height: 8mm; border-radius: 50%; background: ${c.accent}; opacity: .18; }
.foot { position: absolute; left: 79mm; right: 0; bottom: 0; height: 6mm; background: ${grad}; }
aside { position: relative; color: #e8eef0; padding: 68mm 6mm 8mm 13mm; }
aside h3 { position: relative; margin: 0 0 .7rem -9mm; padding: .35rem .5rem; background: ${grad}; color: #fff; font-family: 'Barlow', sans-serif; font-weight: 500; font-size: 1.55rem; letter-spacing: .1em; text-transform: uppercase; text-align: center; border-top-right-radius: 1.5mm; border-bottom-right-radius: 1.5mm; }
aside h3::after { content: ''; position: absolute; left: 0; bottom: -2.2mm; border-top: 2.2mm solid ${c.accent2}; border-left: 3mm solid transparent; filter: brightness(.6); }
aside section { margin-bottom: 1.2rem; }
.contact { list-style: none; } .contact li { display: flex; gap: .6rem; align-items: center; margin-bottom: .45rem; word-break: break-word; font-size: .95em; }
.ring { width: 1.8rem; height: 1.8rem; border-radius: 50%; border: 1.5px solid #e8eef0; display: flex; align-items: center; justify-content: center; flex: none; } .ring .ic { width: .95rem; height: .95rem; }
.lvl { list-style: none; } .lvl li { display: flex; justify-content: space-between; align-items: center; gap: .5rem; margin-bottom: .4rem; text-transform: uppercase; font-size: .92em; letter-spacing: .03em; }
.lvl li.sq { display: block; text-transform: none; letter-spacing: 0; font-size: 1em; padding-left: .95rem; position: relative; margin-bottom: .28rem; } .lvl li.sq::before { content: ''; position: absolute; left: 0; top: .52em; width: .4rem; height: .4rem; background: ${c.accent}; }
.blocks { display: flex; gap: .15rem; flex: none; } .blocks i { width: .85rem; height: .4rem; background: rgba(255,255,255,.18); } .blocks i.on { background: #d7e3e6; }
.hobbies { display: grid; grid-template-columns: repeat(4, 1fr); gap: .3rem; text-align: center; } .hobbies small { display: block; font-size: .75em; line-height: 1.15; margin-top: .15rem; }
.disc { width: 2.4rem; height: 2.4rem; border-radius: 50%; background: #fff; color: ${c.fond}; display: flex; align-items: center; justify-content: center; margin: 0 auto; } .disc .ic { width: 1.2rem; height: 1.2rem; }
main { position: relative; padding: 52mm 0 12mm 8mm; }
h2 { display: flex; align-items: center; gap: .6rem; margin: 0 0 .65rem; padding: .32rem 1.2rem; background: ${grad}; color: #fff; border-radius: 99px 0 0 99px; font-family: 'Barlow', sans-serif; font-weight: 500; font-size: 1.6rem; letter-spacing: .08em; text-transform: uppercase; }
h2 .ic { width: 1.2rem; height: 1.2rem; }
main section { margin-bottom: 1rem; }
main section > :not(h2) { margin-right: 10mm; }
.profil { text-align: justify; }
.item { margin-bottom: .65rem; break-inside: avoid; }
.when { font-weight: 700; font-size: .92em; }
.what { font-weight: 700; text-transform: uppercase; font-size: .95em; }
.org { color: #55656b; font-style: italic; margin-bottom: .1rem; }
.tasks { padding-left: 1rem; } .tasks li { margin-bottom: .1rem; } .tasks li.res { color: ${c.accent2}; font-weight: 600; }`;

  const body = `<div class="page"><div class="strip"></div><div class="col"></div><div class="head"></div>
<div class="ident"><h1>${esc(d.prenom)} ${esc(d.nom)}</h1><div class="role">${esc(d.titre)}</div></div>
${photoHtml(d, photo)}<div class="c1"></div><div class="c2"></div><div class="c3"></div><div class="c4"></div><div class="foot"></div>
<aside class="fit">${side.join('')}</aside>
<main class="fit">${main.join('')}</main></div>`;

  return shell({
    title: `CV – ${d.prenom} ${d.nom}`,
    fonts: 'family=Barlow:wght@400;500;600&family=Open+Sans:ital,wght@0,400;0,600;0,700;1,400',
    css,
    body,
    fs,
  });
};
