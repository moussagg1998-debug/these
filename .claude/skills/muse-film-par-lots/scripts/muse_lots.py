# -*- coding: utf-8 -*-
"""
muse_lots.py — écrit tous les prompts d'un acte tourné sur MUSE (Meta AI), par lots de 6.

Entrée : un fichier projet JSON (voir exemple/projet-exemple.json).
Sortie, dans le dossier choisi :
  1-REFERENCES-A-FAIRE.txt   les prompts ChatGPT des feuilles de personnages (8 vues) et des décors vides
  2-IMAGES-A-FAIRE.txt       un prompt ChatGPT par plan : l'IMAGE DE DÉPART de chaque vidéo
  LOT-1/PROMPT-LOT-1.txt     le message unique à coller dans Muse avec les 6 images du lot
  LOT-2/...                  (un dossier par lot de 6 plans)
  COMMENT-FAIRE.txt          les étapes, dans l'ordre

Usage :
  python3 muse_lots.py projet.json DOSSIER_DE_SORTIE [--taille-lot 6]

Le script refuse d'écraser un fichier existant et vérifie les règles qui font échouer Muse :
une seule phrase par tour de parole, 2 répliques au plus par clip, par 2 personnes différentes.
"""
import json, os, re, sys

# ------------------------------------------------------------------ styles
STYLE_IMAGE = {
    "realiste": ("Ultra-realistic cinematic drama film still, premium movie poster aesthetic, attractive and elegant adult characters, "
                 "rich natural skin tones, realistic skin textures, expressive eyes, authentic facial emotions, warm cinematic lighting, "
                 "deep shadows, realistic proportions, professional color grading, exceptional visual detail, consistent character identity, "
                 "no artificial plastic skin, no distorted faces, no watermark."),
    "3d": ("High-end 3D animated feature film still, stylised characters with large expressive eyes, smooth satin skin with no pores, "
           "simplified sculpted noses, soft rounded features, cinematic animation lighting, rich colours, consistent character identity, "
           "no photographic skin texture, no watermark."),
}
STYLE_VIDEO = {
    "realiste": "Photorealistic cinematic drama film, real humans, 35 mm film look, exactly the realistic style of the image",
    "3d": "3D animated feature film, exactly the stylised 3D animation style of the image",
}
VERROU_3D = ("3D ANIMATION LOCK, EVEN IN CLOSE-UP: every person stays a stylised 3D animated character from the first frame to the last frame, "
             "exactly as drawn in the attached image: large stylised eyes, big shiny irises, a simplified sculpted nose, smooth satin animated skin "
             "with no pores, no wrinkles, no stubble hairs and no photographic skin texture. The style never drifts towards a real human or a "
             "photograph, even when the face is close to the camera: the frame at 9.9 seconds is the same 3D style as the frame at 0.0 seconds.")


def phrases(t):
    return [x for x in re.split(r"[.?!]+", t.replace("...", "…")) if x.strip()]


