import json, sys
src = json.load(open(sys.argv[1], encoding="utf-8"))
P, D = src["personnages"], src["decors"]
A, M = "AWA", "MARIAMA"
C_OBJ = ["the big mango tree on the left", "the low wooden bench in the centre", "the low wooden stool in front of the bench", "the small metal tray with the blue enamel teapot and two small tea glasses on the stool"]
BUNDLE = "a bundle wrapped in an old indigo-blue cloth with white hand-embroidered patterns, tied with a knot, on Awa's lap"
ENV = "a white envelope stamped « CONFIDENTIEL » in red"
shop = "a small fabric shop in the morning: quiet street sounds through the open door, a rooster far away, the soft hum of the fan"
yard = "a courtyard at sunset: birds in the mango tree, children playing far away, a light wind"
EP = {}
plans = []
def p(ep, **k): EP[k["id"]] = ep; plans.append(k)
# --- vertical framings
TWO_B = "9:16 vertical medium two-shot at eye level, the two women close together seen from the chest up, Awa on the left half behind the counter, Mariama on the right half"
TWO_C = "9:16 vertical medium two-shot at eye level, the two women side by side on the bench seen from the waist up, Awa on the left half, Mariama on the right half, the mango leaves above them"
B2 = "the top edge is the shelves of fabrics above their heads; the bottom edge cuts both women at the chest, on the counter; the left and right edges cut their outer shoulders."
C2 = "the top edge is the mango leaves above their heads; the bottom edge cuts both women at the waist; the left and right edges cut their outer shoulders."
LB = "stands behind the counter on the LEFT half, seen from the chest up, her face three-quarter towards the camera and towards Mariama."
RB = "stands in front of the counter on the RIGHT half, seen from the chest up, her face three-quarter towards the camera and towards Awa."
LC = "sits on the bench on the LEFT half, seen from the waist up, her face three-quarter towards the camera and towards Mariama."
RC = "sits on the bench on the RIGHT half, seen from the waist up, her face three-quarter towards the camera and towards Awa."
def cu(k, lieu):
    side = "RIGHT towards Mariama" if k == A else "LEFT towards Awa"
    where = {"B": "in the fabric shop", "C": "sitting on the bench in the courtyard", "R": "in the street in front of the shop"}[lieu]
    return f"vertical close-up, head and shoulders filling the frame, {where}, her face three-quarter towards the camera and turned to the {side}, who is out of the frame."
def cuc(k, lieu):
    bg = {"B": "the shelves of colourful fabrics", "C": "the sand-coloured wall and the mango leaves", "R": "the white-washed shop front and the blue sign"}[lieu]
    return f"9:16 vertical close-up of {k.capitalize()}, head and shoulders, {bg} softly blurred behind her"
BLUR = {"B": ["the shelves of folded colourful fabrics, softly blurred behind her"], "C": ["the sand-coloured wall and the mango leaves, softly blurred behind her"], "R": ["the white-washed shop front with the hanging fabrics, softly blurred behind her"]}
CUB = "the top edge is just above her headscarf; the bottom edge cuts at her shoulders; the left and right edges are the blurred background."
def say(t0, t1, k, ton, txt): return [t0, t1, k, ton, txt]

# ======== ÉPISODE 1 — LE RETOUR
p(1, id="E1-01", lieu="RUE", description="vertical close-up of a young woman in a pink hijab and a long beige abaya in a Dakar street, in front of a fabric shop, whispering to herself.",
  persos=[M], places={M: cu(M, "R").replace("turned to the LEFT towards Awa, who is out of the frame", "looking at the shop door on the left, out of the frame")},
  decor_objets=BLUR["R"], cadre=cuc(M, "R"), bords=CUB,
  repliques=[say(0, 6.5, M, "a fast, scared whisper to herself", "Si maman apprend la vérité, elle ne me pardonnera jamais.")],
  emotions={M: "scared and tired: DRY eyes."}, gestes="only Mariama's mouth moves, as written; at 7 seconds she breathes in deeply and closes her eyes for one second.",
  fin="Mariama in close-up, mouth closed, eyes open, looking at the door.", son="an early morning street in Dakar: a rooster, a light wind")
