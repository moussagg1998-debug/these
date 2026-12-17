# -*- coding: utf-8 -*-
"""
controle_lot.py — prépare le contrôle des vidéos d'un lot Muse AVANT le montage.

Pour chaque .mp4 du dossier :
  · cherche les COUPURES (changement d'image brutal : Muse a coupé vers un autre plan) ;
  · fait une PLANCHE de 20 images (2 par seconde) → CONTROLE/<nom>-planche.jpg,
    à regarder pour les doubles en transparence, les visages qui changent, les objets qui apparaissent ;
  · fait une planche de la BOUCHE à 6 images/s sur les 10 s (si --bouches) → pour voir qui parle ;
  · si faster-whisper est installé : transcrit les paroles avec l'heure de chaque mot
    → à comparer mot pour mot aux répliques du prompt.

Besoin : ffmpeg et ffprobe dans le PATH. Optionnel : pip install faster-whisper.
Usage : python3 controle_lot.py DOSSIER_DU_LOT [--bouches]
Claude regarde ensuite chaque planche (outil de lecture d'image) et dresse la liste des clips à refaire.
"""
import glob, os, subprocess, sys


def run(c):
    return subprocess.run(c, capture_output=True, text=True)


def coupures(f, seuil=0.35):
    r = run(["ffmpeg", "-hide_banner", "-i", f, "-vf", f"select='gt(scene,{seuil})',showinfo", "-f", "null", "-"])
    return [float(l.split("pts_time:")[1].split()[0]) for l in r.stderr.splitlines() if "pts_time:" in l]


def main():
    a = sys.argv[1:]
    if not a:
        sys.exit(__doc__)
    d = a[0]; bouches = "--bouches" in a
    out = os.path.join(d, "CONTROLE"); os.makedirs(out, exist_ok=True)
    try:
        from faster_whisper import WhisperModel
        W = WhisperModel("small", compute_type="int8")
    except Exception:
        W = None
        print("(faster-whisper absent : pas de transcription)")
    rapport = []
    for f in sorted(glob.glob(os.path.join(d, "*.mp4"))):
        nom = os.path.splitext(os.path.basename(f))[0]
        c = [t for t in coupures(f) if t > 0.3]
        run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", "fps=2,scale=384:-2,tile=5x4", "-frames:v", "1",
             os.path.join(out, nom + "-planche.jpg")])
        if bouches:
            run(["ffmpeg", "-v", "error", "-y", "-i", f, "-vf", "fps=6,scale=256:-2,tile=10x6", "-frames:v", "1",
                 os.path.join(out, nom + "-bouches.jpg")])
        ligne = f"{nom} : " + (f"⚠ COUPURE à {', '.join(f'{t:.1f}' for t in c)} s" if c else "pas de coupure")
        if W:
            segs, _ = W.transcribe(f, language=None, word_timestamps=True)
            mots = [f"{w.word.strip()}@{w.start:.1f}" for s in segs for w in s.words]
            ligne += "\n    paroles : " + (" ".join(mots) if mots else "(aucune)")
        print(ligne, flush=True)
        rapport.append(ligne)
    open(os.path.join(out, "RAPPORT.txt"), "w", encoding="utf-8").write("\n".join(rapport) + "\n")
    print("→", out)


if __name__ == "__main__":
    main()
