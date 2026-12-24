# Notes de maintenance (pour Claude)

Propriétaire : Vytoxx. Site : https://best-finds-vytoxx.github.io/ (dépôt best-finds-vytoxx/best-finds-vytoxx.github.io). Parle-lui en français, simplement. Il ne manipule pas GitHub lui-même :
c'est Claude qui enregistre et pousse chaque changement, puis vérifie le site en ligne.

## Règles

- Ne jamais afficher le prix des posts Telegram. Seul prix affiché : celui de LoveGoBuy (`data/prices.json`, relevé automatiquement).
- Toujours lancer `npm test` avant de pousser. Le workflow relance aussi les tests avant de toucher au site.
- Après chaque push : attendre la fin du workflow (onglet Actions) puis contrôler le site en ligne.
- Agents (demande de Vytoxx du 20/12/2026 : « ne passe pas forcément par tout le board ») : par défaut, AUCUN agent.
  Claude fait le travail et le vérifie lui-même (npm test, passage du robot, essai sur le site en ligne, regarder le résultat),
  puis dit à Vytoxx ce qui est fait et ce qui n'a pas pu être vérifié. Le HOCS, les testeurs et le board ne sont convoqués
  que si Vytoxx le demande (« réunis le board », « passe ça au HOCS », « fais tester »…).
- HOCS (Head of Common Sense, `.claude/agents/hocs.md`), quand Vytoxx le demande : lui donner la demande exacte de Vytoxx ;
  il ouvre le vrai livrable et rend GO ou NO-GO. NO-GO → corriger puis le reconvoquer.
- Board d'agents (skill `board`, `.claude/skills/board/SKILL.md`) : pour une grosse décision, quand Vytoxx écrit `/board`,
  « réunis le board » ou « fous tous les agents dessus ». Onze agents dans `.claude/agents/` (`moneymaker`, `hocs`, `stratege`,
  `cmo`, `avocat-du-diable`, `cto`, et depuis le 16/11/2026 `analyste`, `visiteur`, `gardien-plateformes`, `testeur`, `directeur-artistique`) répondent seuls à la même fiche, débattent, puis une direction est rendue. Cher en
  tokens (onze agents, deux tours : plus de vingt appels) : pas pour les petites corrections. L'Analyste se convoque aussi seul
  (lecture d'un essai). Le Testeur a deux sous-agents hors board, `testeur-ordi` et `testeur-telephone`
  (quand Vytoxx demande des tests : les convoquer ensemble, puis donner leurs rapports au Testeur). Aucun travail lancé à la suite sans le oui de Vytoxx.
  Carte des agents (page privée, Artifact, style de la vidéo TikTok ; le prénom du rond central se passe en 2e argument, jamais écrit dans le dépôt) : https://claude.ai/artifact/H2K5M3xkFUK1215Lhwt9XD, fabriquée par
  `node .claude/board/carte.mjs <sortie.html> <prénom>` à partir des fiches. Après tout changement d'agent ou du skill : la refaire
  et la republier à la même adresse (outil Artifact, paramètre `url`). Nouvel agent : l'ajouter dans `AGENTS` de carte.mjs.
  Journal des passages : `.claude/board/journal.json`. Après chaque convocation d'un agent (contrôle du HOCS, board),
  ajouter une ligne `{ date (jour à Paris), agent, objet, verdict, minutes }`, puis refaire et republier la carte en fin
  de travail : la fiche de chaque agent affiche ses 8 derniers passages. Ne jamais inventer un passage.
- Contrôle visuel obligatoire (demande de Vytoxx du 04/12/2026 : « toujours bien contrôler toi-même », plus aucune erreur
  sur le site). Aucune couverture ne reste en ligne sans avoir été regardée par Claude : `node scripts/review.mjs planches <dossier>`
  fabrique les planches des couvertures nouvelles ou refaites (couverture + toutes les photos du post), Claude les REGARDE
  (outil Read sur chaque image), corrige par `cover`/`crop`/`erase` dans overrides.json ce qui ne va pas (vêtement plié, gros plan
  tenu en main, morceau de produit, carte ou boîte restée, mauvaise vue), pousse, attend le robot, regarde le résultat, puis
  `node scripts/review.mjs vu <id…>` (data/reviewed.json) et pousse. À faire après chaque passage qui ajoute ou refait une
  couverture, et avant de dire « c'est fait ». Le contrôle qualité signale « à voir » toute couverture pas encore regardée.
  Ce contrôle ne tourne que quand Claude est lancé : aucune tâche programmée (refusée le 30/11 par Vytoxx, à lui de décider).
  Regarder les planches en grand, pas en vignettes : le 04/12 un pantalon plié (4515) et des ensembles réduits à une pièce
  ont échappé à une revue faite sur des planches trop petites. Après tout changement d'une règle du robot : regarder les couvertures qu'il produit ensuite.
- Codes d'invitation LoveGoBuy : `V4LTTW` (liens des articles, venus du canal) et `EPHDII` (lien d'inscription, `invite` dans
  `assets/config.js`) sont tous les deux à Vytoxx (confirmé par lui le 16/11/2026). Ne pas les « corriger ».