p(1, id="E1-02", lieu="BOUTIQUE", description="in a fabric shop, an older woman in a yellow headscarf folds a green fabric behind the counter, alone.",
  persos=[A], places={A: "stands behind the counter in the CENTRE, seen from the waist up, her face three-quarter towards the camera, eyes down on the fabric in her hands."},
  tenus=["a folded green wax-print fabric in Awa's hands"], cadre="9:16 vertical medium shot at eye level, Awa behind the counter in the centre, the tall shelves of fabrics behind her",
  bords="the top edge is the top of the shelves; the bottom edge cuts her at the waist, on the counter; the left and right edges are the shelves.",
  emotions={A: "calm, concentrated, peaceful: DRY eyes."},
  gestes="from 0 to 8 seconds Awa slowly folds the green fabric in two, then in two again, and smooths it with both hands; at 8 seconds she places it flat on the counter.",
  fin="Awa behind the counter, hands flat on the folded fabric, eyes down.", son=shop)
p(1, id="E1-03", lieu="RUE", description="a young woman in a pink hijab and a long beige abaya walks to the fabric shop door, pulling a black suitcase, a white envelope in her hand.",
  persos=[M], libre=True, places={M: "at the first frame she is in the lower part of the frame, seen full length from head to feet, walking towards the shop door at the top centre, seen in three-quarter back view."},
  tenus=["a small black suitcase on wheels, its handle in Mariama's LEFT hand", ENV + " in Mariama's RIGHT hand"],
  cadre="9:16 vertical wide shot at eye level of the shop front, the blue sign at the top, the open door in the centre, Mariama in front",
  bords="the top edge is the blue sign; the bottom edge is the sandy street with her feet fully visible; the left and right edges are the white-washed wall with hanging fabrics.",
  texte_ecrit="« TISSUS AWA » on the blue sign", regard="Mariama looks at the door, her mouth CLOSED; she does not look at the camera.",
  emotions={M: "nervous: DRY eyes."},
  gestes="from 0 to 7 seconds Mariama walks slowly towards the door, pulling the suitcase; at 7 seconds she stops in front of the step; until 10 seconds she stays still, breathing.",
  fin="Mariama standing still in front of the shop step, suitcase beside her, envelope in her right hand.", son="the morning street: suitcase wheels rolling on the sand, a rooster, a light wind")
p(1, id="E1-04", lieu="BOUTIQUE", base="E1-02", description="the older woman behind the counter on the left faces the young woman in the pink hijab on the right, in the fabric shop.",
  persos=[A, M], places={A: LB, M: RB}, tenus=[ENV + " in Mariama's RIGHT hand, held low"], cadre=TWO_B, bords=B2,
  repliques=[say(0, 4.5, A, "slow, surprised, a little hurt", "Mariama, tu ne m'as même pas dit que tu rentrais ?"), say(5.5, 9.5, M, "fast, soft, forcing a smile", "Je voulais te faire une surprise, maman.")],
  ecoute={M: "from 0 to 5 seconds she listens with her lips pressed together.", A: "from 5.5 to 10 seconds she listens with her lips pressed together, her hands flat on the counter."},
  emotions={A: "surprised and moved: DRY eyes.", M: "nervous, a forced smile: DRY eyes."},
  gestes="only one mouth at a time, as written; Awa keeps both hands flat on the counter; Mariama holds the envelope low.",
  fin="Awa on the left, mouth closed; Mariama on the right, mouth closed, a forced smile.", son=shop)
p(1, id="E1-05", lieu="BOUTIQUE", base="E1-04", description="vertical close-up of the older woman in the yellow headscarf, not fooled.",
  persos=[A], places={A: cu(A, "B")}, decor_objets=BLUR["B"], cadre=cuc(A, "B"), bords=CUB,
  repliques=[say(0, 7.5, A, "slow, gentle but firm", "Personne ne prend le premier avion sans raison, ma fille, et je te connais par cœur.")],
  emotions={A: "tender and suspicious: DRY eyes."}, gestes="only Awa's mouth moves, as written; at 8 seconds her eyes go down slowly towards the floor.",
  fin="Awa in close-up, mouth closed, eyes looking down at the floor.", son="the same shop ambience, very low")
