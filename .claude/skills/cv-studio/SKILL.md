---
name: cv-studio
description: Use when the user asks to create, redo, restyle or fix a CV / curriculum vitae / résumé for a client (or themselves), or to make a cover letter look consistent with a CV. Triggers — "fais un CV", "j'ai un client qui veut un CV", "refais le CV", "change le modèle / la couleur du CV", "CV pour …". Produces 1-page A4 PDFs in 6 designer styles (elegant, corporate, dynamique, vague, prestige, ocean) from a JSON file.
---

# CV Studio

1. Read `cv-studio/DESIGN-CV.md` first: design rules, writing rules, JSON format, commands and client workflow.
2. Put the client's data in `cv-studio/clients/<prenom-nom>/<prenom-nom>.json`. This folder is git-ignored: never commit client data, and never copy it into `cv-studio/exemples/`.
3. Generate the CV: `node cv-studio/generate.js <json> --modele tous` on a first draft, or `--modele <choice>` once the client has chosen.
4. Look at the generated PNG previews before sending anything to the user.
5. Send the PDF(s) to the user, then list the points to check with the client: overlapping dates, missing info, wording you softened. Never invent facts.