class Projet:
    def __init__(self, j):
        self.j = j
        self.P = j["personnages"]
        self.D = j["decors"]
        self.langue = j.get("langue", "French")
        self.accent = j.get("accent", "a natural accent")
        self.style = j.get("style", "realiste")
        self.format = j.get("format", "16:9")
        assert self.format in ("16:9", "9:16"), "format = 16:9 ou 9:16"
        self.vertical = self.format == "9:16"
        self.moteur = j.get("moteur", "muse")
        assert self.moteur in ("muse", "omni"), "moteur = muse ou omni"
        self.F = "9:16 VERTICAL portrait (phone screen, TikTok)" if self.vertical else "16:9 HORIZONTAL"
        self.F_FR = "9:16 PORTRAIT (vertical, TikTok)" if self.vertical else "16:9 PAYSAGE"
        assert self.style in STYLE_IMAGE, "style = realiste ou 3d"

    # ---------------------------------------------------------- aides
    def et(self, k):
        return self.P[k]["etiquette"]

    def pron(self, k):
        return self.P[k].get("pronom", "her")

    def visage_png(self, k):
        return self.P[k]["image"].split("-")[0] + "-VISAGE"

    # ---------------------------------------------------------- RÉFÉRENCES (ChatGPT)
    def feuille(self, k):
        p = self.P[k]
        gab = ("Character turnaround reference sheet, 16:9 horizontal landscape image, pure white seamless studio background, soft even studio "
               "light, clean empty white space between the views. The SAME single person is shown EIGHT times, with the identical face, identical "
               "hair, identical skin tone and identical outfit in every view. TOP ROW, four large head-and-shoulders close-ups, sharp focus on the "
               "eyes, neutral calm expression: (1) facing the camera; (2) three-quarter view, head turned to the left; (3) three-quarter view, head "
               "turned to the right; (4) exact side profile. BOTTOM ROW, four full-body views, head to toe, both feet visible, standing straight, "
               "arms relaxed along the body: (5) facing the camera; (6) three-quarter view; (7) exact side profile; (8) seen from the back. ")
        if p.get("base"):
            corps = (f"The person is EXACTLY the same person as on the attached sheet {p['base']} and the attached close-up {self.visage_png(k)}: "
                     f"the same face, the same age of {p['age']}, the same body, the same skin. ONLY THE OUTFIT CHANGES (another day): "
                     f"Hair: {p['cheveux']}. Clothing: {p['tenue']}. Always worn: {p['objet']}. ")
            charger = f"{p['base']}.png + {self.visage_png(k)}.png"
        else:
            corps = f"The person: {p['visage']}. Hair: {p['cheveux']}. Clothing: {p['tenue']}. Always worn: {p['objet']}. "
            charger = "rien"
        fin = ("Every one of the eight views is clearly the SAME person: same face shape, same nose, same eyes, same lips, same hairline, same "
               "skin tone, same height. The image contains only the eight views on white, with no text.")
        return charger, STYLE_IMAGE[self.style] + " " + gab + corps + fin

    def decor(self, nom):
        d = self.D[nom]
        return (STYLE_IMAGE[self.style] + " EMPTY film set, " + ("9:16 VERTICAL portrait image, tall framing showing the set from floor to ceiling" if self.vertical else "16:9 horizontal landscape") + ", nobody in the frame, wide establishing view at eye level. "
                + d["texte"] + " Light: " + d["lumiere"] + ". Every object named here is clearly visible, once, in its place.")

    # ---------------------------------------------------------- IMAGE DE DÉPART (ChatGPT)
    def image_depart(self, s, chemin_de):
        d = self.D[s["lieu"]]
        persos = s.get("persos", [])
        objets = list(s.get("decor_objets", d["objets"])) + list(s.get("tenus", []))
        ch = []
        if s.get("base"):
            ch.append(chemin_de(s["base"]))
        for k in persos:
            ch.append(f"REFERENCES/{self.P[k]['image']}.png + REFERENCES/{self.visage_png(k)}.png")
        if not d.get("sans_image"):
            ch.append(f"REFERENCES/{s['lieu']}.png")
        charger = ", ".join(ch) if ch else "rien"
        t = STYLE_IMAGE[self.style] + " Film still, " + self.F + ". "
        if s.get("base"):
            t += (f"This image is the next shot of the attached image {s['base']}: the same place, the same light, the same clothes, the same "
                  f"objects and the same faces, seen from the framing written below. ")
        t += ("The place is " + ("exactly the attached set image " + s["lieu"] + ": " if not d.get("sans_image") else "") + d["texte"]
              + " Light: " + d["lumiere"] + ". ")
        if persos:
            n = len(persos)
            t += f"Exactly {n} {'person' if n == 1 else 'people'} in the image, each person shown once. "
            for k in persos:
                p = self.P[k]
                t += (f"{k.capitalize()}, exactly the person of the attached {p['image']} and {self.visage_png(k)} (the same face, the same age of "
                      f"{p['age']}, the same body, the same hair, the same outfit, {p['objet']}): {s['places'][k]} ")
            if s.get("figurants"):
                t += f"Also in the image, without any visible face: {s['figurants']}. "
            t += "Each face is copied exactly from its sheet: same face shape, cheeks, nose, eyes, lips and age. "
            if s.get("expr"):
                t += "Expressions: " + " ".join(f"{k.capitalize()}: {v}" for k, v in s["expr"].items()) + " "
        else:
            t += "Nobody in the image: no person, no face, no hand. "
        t += f"Objects visible, each one once, in its place: {'; '.join(objets)}. Framing: {s['cadre']}. "
        if s.get("bords"):
            t += f"Frame edges: {s['bords']} "
        if persos:
            t += (s.get("regard") or "Every gaze is on the other person or down; every mouth is CLOSED; nobody looks at the camera.") + " "
        t += (f"The only written words in the image are {s['texte_ecrit']}, sharp and legible." if s.get("texte_ecrit")
              else "No added text, no caption, no watermark.")
        return charger, t

    # ---------------------------------------------------------- PROMPT D'UNE VIDÉO (Muse)
    def clip(self, s):
        P, d = self.P, self.D[s["lieu"]]
        persos = s.get("persos", [])
        reps = [tuple(r) for r in s.get("repliques", [])]
        for r in reps:
            assert len(phrases(r[4])) == 1, f"{s['id']} : UNE seule phrase par tour de parole (sinon Muse donne la 2e à l'autre) : {r[4]}"
        assert len(reps) <= 2, f"{s['id']} : 2 répliques au plus par clip de 10 s : couper la scène en deux plans"
        if len(reps) == 2:
            assert reps[0][2] != reps[1][2], f"{s['id']} : deux répliques = deux personnes différentes"
        for r in reps:
            assert r[2] in persos, f"{s['id']} : {r[2]} parle mais n'est pas dans persos"
        n = len(persos)
        noms = ", ".join(self.et(k) for k in persos)
        objets = list(s.get("decor_objets", d["objets"])) + list(s.get("tenus", []))
        o = []
        o.append(f"ANIMATE THE ATTACHED IMAGE {s['id']}: it is the FIRST FRAME of the video. {STYLE_VIDEO[self.style]}, "
                 f"{self.F}, 10 seconds, one single uninterrupted take.")
        o.append("THE FACES COME FROM THE IMAGE: every person keeps exactly the face, the age, the body, the hair, the clothes and the accessories "
                 "that this person has in the attached image, from the first frame to the last frame. The room, the light and every object stay "
                 "exactly as they are in the attached image. The attached image is more important than any other instruction.")
        if self.style == "3d":
            o.append(VERROU_3D)
        if n == 0:
            o.append("CAST: NOBODY. There is no person, no face and no hand in the whole clip; the place stays empty of people from the first to the last frame.")
        else:
            o.append(f"CAST, CLOSED: exactly {n} named {'person' if n == 1 else 'people'}, the ones already in the image: {noms}. "
                     + (f"Apart from them, only {s['figurants']}: they stay still, seen from behind, no face visible, silent. " if s.get("figurants")
                        else "The background stays empty of people. ")
                     + "Each person has exactly two hands and two arms.")
        o.append("OBJECTS, CLOSED INVENTORY, the ONLY objects in the frame, each one ONCE, in its exact place from the first frame to the last frame: "
                 + "; ".join(objets) + ". These are the only objects in the frame. Each one keeps its place, its size, its colour and its number. "
                 "Nobody touches any object except what is written in WHAT MOVES; no object slides, falls, rolls, opens, changes or appears by itself; "
                 "nothing new is placed in anyone's hands.")
        if s.get("bords"):
            o.append("FRAME EDGES, LOCKED for the whole 10 seconds: " + s["bords"]
                     + " Nothing enters the frame from any edge: no foot, no hand, no head, no object, no person.")
        o.append("THE SET IS LOCKED FOR THE WHOLE 10 SECONDS: the background is exactly the background of the attached image from the first frame to the "
                 "last frame: the same walls, the same colours, the same doors and windows, the same light and the same shadows, in the same places. "
                 "The camera keeps this exact framing: one fixed shot, no cut to a closer shot, no zoom in, no zoom out, no pan, no reframing on a face. "
                 "The frame at 9.9 seconds shows the same place, from the same angle, as the frame at 0.0 seconds.")
        if s.get("places") and s.get("libre"):
            o.append("PLACES AT THE FIRST FRAME: " + " ".join(f"{self.et(k)}: {v}" for k, v in s["places"].items())
                     + " Each person then follows exactly the movement written in WHAT MOVES, and nothing else; each face stays exactly the face of "
                       "the attached image from the first to the last frame, from every angle.")
        elif s.get("places"):
            o.append("PLACES AND HEADS, LOCKED: " + " ".join(f"{self.et(k)}: {v}" for k, v in s["places"].items())
                     + " Each person keeps this exact place, this body position and this head orientation for the whole clip; feet stay still; "
                       "heads stay turned the same way; every gaze stays on the other person or down.")
        if not reps:
            o.append("SILENCE: nobody speaks in this clip. " + ("Every mouth stays closed for the whole 10 seconds; " if n else "")
                     + "there is no dialogue, no voice and no narrator; the only sound is the ambient sound written below.")
        else:
            k0 = reps[0][2]
            o.append(f"{self.et(k0)} SPEAKS FROM THE VERY FIRST FRAME, ON SCREEN: at 0.0 seconds {k0}'s mouth is already open on the first word; "
                     "voice and lips start at the same instant. It is dialogue acted on screen, the voice coming from the visible moving lips, never a narrator's voice.")
            parleurs = [k for k in persos if any(r[2] == k for r in reps)]
            voix = " ".join(f"{self.et(k)} speaks with {self.pron(k)} own voice, always the same in every video of this film: {P[k]['voix']}." for k in parleurs)
            contraste = " ".join(P[k]["contraste"] for k in parleurs if P[k].get("contraste"))
            o.append("VOICES, ONE PRECISE VOICE PER PERSON (this film has many different voices; never use a default or generic voice): "
                     f"{voix} {contraste} Each voice comes only from its own person's mouth. If two people speak in this clip, their two voices are "
                     "clearly different in pitch, texture and speed: nobody could mistake one for the other.")
            o.append("SMOOTH, FLUENT SPEECH: each sentence is spoken in one smooth, continuous flow, at a natural calm speed, like a professional actor: "
                     "clear articulation, every word pronounced ONCE, fully and cleanly, from the first word to the last word. The speech flows without "
                     "any stutter, stammer, repeated syllable, repeated word, false start, hesitation sound or mumbling. The lips move in perfect sync with each word.")
            dial = [f"DIALOGUE, WORD FOR WORD: everyone speaks {self.langue.upper()} with {self.accent}. There are exactly {len(reps)} spoken "
                    f"sentence{'s' if len(reps) > 1 else ''} in this clip, each one said once by its owner, and nothing else is said."]
            for i, (a, b, k, ton, txt) in enumerate(reps, 1):
                dial.append(f"SENTENCE {i}, owner {k}, [{a}-{b} s]: {self.et(k)} says, {ton}, from {k}'s own moving mouth: « {txt} »")
            o.append("\n".join(dial))
            tab = ["WHICH MOUTH MOVES, SECOND BY SECOND:"]
            for (a, b, k, _, _) in reps:
                autres = [x for x in persos if x != k]
                tab.append(f"from {a} s to {b} s: ONLY {k}'s mouth moves and {k}'s voice is heard"
                           + ("; " + "; ".join(f"{x}'s lips stay pressed together and still" for x in autres) if autres else "") + ".")
            o.append(" ".join(tab))
            if len(reps) == 2:
                (_, _, k1, _, _), (_, _, k2, _, _) = reps
                o.append(f"TURN-TAKING, STRICT ORDER: first {k1} says SENTENCE 1 completely, alone, from {k1}'s own lips, while {k2} stays silent with "
                         f"closed lips. Then one second of silence where every mouth is closed. Then {k2} says SENTENCE 2 completely, alone, from {k2}'s "
                         f"own lips, while {k1} stays silent with closed lips. {k1} never says SENTENCE 2; {k2} never says SENTENCE 1; nobody repeats, "
                         "finishes or echoes the other person's sentence; the two voices never overlap.")
            else:
                o.append(f"ONE SPEAKER ONLY: {k0} is the only person who speaks in this clip, once; no other voice, no answer, no echo.")
            if s.get("ecoute"):
                o.append("WHILE LISTENING: " + " ".join(f"{self.et(k)}, while the other speaks: {v}" for k, v in s["ecoute"].items()))
            muets = [k for k in persos if k not in parleurs]
            if muets:
                o.append(" ".join(f"{self.et(m)} stays silent for the whole clip, lips pressed together." for m in muets))
        if s.get("emotions"):
            o.append("EMOTIONS, LOCKED PER PERSON from the first frame to the last frame: "
                     + " ".join(f"{self.et(k)}: {v}" for k, v in s["emotions"].items())
                     + " Each person keeps their own emotion; the feelings of one person stay with that person.")
        if s.get("libre"):
            o.append("WHAT MOVES: " + s["gestes"] + " Each face stays the same face while the body moves. Everything else stays still.")
        elif n:
            o.append("WHAT MOVES: " + s["gestes"] + " Heads stay in the same position: only the eyes, the mouths and the hands move. Everything else stays still.")
        else:
            o.append("WHAT MOVES: " + s["gestes"] + " Everything else stays still.")
        o.append("NOTHING NEW APPEARS: from the first frame to the last frame, no new person, no passer-by, no extra hand, no new object, no animal and "
                 "no vehicle enters the frame; nothing appears out of nowhere and nothing disappears. There is no cut, no change of scene, no jump to "
                 "another place or another person, no zoom: the whole clip is the attached first image coming to life, and only the movements written "
                 "in WHAT MOVES happen.")
        if reps:
            o.append(f"AFTER THE LAST SENTENCE (from {reps[-1][1]} s to 10 s): every mouth stays closed and still; nobody speaks again, nobody repeats a "
                     "word; the faces keep the same expression, calmly breathing, in the same place, in the same set.")
        o.append("THE LAST IMAGE at 10 seconds: " + s["fin"] + " The last seconds are the same shot as the first second, with the same framing and the "
                 "same set, until the very end.")
        o.append(f"CAMERA: {s['cadre']}. The camera stays perfectly still for the whole 10 seconds, like a photograph on a tripod: the same distance, the "
                 "same angle and the same framing from the first frame to the last frame, in one single take. Real-time speed, natural human movements.")
        o.append(f"SOUND: {s['son']}; the voices are clear and in front." if reps else f"SOUND: only {s['son']}. No music.")
        chk = ([f"exactly {n} named {'person' if n == 1 else 'people'}, with the faces of the attached first image",
                "the same outfits and accessories from start to end"] if n else ["nobody in the image"])
        chk.append("every object of the inventory present once, in its place")
        if reps:
            chk += ["each sentence said word for word, once, by its owner only, lips moving from the first frame",
                    "each voice matches its own VOICES description (age, pitch, texture, speed), and two people never share the same voice"]
        else:
            chk.append("no voice at all, every mouth closed")
        chk.append("one still camera, one single take, the same place and the same people from start to end, nothing new appearing")
        o.append("FINAL CHECK before delivering: " + "; ".join(chk) + ".")
        return "\n\n".join(o) + "\n"

    # ---------------------------------------------------------- PROMPT COURT (Gemini Omni Flash, Google Flow)
    def clip_omni(self, s):
        """Prompt court (~150-250 mots) pour Omni Flash : intention, mouvement, ce qui reste stable, répliques entre guillemets."""
        self.clip(s)  # mêmes vérifications que pour Muse (1 phrase par tour, 2 répliques max…)
        persos = s.get("persos", [])
        reps = [tuple(r) for r in s.get("repliques", [])]
        style = ("Photorealistic cinematic drama, 35 mm film look" if self.style == "realiste"
                 else "High-end stylised 3D animated feature film, the same 3D style as the image in every frame")
        o = [f"Animate this image as the first frame. One continuous shot, static locked-off camera, no cuts, no zoom, "
             f"{'vertical 9:16' if self.vertical else 'horizontal 16:9'}, 10 seconds. {style}, exactly the look and light of the image."]
        if persos:
            o.append(f"Only {'this person' if len(persos) == 1 else 'these ' + str(len(persos)) + ' people'}, "
                     + ", ".join(self.et(k) for k in persos)
                     + ": faces, headwear, clothes and accessories stay exactly as in the image for the whole clip"
                     + ("; each face stays the same face while the body moves. " if s.get("libre") else "; heads stay in place. ")
                     + "
                     "The set and every object stay exactly the same; nobody else appears.")
        else:
            o.append("Nobody in the frame for the whole clip; the place and every object stay exactly the same.")
        o.append("Action: " + s["gestes"])
        if reps:
            parleurs = []
            for r in reps:
                if r[2] not in parleurs:
                    parleurs.append(r[2])
            lignes = []
            for i, (a, b, k, ton, txt) in enumerate(reps):
                qui = self.et(k)
                verbe = "says" if i == 0 else "then replies"
                lignes.append(f"{qui} {verbe}, {ton}, in {self.langue} with {self.accent}: \"{txt}\"")
            o.append("Dialogue, on screen, lip-synced, each line spoken once, fluently: " + " ".join(lignes)
                     + (" Only the speaker's lips move; the listener keeps lips closed." if len(persos) > 1 else "")
                     + f" Speech starts right away and ends by {reps[-1][1]} s; after that every mouth stays closed.")
            o.append("Voices: " + " ".join(f"{self.et(k)}: {self.P[k]['voix']}." for k in parleurs))
        else:
            o.append("Silence: nobody speaks" + (", every mouth stays closed." if persos else "."))
        if s.get("emotions"):
            o.append("Emotions: " + " ".join(f"{k.capitalize()}: {v}" for k, v in s["emotions"].items()))
        o.append("Last frame: " + s["fin"])
        o.append(f"Sound: {s['son']}. No music, no subtitles, no narrator.")
        return "\n".join(o) + "\n"

    # ---------------------------------------------------------- EN-TÊTE D'UN LOT (Muse)
    def entete_lot(self, lot):
        nb = len(lot)
        L = [f"I am sending you {nb} images and {nb} video prompts. Please generate {nb} SEPARATE videos, one video per image, in this order. "
             "Each video starts from its own image as its first frame and follows only its own prompt. The images are:"]
        for i, s in enumerate(lot, 1):
            L.append(f"- image {i}, {s['id']}: {s['description']}")
        L.append(f"Video 1 uses only image 1, video 2 uses only image 2, and so on until video {nb}. Each video is 10 seconds, {self.F}, "
                 f"in the style of its image. When a prompt has dialogue, it is in {self.langue} with {self.accent}; when a prompt says SILENCE, "
                 "nobody speaks in that video. No music in any video. RULES FOR ALL VIDEOS: each video stays in the set of its own image from the "
                 "first to the last frame, with the same walls, objects and light, in one fixed shot with no cut and no zoom; every line is spoken "
                 "fluently, once, with no stutter and no repeated word; every face stays the face of its image; nothing is added, nothing appears "
                 "and nothing disappears; no object moves unless the prompt says so; nothing enters the frame from its edges.")
        parleurs = []
        for s in lot:
            for r in s.get("repliques", []):
                if r[2] not in parleurs:
                    parleurs.append(r[2])
        if parleurs:
            L.append("VOICE CAST OF THIS FILM, the same voice for each person in every video (each person has a different voice; never a default voice): "
                     + " ".join(f"{self.et(k)}: {self.P[k]['voix']}." for k in parleurs))
        return "\n".join(L)