p(1, id="E1-06", lieu="BOUTIQUE", base="E1-04", description="CLIFFHANGER insert: a white envelope stamped « CONFIDENTIEL » lies on the shop floor.",
  decor_objets=["the concrete floor of the shop, filling the frame", "the foot of the wooden counter at the top"],
  tenus=[ENV + ", lying on the floor"],
  cadre="9:16 vertical close-up insert looking down at the floor, the envelope in the centre", bords="only the concrete floor, with the foot of the counter at the top.",
  texte_ecrit="« CONFIDENTIEL » stamped in red on the envelope",
  gestes="nothing moves except the light: the envelope stays still on the floor for the whole 10 seconds.",
  fin="the envelope « CONFIDENTIEL » on the floor, still.", son="the shop goes silent: only the hum of the fan and a sharp intake of breath at 2 seconds")

# ======== ÉPISODE 2 — LE MENSONGE
p(2, id="E2-01", lieu="BOUTIQUE", base="E1-05", description="vertical close-up of the older woman holding up a white envelope stamped « CONFIDENTIEL ».",
  persos=[A], places={A: cu(A, "B")}, tenus=[ENV + ", held up in Awa's RIGHT hand next to her face"], decor_objets=BLUR["B"], cadre=cuc(A, "B"), bords=CUB,
  texte_ecrit="« CONFIDENTIEL » stamped in red on the envelope",
  repliques=[say(0, 7, A, "slow, low, suspicious", "C'est quoi, cette lettre que tu caches depuis que tu es entrée ?")],
  emotions={A: "suspicious and worried: DRY eyes."}, gestes="only Awa's mouth moves, as written; the hand holding the envelope stays still.",
  fin="Awa in close-up, mouth closed, the envelope next to her face.", son="the same shop ambience, very low")
p(2, id="E2-02", lieu="BOUTIQUE", base="E1-04", description="vertical close-up of the young woman in the pink hijab, lying with a smile.",
  persos=[M], places={M: cu(M, "B")}, decor_objets=BLUR["B"], cadre=cuc(M, "B"), bords=CUB,
  repliques=[say(0, 6, M, "fast, too light, a nervous little laugh", "Ce n'est rien, maman, juste des papiers de l'administration.")],
  emotions={M: "lying, nervous: DRY eyes."}, gestes="only Mariama's mouth moves, as written; at 7 seconds her smile fades and she swallows.",
  fin="Mariama in close-up, mouth closed, the smile gone.", son="the same shop ambience, very low")
p(2, id="E2-03", lieu="BOUTIQUE", base="E1-04", description="insert: a young hand snatches the white envelope from an older hand with a gold bracelet, above the counter.",
  persos=[A, M], places={A: "only her RIGHT hand is visible, coming from the left edge, holding the envelope above the counter; the thin gold bracelet is on her other wrist, out of the frame.", M: "only her RIGHT hand is visible, coming from the right edge, with the long loose beige abaya sleeve."},
  decor_objets=["the wooden counter at the bottom of the frame"], tenus=[ENV + ", held in Awa's hand at the first frame"],
  cadre="9:16 vertical close-up insert of the hands above the counter", regard="Only the two hands are visible: no face, no body.",
  gestes="from 1 to 3 seconds Mariama's hand grabs the envelope and pulls it quickly out of Awa's fingers; from 3 to 5 seconds Mariama's hand leaves by the right edge with the envelope; from 5 to 10 seconds Awa's empty hand stays still, open.",
  fin="Awa's empty hand, open, above the counter.", son="the shop ambience, the sharp sound of paper pulled")
p(2, id="E2-04", lieu="BOUTIQUE", base="E1-04", description="the two women face each other across the counter; the young one hides the envelope in the pocket of her abaya.",
  persos=[A, M], places={A: LB, M: RB}, cadre=TWO_B, bords=B2,
  repliques=[say(0, 4.5, A, "slow and soft", "Alors pourquoi tes mains tremblent comme ça ?"), say(5.5, 9.5, M, "fast, almost whispering", "Maman, il faut que je te dise quelque chose.")],
  ecoute={M: "from 0 to 5 seconds she listens with her lips pressed together, both hands in the side pockets of her abaya.", A: "from 5.5 to 10 seconds she listens with her lips pressed together."},
  emotions={A: "worried and tender: DRY eyes.", M: "anxious: DRY eyes."},
  gestes="only one mouth at a time, as written; Awa keeps her hands on the counter; Mariama keeps her hands in the side pockets of her abaya.",
  fin="Awa on the left, mouth closed; Mariama on the right, mouth closed, eyes down.", son=shop)