- Ne pas modifier `data/articles.json`, `data/clicks.json` ni `images/` à la main : c'est le robot qui les écrit.
  Corrections manuelles → `data/overrides.json` (le robot les applique et refait la couverture).

- Dépôt public : aucune information personnelle dedans, ni dans les fichiers ni dans les titres d'enregistrement (prénom,
  nom, e-mail, téléphone, autre activité que Best Finds). Le propriétaire s'appelle « Vytoxx » partout. Rien d'autre que le
  site Best Finds dans ce dépôt (pas de fichier temporaire pour un autre projet). Enregistrements signés Claude ou finds-bot
  seulement. Historique remis à zéro le 16/11/2026 pour cette raison : ne jamais restaurer d'anciens enregistrements.

## Fonctionnement

- `.github/workflows/update.yml` : réglé toutes les 15 min, mais GitHub ne le lance en réalité que toutes les 5 à 9 h
  environ (constaté en novembre 2026), et une seule fois par jour depuis le 01/12/2026 (lancement à la main : `gh api -X POST
  repos/<dépôt>/actions/workflows/update.yml/dispatches -f ref=main`) → tests → `scripts/scrape.mjs` → `scripts/prices.mjs` → `scripts/clicks.mjs` → commit → déploiement Pages.
  `.npmrc` : `onnxruntime-node-install-cuda=skip` obligatoire (sinon `npm ci` tente de télécharger la version CUDA
  d'ONNX Runtime 1.19.2, introuvable depuis le 17/11/2026 : le robot a été en panne 5 jours). Le compte rendu de chaque
  passage (branche `robot-status`, `status.txt`) est écrit même si le passage s'arrête tôt : le lire en premier si le site
  ne se met plus à jour.
  Posts supprimés du canal, retirés du site avec leurs photos sans intervention : à chaque passage pour les posts récents
  (article connu entre le plus petit et le plus grand numéro lus, absent des pages ; rien si plus de la moitié manque),
  et toutes les 2 h (`SWEEP_HOURS`, date `sweptAt`) par une relecture complète du canal (seulement si elle est complète
  et a trouvé au moins 60 % des articles). Relecture immédiate : date du moment dans `data/sweep.json` (`requestedAt`), pousser.
- Corrections automatiques (à ne plus faire à la main) :
  prix (`prices.mjs`) ; catégorie d'un titre sans mot-clé devinée d'après les photos (`autoCat`, `guessCategory` dans pick.mjs,
  modèle CLIP de rank-worker ; pantalons/ensembles jamais devinés) ; couverture refaite si la famille ou l'objet change
  (`coverFor` = « kind:noun ») ; bottes acceptées de profil dès largeur/hauteur ≥ 1 (`minRatio`) ; même modèle en version normale
  et « TOP quality » → seule la plus chère reste (`markVersions` dans parse.mjs : `dupOf` + `lesser`, recalculé à chaque passage).
- `scripts/parse.mjs` : lecture des pages t.me/s, catégories (`detectCategory` puis `MERGE`), description, lien LoveGoBuy
  (le lien intitulé « lien LoveGoBuy », pas celui de l'emoji 🔗).
- `scripts/scrape.mjs` : téléchargement des photos (originaux du canal, sans recompression, `PHOTO_REV`), choix de la
  couverture (`pick.mjs` + `rank-worker.mjs`, modèle CLIP), détourage par lots dans un processus séparé
  (`cutout-worker.mjs`), budget de temps par passage (`BUDGET_MIN`), sauvegarde après chaque groupe.
  Changer `COVER_REV` refait toutes les couvertures ; `PHOTO_REV` re-télécharge toutes les photos.
- `scripts/cutout.mjs` : détourage principal `vision.py` (via `vision.mjs`) : Grounding DINO repère le produit d'après
  son nom (`promptFor`), recadrage sur lui (règle, vignette, boîte et papiers restent dehors), puis BiRefNet
  (`models/birefnet-general.onnx`, téléchargé et mis en cache par le workflow, ~9 Go de mémoire, ~18 s par photo).
  Puis nettoyage (règles, boîtes, carton, vignette du canal). Si échec : ancienne méthode @imgly, puis `grabcut.mjs`.
  `watermark.mjs` repère la vignette panda « VYTOXX ». Chaque couverture a une miniature `cover-sm.webp` (480 px).
- Revue visuelle des couvertures : planche de toutes les `cover.webp`, puis `cover` dans `data/overrides.json`
  pour les mauvaises vues (talons, emballage, détail).
- Recadrage à la main (`cover` + `crop`) qui ne laisse voir que le produit (foulard à plat) : le détourage n'a plus de fond
  à retirer et échoue ; `cutout-worker.mjs` prend alors le recadrage tel quel comme couverture (carte Vytoxx et règle exclues par le cadre).
- Couverture préparée à la main (`ready`, avec `cover` = n° de la photo d'origine) : `{ "cover": 1, "ready": "data/covers/6112-housse.webp" }`,
  image 900×1200 détourée sur fond transparent, prise telle quelle par le robot. Pour un petit produit perdu dans une grande photo
  (AirPods, 24/12/2026) : morceau de photo agrandi ×4 par IA (npm `@upscalerjs/esrgan-thick`), puis contour tracé à la main.
  Revue complète des 328 couvertures le 24/12/2026 : 25 refaites ainsi (lisseur, bijoux, ceintures, chaussettes…). Détourage en local :
  `isnet-general-use.onnx` (dépôt rembg) sur un cadrage serré ; BiRefNet demande plus de 8 Go de mémoire. Parties cachées complétées : coin de
  l'écrin Rolex (4002), haut du bonnet noir (4717), bas du câble du lisseur (5983).
  Image changée plus tard → nouveau nom de fichier (c'est le nom qui déclenche la mise à jour).
- Catégorie « Accessoires » affichée « Autres » sur le site (MERGE dans app.js). Crampons = Chaussures.
- `data/overrides.json` : `{ "id": { "cover": n°photo, "category": "Bas", "kind": "wear|shoe|acc", "crop": [g,h,d,b], "hide": true } }`
  (`hide` retire l’article du site : lien mort, article plus disponible).
- `data/prices.json` : `{ checkedAt, rate: { eurPerCny, k, usd, at }, items: { id: { cny, eur, pid, at, checked, offSeen?, off? } } }`,
  écrit par `scripts/prices.mjs` à chaque passage. CNY = prix Weidian (`thor.weidian.com/detail/getItemSkuInfo`, champ
  `itemDiscountLowPrice` / 100), identique à LoveGoBuy (270 relevés sur 275 ; les 5 autres avaient changé chez le vendeur).
  Euros comme LoveGoBuy : taux à 4 décimales = cours CNY→USD du marché (open.er-api, sinon BCE via frankfurter) × k propre
  à la source (`K_BY_SOURCE` : 0,98 et 0,97725, mesurés le 11/11/2026 sur 9 pages LoveGoBuy, toutes au taux 0,1465 ;
  le cours BCE ne suit pas LoveGoBuy d'un jour à l'autre), puis `Math.floor(cny × taux × 100) / 100` sans correctif
  (comme leur site : 180 CNY → 26,36 €), vérifié sur 22 relevés à la main. Écart relevé à la main → recalculer k
  (taux LoveGoBuy ÷ cours de la source le même jour). Ne jamais faire lire LoveGoBuy par le robot (il bloque les robots).
  Nouvel article ou lien changé : relevé au passage suivant ; chaque prix revérifié environ toutes les 20 h.
  Article introuvable ou stock 0 chez le vendeur à deux relevés espacés de 20 h : `off` → masqué du site et des aperçus,
  réaffiché dès qu'il revient (rien n'est marqué si le relevé échoue pour la majorité des produits).
  Le prix n'est affiché que si `pid` = lien actuel de l'article. Le site LoveGoBuy bloque les robots : ne pas l'interroger.
- Site : `index.html` + `assets/app.js` (routage par #, accueil à chaque arrivée) + `assets/style.css` + `assets/config.js`.
  Accueil (refait le 16/11/2026, décision du board) : carte « liquid glass » (classe `.lg`) avec le panda détouré
  `assets/img/panda-hero.webp` sur la lumière floutée de la bannière (`hero-glow.webp`), plus petite sur téléphone ; juste
  dessous le Top du moment et les dernières arrivées (articles et prix dès le premier écran ; Top vide → dernières arrivées
  seules), puis l'aide pour commander (à côté de la carte sur ordinateur : `help-side` / `help-below`), puis les catégories.
  Essai en cours, NE RIEN CHANGER D'AUTRE sur l'accueil, le pop-up ou la fiche avant la lecture (à partir du 30/11/2026,
  14 jours pleins) : avant, du 1er au 16/11, 30 % des visiteurs ouvraient une fiche (`uo` 405 / `v` 1 370) et il y avait
  environ 8 clics d'inscription par jour (`p` 126 en 16 jours). Réussi si `uo`/`v` ≥ 36 % sans que `p` passe sous 6 par jour
  en moyenne ; sinon revenir à l'ancien ordre. Regarder jour par jour si une vidéo TikTok (`rtt`) a gonflé les chiffres. Couleurs d’identité : `--sun --terra --linen --navy --lgb`.
  Liquid glass sur tout le site : variables `--gl-*` et bloc « LIQUID GLASS SUR TOUT LE SITE » en fin de style.css ;
  la lumière floutée reste derrière chaque page (`html::before`). Pas d’italique, pas de police de code.
- Conventions du canal : vêtements photo 1 = face, photo 2 = dos — mais depuis fin novembre 2026 beaucoup de posts commencent
  par le vêtement plié (photo 1, parfois 2), la face à plat vient après (2 ou 3) : le robot garde alors parfois le vêtement plié
  (5884, 5866, 5833, 5526, 6010, 6033 corrigés à la main le 04/12) → `cover` dans overrides.json ; chaussures récentes photo 1 = talons, photo 2 = face ;
  dernière photo = une chaussure seule de profil, sur sa boîte et la balance.
- Ceintures : la photo « sur la balance » (ceinture enroulée avec sa boucle, sur la boîte) est essayée en premier pour la
  couverture. Elle est reconnue à l'afficheur vert de la balance (`scripts/scale-photo.mjs`, `onScale`), jamais à sa place
  dans le post : « la dernière photo » a donné un gros plan de lanière pour deux ceintures (erreur du 30/11, corrigée le 04/12/2026).
  Pas de photo sur la balance → ordre du modèle. Ne jamais tirer une règle de deux exemples : la mesurer sur tout le site d'abord.
- Photo de repli : si la photo voulue (`coverWant`) ne se détoure pas, le robot prend la suivante, souvent un gros plan tenu en
  main pour un accessoire. Le contrôle qualité le signale (« à voir ») : corriger par `cover` + `crop` dans overrides.json.
- Chaussures : couverture = UNE chaussure, vue de côté, bout à gauche, talon à droite, à plat (demande de Vytoxx), choisie
  automatiquement par `scripts/shoe-cover.mjs` (`autoShoe`, appelé par `cutout-worker.mjs`) : Grounding DINO repère chaque
  chaussure (`visionBoxes`, requête `detect` de vision.py), l'autre chaussure est effacée, détourage, puis orientation
  (quart de tour pour une chaussure couchée photographiée d'en haut, miroir si le bout est à droite, remise à plat).
  Priorité à la dernière photo (chaussure debout sur sa boîte) ; elle frôle souvent le cadre sans être coupée. Une vraie
  coupe = bord parfaitement droit aligné sur le cadre au bout du pied ou en haut (`cutEdges`) ; le talon est droit par nature.
  Si la dernière photo ne va pas, les autres sont essayées : vue debout d'abord, sinon la chaussure sur sa boîte même un peu
  coupée, en dernier recours une vue de dessus tournée. Rien de bon : ancienne logique (`sideCut`, puis vue de face).
  Réglages à la main (`data/overrides.json`, priorité sur l'automatique) : `side` (n° photo ou false), `flip`, `rotate`,
  `crop`, `erase` (zones à effacer), `keep`. `SIDE_REV` dans scrape.mjs refait toutes les chaussures (groupes de 12,
  ancienne couverture gardée si le nouvel essai échoue). Labo : branche `lab` (`lab/shoes.mjs`, 10 machines, résultats
  sur `lab-out-N`) pour essayer une règle sur toutes les chaussures avant de la mettre en service.
- Limite connue : un titre vague (« Nike running », « Nike Run Division ») est rangé dans Ensembles même si le post ne montre
  qu'un haut ou un bas. Essai de vérification par photos (`guessOutfit`, `lab/outfit.mjs`) non concluant le 11/11/2026 (un
  pantalon seul pris pour une tenue) : pas en service. Corriger par `category` dans overrides.json en attendant.
- Contrôle qualité automatique : `scripts/audit.mjs`, à chaque passage après les prix. Il relit tout le site (prix valable,
  détourage, fichiers, titre, lien, catégorie, fraîcheur des relevés) et écrit `data/health.json` (réécrit seulement si le
  résultat change), affiché en haut du tracker (`health()` dans tracker.js) et dans le compte rendu. Niveau `auto` = le robot
  corrige seul au passage suivant ; `voir` = a résisté (ex. détourage raté 3 fois : `coverTries`, un essai par jour dans
  scrape.mjs). Tout nouveau type de problème signalé par Vytoxx : ajouter le contrôle ici ET la correction dans le robot.
- Doublons (même lien LoveGoBuy, souvent une autre couleur) : `markDuplicates` garde le post le plus récent (`dupOf` sur les autres) ;
  le site (chargement dans app.js) ajoute les photos des posts en double à la suite de celles de l'annonce gardée.
  Jamais pour les versions normale/TOP (`lesser`, liens différents).
- Titres : nettoyés à chaque passage (`cleanTitle` : caractères pleine largeur « （NFC） » des vendeurs → « (NFC) »).
- Chat bot (`#aide`) : `assets/bot.js` (réponses `BOT`, tournures `P` par identifiant, langage SMS `SMS`, politesse `TALK`,
  sujets écartés `ASIDE` → renvoi au groupe ; question floue → le bot propose 2-3 questions). Tests : `test/bot.test.mjs`
  (ajouter un cas à chaque question mal comprise). Depuis le 19/12/2026 : (1) recherche d'articles dans le chat (`find` :
  « tu as des Jordan 4 ? », « doudoune Moncler », « c'est combien les TN ? » → jusqu'à 4 articles du site en petites cartes
  `.bm-item` avec le prix LoveGoBuy ; app.js passe `state.articles` à `answer(texte, { catalog })` ; autres façons de dire
  un article ou une marque dans `SYN` ; demandé mais absent du site → le bot le dit et renvoie vers le groupe ; une question
  qui cite un article sans en chercher un, « combien pèse un pull », garde sa réponse : liste `NOT_FIND` du test ; il faut tous
  les mots qui nomment l'article, un chiffre ou une couleur affine seulement ; marque connue + modèle inconnu → « pas exactement,
  voici ce qui s'en rapproche » ; « le moins cher » → tri par prix ; « nouveautés » → les derniers arrivés ; le bouton « Voir les
  N articles » ouvre le catalogue sur ces articles précis, `state.only`, effacé dès qu'on tape une autre recherche ; défauts
  trouvés par le testeur : liste `FINE` du test ; le nom entier d'un article tapé seul montre cet article dans les 4 cartes
  (`titled`, titre le plus complet en premier) : mesuré sur les 320 titres du site le 19/12, vérifié sur tout le catalogue de test
  à chaque `npm test` ; la marque « On » ne compte que si tous les autres mots sont des mots d'articles (« chaussures on ») ou si elle est
  demandée (« tu as des on ? », « tu as des chaussures on ? ») : jamais dans « que fait-on ? » ou « là on fait comment ») ;
  une recherche = un message fait de mots d'articles et de mots qui n'en font pas une phrase : petits mots, politesse, envie, prix
  (`REQ`, `ASK`, `PRICEW`, et les petits mots de `STOP` hors `MARK` : « bonjour jordan 4 », « tn svp », « tous les nike », « tu as aussi des
  uggs ? », « c'est combien les airpods »), plus quelques tournures retirées avant lecture (`strip` : « est-ce que », « il me faut », « tout
  ce qui est », « pour mon copain », « taille 42 »). Trois choses en font une PHRASE, jamais une recherche : un mot de `MARK` (« c'est », « ça »,
  « mon », « trop », « comment », « pourquoi » : « c'est trop long », « ça se porte comment »), un mot d'article juste après un sujet
  (`VERB` : « je porte du 42 »), un mot inconnu (sauf marque + modèle après elle : « dior b23 »). « long », « court », « fit » ne nomment
  jamais un article seuls (`ADJ`). Les mots du service (`SERVICE` : frais, garantie, contact, photos, promo, mail…) ne sont jamais des
  mots d'articles (« mail » ≠ « maillot ») et laissent la réponse du bot passer devant. « Je n'ai pas trouvé … sur le site » n'est dit
  que pour un vrai nom de produit ou de marque (`PRODUCTS`, ou un mot avec un chiffre : « ps5 ») ; sinon réponse habituelle ou « pas compris ».
  Une question sur le service qui cite un article garde sa réponse (« combien de temps pour des tn » → délai, « quelle taille pour la
  veste stone island » → taille) : une question de prix avec un mot de `SERVICE` n'est pas une question sur le prix de l'article, et un nom
  d'article en plusieurs mots ne passe devant une réponse reconnue que si cette réponse vient des mots de l'article eux-mêmes (« Yeezy 500 »
  → coupons). « tn taille 42 » : les cartes, puis la réponse sur les tailles. Mots de tous les jours qui sont aussi dans des titres (`WEAK` :
  haut, bas, max, ensemble, box, sport…) : écartés seulement dans leurs emplois courants (« en haut », « plus bas », « au max », « avec la
  box », « pour le sport », « tout ensemble », « lien de la chaîne ») ; « ensemble de sport », « l'ensemble », « le haut » restent des articles.
  Règle de fond (neuvième contrôle, 20/12/2026) : dans sa phrase, le bot ne recopie JAMAIS un mot du visiteur qui n'est pas dans un titre
  du site ou dans sa propre liste `PRODUCTS` (`query` = mots connus seulement ; « je n'ai pas trouvé « ps5 » » = mots de `PRODUCTS` seulement ;
  modèle inconnu : « Je n'ai pas exactement ce que tu cherches… pour « nike » »). Il ne peut donc écrire ni « rep », « fake », « vinted »,
  « hacoo », ni une faute de frappe, ni un mot quelconque : un mot rapproché d'un titre est écrit comme dans le titre (`canon` : « doudoun » →
  « doudoune », « replika » → « replica », et ce « replica » compte alors comme sujet écarté), une couleur ou un NOMBRE n'est écrit que si tous
  les articles montrés le portent (« tn 2 euros », « jordan 4 100 » → « tn », « jordan »), et « 1 1 » jamais hors d'un titre qui le porte. `npm test` le contrôle sur chaque réponse du fichier (plus de 17 000). Restent écrits tels quels les mots des titres
  de Vytoxx (« top quality », « UA », « 1.1 » dans « Nike Phenome Élite 1.1 » tapé en entier).
  Sujet écarté (`ASIDE` : rep, fake, fausses, copiées, dupes, vinted, hacoo, taxes, TVA… ; « 1.1 » / « 1:1 » écrit ainsi, ou deux « 1 » séparés par
  une espace ou un signe (« 1,1 », « 1/1 », « 1;1 », « 1 pour 1 ») à côté d'un nom d'article ; pas « 11 » (« jordan 11 », « tn 11€ »),
  ni « 1,1 kg », ni « commandé le 1/1 » ; « 2€/article » écrit avec la barre, pas « mon 2e article » ni « 25 euros, article abîmé ») ou sans réponse validée (`GROUP`) → toujours le renvoi au groupe, jamais
  de cartes. Seule exception : le nom entier d'un article tapé tel quel, ou le mot écarté ET les autres mots de la demande sont tous dans
  le nom de l'article montré (« replica margiela » → « Sneakers Replica Maison Margiela » ; « replica jordan 4 » → groupe). Tests : 434
  questions (`aside2` dans phrases.json) et les cas du neuvième contrôle. Une forme pas encore dans `ASIDE` (« repp », « un point un ») peut
  montrer des cartes, mais le mot n'est jamais repris : c'est la garantie côté sortie qui compte, pas la liste.
  Leçon du onzième contrôle : ne rien corriger « au passage » juste avant un contrôle. Trois petits ajouts non mesurés dans l'autre sens
  (question de prix resserrée, « 2e article », « 11 ») avaient cassé des réponses courantes ; ils ont été défaits et mis dans le test.
  Choix assumé : un mot d'article avec un seul petit mot neutre (« encore nike », « pas nike », « ok nike merci ») montre les articles.
  Les deux sens sont mesurés à chaque `npm test` sur le catalogue de test (108 articles, pas les 320 du site) : titres entourés de
  « bonjour », « svp », « je veux », « c'est combien » (756 cas), 87 tournures × 48 noms d'articles (4 176 cas), 151 questions sur le service,
  chaque mot des titres dans 42 phrases de tous les jours (10 362 cas), et 1 021 questions sur le service qui citent un article, avec
  la réponse que le bot donnait avant le 19/12 ; listes du HOCS dans `test/fixtures/phrases.json`.
  Ne jamais resserrer un sens sans mesurer l'autre (erreur du 19/12 : la règle contre « c'est trop long » avait cassé « je veux des jordan 4 »),
  et avant de dire que ça tient, écrire soi-même des phrases NEUVES dans les TROIS sens (demandes d'articles, phrases de tous les jours, questions sur le service qui
  citent un article) : le 20/12, celles déjà mesurées étaient à zéro
  alors que des tournures jamais essayées échouaient encore ;
  (2) deux questions dans un message → deux réponses (`es`), un article et une question → les cartes puis la réponse (`then`) ;
  questions sans réponse validée (point relais, Belgique, changer d'adresse : `GROUP`) → renvoi au groupe ; (3) 300 questions neuves ajoutées au test. Mesures (ne pas survendre) : sur 70 questions
  neuves écrites par Claude, 44 comprises par l'ancien bot, 55 par le nouveau avant retouches ; sur 102 questions pièges du
  Testeur (noms d'articles en un mot, hors-sujet), 67 bien traitées, 27 « pas compris » avec le bouton du groupe, 8 à côté.
  Une question neuve mal comprise s'ajoute au test, puis on corrige. La barre de recherche du catalogue se sert du même moteur
  (`VXBOT.match`) quand les mots exacts ne donnent rien (« doudounes », « sac lv »). Sans réponse validée par Vytoxx, donc
  renvoyées au groupe ou laissées telles quelles : coupons non reçus, paiement en plusieurs fois, point relais, pays livrés,
  changement d'adresse, « les chaussures arrivent avec la boîte ? », âge minimum. Le bot ne dit rien de nouveau sur LoveGoBuy sans validation de Vytoxx ; seul
  ajout du 19/12 : « la livraison n'est pas comprise dans le prix affiché » (déjà dit dans la réponse sur le paiement). Réponses validées par Vytoxx (coupons 485 € ≈ 500 €, un coupon par colis ;
  délais 3–7 j + 6–18 j ; prix optimaux 500 g–5 kg, le volume compte ; remboursement 8 j / 5 j, sur le solde ; stockage 60 j ;
  ligne la moins chère entre LoveGoBuy EU, DHL, DPD ; suivi : Colis › Détails › numéro de suivi, puis AfterShip en Europe). Jamais : taxe 2 €/article, 1.1, rep, Vinted, Hacoo, noms de helpers.
  Groupe de discussion : `chat` dans `assets/config.js` (t.me/LoveGoBuy_fr).
- Statistiques : compteur privé Cloudflare (`cloudflare/worker.js`, base D1 « vytoxx-stats », secrets PASS et KEY,
  compte Cloudflare de Vytoxx) à l'adresse `statsUrl` de `assets/config.js`. Le site envoie des compteurs anonymes
  (`stat()` dans app.js → POST /hit, codes listés dans worker.js) ; seul le tracker connecté les lit (POST /login → jeton
  90 jours, GET /stats). Le Worker se modifie dans le tableau de bord Cloudflare (Edit code), pas depuis GitHub.
  Tracker de Vytoxx : `tracker.html` (noindex), ouvert par une zone invisible sous « Canal Telegram » dans le menu
  (`.dr-secret`). Bouton Actualiser = lecture en direct. Jours et heures à l'heure de Paris (table `h` : heure par heure).
  Graphiques dans le temps en courbes. « Articles les plus cliqués » = même calcul que le Top du moment du site. Chart.js 4.4.1 hébergé sur le site (`assets/vendor/`), script du tracker dans `assets/tracker.js`. Le « Top du moment » reste sur abacus
  (clics par article, public par nature puisqu'affiché sur le site).
- Aperçus de partage : `scripts/og.mjs`, lancé au déploiement (pas enregistré dans le dépôt) : `og/home.jpg` (accueil) et, par article,
  `og/<id>.jpg` (1200×630, produit détouré, titre, prix LoveGoBuy, 500 €) + `p/<id>/index.html` (balises d'aperçu, renvoi vers `/?p=<id>`).
  Le bouton Partager d'une fiche donne `/p/<id>/?v=2` ; « Partager le site » donne `/s/` (page d'aperçu de l'accueil, renvoi en JS, jamais de meta refresh).
  Le bouton Partager du chat (`#bot-share`, en-tête du chat, demande de Vytoxx du 20/12/2026) donne `/aide/` : aperçu `og/aide.jpg` (panda + deux
  bulles), puis renvoi vers `/?aide=1`, qui ouvre directement le chat. C'est la seule autre exception à « accueil à chaque arrivée » (avec `?p=`) :
  un lien `/#aide` collé à la main arrive toujours sur l'accueil. Polices : `scripts/fonts/` (Bricolage Grotesque, Instrument Sans).
- Sécurité : politique CSP en `<meta>` dans index.html et tracker.html (aucun script en ligne, aucun script externe ; ajouter
  tout nouvel hôte dans `connect-src`/`img-src`). Tracker : anti-cadre, `form-action 'none'`, pas de referrer.
  Worker : /hit refusé sans l'origine du site, 300 envois max / 10 min par appareil ; /login 8 échecs/h par appareil et 60 au total,
  IP jamais stockées en clair ; le jeton dépend de PASS (changer PASS déconnecte tous les appareils).