def main():
    a = sys.argv[1:]
    if len(a) < 2:
        sys.exit(__doc__)
    taille = 6
    if "--taille-lot" in a:
        i = a.index("--taille-lot"); taille = int(a[i + 1]); del a[i:i + 2]
    j = json.load(open(a[0], encoding="utf-8"))
    pr = Projet(j)
    out = a[1]
    S = j["plans"]
    ids = [s["id"] for s in S]
    assert len(ids) == len(set(ids)), "deux plans ont le même id"
    for s in S:
        assert s["lieu"] in pr.D, f"{s['id']} : décor inconnu {s['lieu']}"
        for k in s.get("persos", []):
            assert k in pr.P, f"{s['id']} : personnage inconnu {k}"
            assert k in s.get("places", {}), f"{s['id']} : donner la place de {k}"
        for c in ("description", "cadre", "gestes", "fin", "son"):
            assert s.get(c), f"{s['id']} : champ « {c} » manquant"
    LOTS = [S[i:i + taille] for i in range(0, len(S), taille)]
    CHEMIN = {s["id"]: f"LOT-{li}/{k}-{s['id']}.png" for li, lot in enumerate(LOTS, 1) for k, s in enumerate(lot, 1)}

    def ecrire(rel, t):
        p = os.path.join(out, rel)
        assert not os.path.exists(p), "existe déjà (je n'écrase rien) : " + p
        os.makedirs(os.path.dirname(p) or ".", exist_ok=True)
        open(p, "w", encoding="utf-8").write(t)

    titre = j.get("titre", "FILM")
    R = [f"RÉFÉRENCES — « {titre} »",
         "Feuilles de personnages en 16:9 PAYSAGE, décors en " + pr.F_FR + ", à enregistrer dans REFERENCES/ sous le nom indiqué (PNG), DANS L'ORDRE, AVANT les images de départ.",
         "Après les feuilles : découper le haut de chaque feuille (les 4 visages) → REFERENCES/<NOM>-VISAGE.png.", ""]
    n = 0
    for k, p in pr.P.items():
        n += 1; charger, t = pr.feuille(k)
        R += ["#" * 78, f"#####  {n}. FEUILLE {k}  →  REFERENCES/{p['image']}.png", f"#####  À CHARGER : {charger}", "#" * 78, "", t, ""]
    for nom, d in pr.D.items():
        if d.get("sans_image"):
            continue
        n += 1
        R += ["#" * 78, f"#####  {n}. DÉCOR {nom}  →  REFERENCES/{nom}.png", "#####  À CHARGER : rien", "#" * 78, "", pr.decor(nom), ""]
    ecrire("1-REFERENCES-A-FAIRE.txt", "\n".join(R))

    I = [f"IMAGES DE DÉPART — « {titre} » — {len(S)} images",
         pr.F_FR + ", PNG. Chaque image s'enregistre dans le dossier de SON LOT, au nom indiqué (le chiffre devant = l'ordre dans le lot).",
         "Les faire DANS L'ORDRE : certaines chargent une image faite juste avant (même scène, autre cadrage).",
         "Contrôle avant d'enregistrer : visages = feuilles (même âge), bon nombre de personnes, bouches FERMÉES, personne ne regarde",
         "la caméra, objets à leur place et une seule fois.", ""]
    for li, lot in enumerate(LOTS, 1):
        I += ["=" * 78, f"LOT {li}  →  LOT-{li}/", "=" * 78, ""]
        for s in lot:
            charger, t = pr.image_depart(s, lambda i: CHEMIN.get(i, i + ".png"))
            I += ["#" * 78, f"#####  {s['id']}  →  {CHEMIN[s['id']]}", f"#####  À CHARGER : {charger}", "#" * 78, "", t, ""]
    ecrire("2-IMAGES-A-FAIRE.txt", "\n".join(I))

    for li, lot in enumerate(LOTS, 1):
        if pr.moteur == "omni":
            T = [f"LOT {li} — {len(lot)} vidéos à faire UNE PAR UNE dans Google Flow (Omni Flash), {pr.format}, 10 s.",
                 "Pour chaque vidéo : nouvelle génération, image de départ = l'image indiquée, puis coller le bloc.", ""]
            for i, s in enumerate(lot, 1):
                T += ["#" * 78, f"#####  VIDÉO {i}/{len(lot)} — {s['id']}  —  IMAGE DE DÉPART : LOT-{li}/{i}-{s['id']}.png",
                      f"#####  À enregistrer : LOT-{li}/{i}-{s['id']}.mp4", "#" * 78, "", pr.clip_omni(s), ""]
            ecrire(f"LOT-{li}/PROMPTS-OMNI-LOT-{li}.txt", "\n".join(T))
            print(f"LOT-{li} : {len(lot)} plans (Omni), {len(' '.join(T).split())} mots")
            continue
        T = [pr.entete_lot(lot), ""]
        for i, s in enumerate(lot, 1):
            T += [f"========== VIDEO {i} OF {len(lot)} — IMAGE {i} ({s['id']}) ==========", "", pr.clip(s), ""]
        ecrire(f"LOT-{li}/PROMPT-LOT-{li}.txt", "\n".join(T))
        print(f"LOT-{li} : {len(lot)} plans, {len(' '.join(T).split())} mots")

    C = [f"« {titre} » — COMMENT FAIRE ({len(S)} plans, {len(LOTS)} lots)", "",
         "1. ChatGPT : 1-REFERENCES-A-FAIRE.txt → feuilles et décors dans REFERENCES/. Découper les -VISAGE.",
         "2. Claude contrôle les feuilles (visages, âges, signes distinctifs, tenues).",
         "3. ChatGPT : 2-IMAGES-A-FAIRE.txt → une image de départ par plan, rangée dans LOT-n/ sous son nom.",
         "4. Claude contrôle les images de départ une par une, et corrige les prompts Muse si l'image diffère du texte.",
         "5. MUSE : une NOUVELLE conversation par lot : joindre les images du lot DANS L'ORDRE (1-…, 2-…),",
         "   puis coller TOUT le texte de LOT-n/PROMPT-LOT-n.txt en UN seul message.",
         "6. Ranger les vidéos reçues dans LOT-n/ ; Claude contrôle chaque clip AVANT le montage.", ""]
    ecrire("COMMENT-FAIRE.txt", "\n".join(C))
    print("OK →", out)


if __name__ == "__main__":
    main()