p(2, id="E2-05", lieu="BOUTIQUE", base="E2-01", description="vertical close-up of the older woman, protective and firm.",
  persos=[A], places={A: cu(A, "B")}, decor_objets=BLUR["B"], cadre=cuc(A, "B"), bords=CUB,
  repliques=[say(0, 7, A, "slow, calm, protective", "Pas ici, ce soir, dans la cour, quand la boutique sera fermée.")],
  emotions={A: "calm and protective: DRY eyes."}, gestes="only Awa's mouth moves, as written; at 8 seconds she nods once.",
  fin="Awa in close-up, mouth closed.", son="the same shop ambience, very low")
p(2, id="E2-06", lieu="BOUTIQUE", base="E2-02", description="CLIFFHANGER: vertical close-up of the young woman, alone, whispering to herself, a tear in her eye.",
  persos=[M], places={M: cu(M, "B").replace("turned to the LEFT towards Awa, who is out of the frame", "turned slightly away from Awa, eyes down")},
  decor_objets=BLUR["B"], cadre=cuc(M, "B"), bords=CUB,
  repliques=[say(0, 4.5, M, "a very low, broken whisper to herself", "Elle ne sait pas encore le pire.")],
  emotions={M: "desperate: her eyes shine with tears that do not fall."},
  gestes="only Mariama's mouth moves, as written; from 5 to 10 seconds she stays still, lips pressed together, and slowly raises her eyes towards the camera side at 8 seconds without looking into the lens.",
  fin="Mariama in close-up, mouth closed, eyes shining.", son="the shop ambience fades to near silence")

# ======== ÉPISODE 3 — L'AVEU
p(3, id="E3-01", lieu="COUR", description="at sunset, the two women sit side by side on a bench in a courtyard; the young one holds out a white envelope.",
  persos=[A, M], places={A: LC, M: RC}, decor_objets=C_OBJ,
  tenus=[ENV + ", held out in Mariama's RIGHT hand towards Awa", BUNDLE], cadre=TWO_C, bords=C2,
  repliques=[say(0, 7, M, "fast, low, ashamed", "Ils m'ont renvoyée il y a trois mois, et je n'ai jamais osé te le dire.")],
  ecoute={A: "she listens with her lips pressed together, looking at the envelope."},
  emotions={M: "ashamed: DRY eyes.", A: "shocked, still: DRY eyes."},
  gestes="only Mariama's mouth moves, as written; at 7.5 seconds Awa slowly takes the envelope.", fin="Awa on the left holding the envelope, mouth closed; Mariama on the right, mouth closed, eyes down.", son=yard)
p(3, id="E3-02", lieu="COUR", base="E3-01", description="insert: older hands with a gold bracelet hold an unfolded letter titled « LETTRE DE LICENCIEMENT ».",
  persos=[A], places={A: "only her two hands are visible, the thin gold bracelet on her LEFT wrist, holding the letter; her face is out of the frame."},
  decor_objets=["the indigo bundle on her lap, softly blurred under the letter"], tenus=["an unfolded white printed letter held in Awa's two hands"],
  cadre="9:16 vertical close-up insert over Awa's shoulder on the letter, golden sunset light", regard="Only Awa's hands and the letter are visible: no face.",
  texte_ecrit="« LETTRE DE LICENCIEMENT » printed as the title at the top of the letter",
  gestes="the hands hold the letter still; at 6 seconds the fingers tighten on the paper.", fin="the letter held still, the title readable.", son="the courtyard ambience, very low, the rustle of paper")
p(3, id="E3-03", lieu="COUR", base="E3-01", description="vertical close-up of the older woman on the bench at sunset, hurt.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  repliques=[say(0, 7.5, A, "slow, low, bitter", "Trois mois de silence, et moi qui disais à tout le quartier que tu réussissais.")],
  emotions={A: "hurt and bitter: DRY eyes."}, gestes="only Awa's mouth moves, as written; at 8 seconds she shakes her head once, slowly.", fin="Awa in close-up, mouth closed.", son="the courtyard ambience, very low")
p(3, id="E3-04", lieu="COUR", base="E3-01", description="vertical close-up of the young woman on the bench at sunset, ashamed.",
  persos=[M], places={M: cu(M, "C")}, decor_objets=BLUR["C"], cadre=cuc(M, "C"), bords=CUB,
  repliques=[say(0, 6, M, "fast, breaking voice", "J'avais honte, maman, je ne voulais pas revenir les mains vides.")],
  emotions={M: "ashamed: her eyes shine with tears that do not fall."}, gestes="only Mariama's mouth moves, as written; at 7 seconds she lowers her eyes.", fin="Mariama in close-up, mouth closed, eyes down.", son="the courtyard ambience, very low")
p(3, id="E3-05", lieu="COUR", base="E3-01", description="the two women on the bench at sunset; the mother asks about the money.",
  persos=[A, M], places={A: LC, M: RC}, decor_objets=C_OBJ, tenus=[BUNDLE], cadre=TWO_C, bords=C2,
  repliques=[say(0, 4.5, A, "slow, suddenly serious", "Et l'argent que tu m'envoyais chaque mois, il venait d'où ?"), say(5.5, 9.5, M, "fast, trembling", "Il faut que tu saches la vérité sur cet argent.")],
  ecoute={M: "from 0 to 5 seconds she listens with her lips pressed together, frozen.", A: "from 5.5 to 10 seconds she listens with her lips pressed together, hands on the bundle."},
  emotions={A: "serious, worried: DRY eyes.", M: "terrified: DRY eyes."},
  gestes="only one mouth at a time, as written; both keep their hands on their laps.", fin="Awa on the left, mouth closed; Mariama on the right, mouth closed.", son=yard)
p(3, id="E3-06", lieu="COUR", base="E3-03", description="CLIFFHANGER: vertical close-up of the older woman, silent, her face hardening.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  emotions={A: "fear growing into anger: DRY eyes, her jaw tightens."},
  gestes="from 0 to 4 seconds Awa looks at Mariama, still; at 4 seconds her eyes narrow slowly; at 7 seconds her jaw tightens; her lips stay pressed together until the end.",
  fin="Awa in close-up, mouth closed, eyes narrowed, jaw tight.", son="the courtyard goes almost silent: a single bird, the wind")

# ======== ÉPISODE 4 — L'ARGENT
p(4, id="E4-01", lieu="COUR", base="E3-04", description="vertical close-up of the young woman on the bench, confessing, tears in her eyes.",
  persos=[M], places={M: cu(M, "C")}, decor_objets=BLUR["C"], cadre=cuc(M, "C"), bords=CUB,
  repliques=[say(0, 6.5, M, "fast, breaking, ashamed", "Je l'ai emprunté, maman, pour que tu ne t'inquiètes jamais pour moi.")],
  emotions={M: "ashamed, crying: her eyes shine with tears that do not fall."}, gestes="only Mariama's mouth moves, as written; at 7 seconds she closes her eyes.", fin="Mariama in close-up, mouth closed, eyes closed.", son="the courtyard ambience, very low")
p(4, id="E4-02", lieu="COUR", base="E3-06", description="vertical close-up of the older woman, silent, stunned.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  emotions={A: "stunned, then deeply sad: DRY eyes."},
  gestes="from 0 to 4 seconds Awa stays frozen, eyes wide; at 4 seconds she breathes out slowly; at 7 seconds she lowers her eyes to her lap.", fin="Awa in close-up, mouth closed, eyes on her lap.", son="the courtyard ambience, very low")
p(4, id="E4-03", lieu="COUR", base="E3-05", description="the two women on the bench at sunset; the mother cannot believe it.",
  persos=[A, M], places={A: LC, M: RC}, decor_objets=C_OBJ, tenus=[BUNDLE], cadre=TWO_C, bords=C2,
  repliques=[say(0, 4.5, A, "slow, low, hurt", "Tu crois vraiment que j'avais besoin de cet argent ?"), say(5.5, 9.5, M, "fast, crying softly", "Je voulais que tu sois fière de moi.")],
  ecoute={M: "from 0 to 5 seconds she listens with her lips pressed together.", A: "from 5.5 to 10 seconds she listens with her lips pressed together, both hands on the bundle."},
  emotions={A: "hurt and moved: DRY eyes.", M: "crying softly: ONLY Mariama has tears on her cheeks."},
  gestes="only one mouth at a time, as written; Awa's hands rest on the bundle; Mariama's hands are on her lap.", fin="Awa on the left, mouth closed, hands on the bundle; Mariama on the right, mouth closed.", son=yard)
p(4, id="E4-04", lieu="COUR", base="E4-02", description="vertical close-up of the older woman, a mysterious soft smile.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  repliques=[say(0, 6.5, A, "slow, soft, mysterious", "Regarde ce que ta grand-mère m'a appris à faire avec ce tissu.")],
  emotions={A: "tender, a small mysterious smile: DRY eyes."}, gestes="only Awa's mouth moves, as written; at 7 seconds she looks down at her lap.", fin="Awa in close-up, mouth closed, looking down at her lap.", son="the courtyard ambience, very low")
p(4, id="E4-05", lieu="COUR", base="E3-01", description="insert: older hands with a gold bracelet untie the knot of an indigo-blue embroidered cloth bundle on her lap.",
  persos=[A], places={A: "only her two hands are visible, the thin gold bracelet on her LEFT wrist, on her lap; her face is out of the frame."},
  decor_objets=["the deep blue and yellow wax-print boubou of Awa's lap, filling the bottom of the frame"], tenus=[BUNDLE.replace(", on Awa's lap", "")],
  cadre="9:16 vertical close-up insert from above on the bundle in Awa's lap, golden sunset light", regard="Only Awa's hands and the bundle are visible: no face.",
  gestes="from 1 to 6 seconds the fingers slowly untie the knot; from 6 to 10 seconds the hands rest on the loosened knot, the bundle still closed.",
  fin="the knot untied, the bundle still closed, the hands resting on it.", son="the courtyard ambience, very low, the soft rustle of cloth")
p(4, id="E4-06", lieu="COUR", base="E4-05", description="CLIFFHANGER insert: the indigo cloth lies open on the lap, revealing a thick stack of CFA franc banknotes tied with string.",
  persos=[A], places={A: "only her two hands are visible, resting on both sides of the open cloth; her face is out of the frame."},
  decor_objets=["the deep blue and yellow wax-print boubou of Awa's lap, filling the bottom of the frame"],
  tenus=["the old indigo-blue cloth with white embroidery, lying open", "a thick stack of CFA franc banknotes tied with a white string, in the centre of the open cloth"],
  cadre="9:16 vertical close-up insert from above on the open cloth and the banknotes, golden sunset light", regard="Only Awa's hands are visible: no face.",
  gestes="nothing moves except the hands: from 3 to 6 seconds Awa's right hand pushes the banknotes very slightly forward; from 6 to 10 seconds everything is still.",
  fin="the stack of banknotes in the open indigo cloth, still.", son="the courtyard goes silent, then a gasp of surprise off-screen at 4 seconds")

# ======== ÉPISODE 5 — POINT PAR POINT
p(5, id="E5-01", lieu="COUR", base="E4-04", description="vertical close-up of the older woman, revealing her secret, tears in her eyes.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  repliques=[say(0, 8, A, "slow, very soft, moved", "Je n'ai jamais dépensé un seul franc, je gardais tout pour le jour où tu reviendrais.")],
  emotions={A: "deeply moved: her eyes shine with tears that do not fall."}, gestes="only Awa's mouth moves, as written; at 8.5 seconds she smiles softly.", fin="Awa in close-up, mouth closed, smiling, eyes shining.", son="the courtyard ambience, very low")
p(5, id="E5-02", lieu="COUR", base="E4-01", description="vertical close-up of the young woman, silent, a tear rolls down her cheek.",
  persos=[M], places={M: cu(M, "C")}, decor_objets=BLUR["C"], cadre=cuc(M, "C"), bords=CUB,
  emotions={M: "overwhelmed: ONLY Mariama cries; one tear rolls down her RIGHT cheek from 3 seconds."},
  gestes="from 0 to 3 seconds Mariama looks at her mother; from 3 to 8 seconds a single tear rolls down her right cheek; at 8 seconds she smiles through the tear.", fin="Mariama in close-up, mouth closed, smiling, the tear on her cheek.", son="the courtyard ambience, very low, a soft sniff")
p(5, id="E5-03", lieu="COUR", base="E5-02", description="vertical close-up of the young woman, smiling through her tears, making a promise.",
  persos=[M], places={M: cu(M, "C")}, decor_objets=BLUR["C"], cadre=cuc(M, "C"), bords=CUB,
  repliques=[say(0, 6.5, M, "fast, soft, a little laugh in the voice", "Alors on rembourse tout, et j'apprends à coudre ici, avec toi.")],
  emotions={M: "relieved and happy, the dried trace of a tear on her right cheek."}, gestes="only Mariama's mouth moves, as written; at 7 seconds she smiles widely.", fin="Mariama in close-up, mouth closed, smiling.", son="the courtyard ambience, very low")
p(5, id="E5-04", lieu="COUR", base="E5-01", description="vertical close-up of the older woman, passing on her mother's words.",
  persos=[A], places={A: cu(A, "C")}, decor_objets=BLUR["C"], cadre=cuc(A, "C"), bords=CUB,
  repliques=[say(0, 8, A, "slow, warm, wise", "Ta grand-mère disait qu'un tissu ne se coud jamais en une fois, mais point par point.")],
  emotions={A: "warm and wise, a soft smile: DRY eyes."}, gestes="only Awa's mouth moves, as written; at 8.5 seconds she nods once, slowly.", fin="Awa in close-up, mouth closed, smiling softly.", son="the courtyard ambience, very low")
p(5, id="E5-05", lieu="COUR", base="E4-03", description="on the bench at sunset, the mother lays the embroidered indigo cloth over her daughter's shoulders.",
  persos=[A, M], places={A: LC, M: RC}, decor_objets=C_OBJ,
  tenus=["the old indigo-blue cloth with white embroidery, unfolded in Awa's hands", "the stack of banknotes tied with string, on the bench between them"], cadre=TWO_C, bords=C2,
  emotions={A: "tender, peaceful: DRY eyes.", M: "peaceful: DRY eyes."},
  gestes="from 1 to 6 seconds Awa slowly lays the unfolded indigo cloth over Mariama's shoulders; from 6 to 10 seconds Awa's left hand rests on Mariama's shoulder; heads stay still.",
  fin="Mariama with the indigo cloth on her shoulders, Awa's hand on her shoulder, both mouths closed, smiling.", son="the courtyard at sunset, birds, the soft rustle of cloth")
p(5, id="E5-06", lieu="COUR", base="E5-05", description="FINAL: the two women seen from behind on the bench, facing the last light of the sunset.",
  persos=[A, M], places={A: "sits on the bench on the LEFT, seen from behind, her yellow headscarf visible, her face NOT visible.", M: "sits on the bench on the RIGHT, seen from behind, the indigo cloth on her shoulders, her face NOT visible."},
  decor_objets=["the low wooden bench", "the big mango tree on the left", "the sand-coloured back wall with the green metal door"],
  tenus=["the indigo-blue cloth with white embroidery over Mariama's shoulders"],
  cadre="9:16 vertical wide shot from behind the bench, the two women in the lower half, the mango tree and the orange sky above them",
  bords="the top edge is the orange sky and the mango leaves; the bottom edge is the sandy ground behind the bench; the left edge is the mango trunk; the right edge is the wall.",
  regard="Both women are seen from behind: no face visible, nobody looks at the camera.", emotions={A: "peaceful.", M: "peaceful."},
  gestes="from 3 to 6 seconds Mariama slowly leans her head on Awa's shoulder; from 6 to 10 seconds they stay still, breathing; the mango leaves move gently.",
  fin="the two women from behind, Mariama's head on Awa's shoulder, in the last sunset light.", son="the courtyard at the end of the day: birds settling, a far-away call to prayer, a light wind")

D["RUE"]["texte"] = D["RUE"]["texte"].replace("the front of a small fabric shop", "the tall front of a small fabric shop")
out = {"titre": "LA LETTRE DE DAKAR", "format": "9:16", "langue": "French", "accent": "a light Senegalese accent", "style": "realiste",
       "episodes": {"1": "Le retour", "2": "Le mensonge", "3": "L'aveu", "4": "L'argent", "5": "Point par point"},
       "personnages": P, "decors": D, "plans": plans}
json.dump(out, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(len(plans), "plans")
