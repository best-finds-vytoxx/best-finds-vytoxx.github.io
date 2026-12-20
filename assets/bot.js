// Chat bot du site (#aide) : les réponses validées par Vytoxx et la compréhension des questions.
// Les réponses se modifient dans BOT ; les tournures qui les désignent dans P (même identifiant).
// hide: true → la question n'est jamais proposée, le bot répond seulement si on la pose.
(() => {
  const S = window.SITE || {};
  const BOT = [
    { id: 'search', q: 'Je cherche un article précis, comment je fais ?', k: 'cherche chercher trouve trouver lien liens article produit dispo disponible find recherche recherch existe modele',
      a: "1. Tape le <b>nom de l'article</b> dans la barre de recherche du site.<br>2. Rien ne sort ? Tape la <b>marque et le type de produit</b> (par exemple « Nike jogging »).<br>3. Il n'est pas sur le site ? Va sur le <b>groupe de discussion</b> et envoie une capture d'écran du produit en demandant gentiment le lien.", act: ['search', 'group'] },
    { id: 'delai', q: 'Dans combien de temps je reçois ma commande ?', k: 'temps delai delais combien jours semaines recevoir recois reception arrive arriver quand long attente livre livraison',
      a: "Compte environ <b>3 semaines</b> en tout :<br>• <b>3 à 7 jours</b> pour que le vendeur envoie ton article à l'entrepôt LoveGoBuy ;<br>• puis <b>6 à 18 jours</b> de livraison jusqu'à chez toi, selon la ligne choisie." },
    { id: 'suivi', q: 'Comment suivre mon colis ?', k: 'suivre suivi tracking numero colis trouve ou est aftership track localiser',
      a: "1. Dans l'appli LoveGoBuy, va dans <b>Colis</b> puis touche <b>Détails</b>.<br>2. Descends tout en bas et touche le <b>numéro de suivi</b> : il s'actualise au fur et à mesure, même tant que le colis est hors d'Europe.<br>3. Pour un suivi plus précis une fois le colis <b>arrivé en Europe</b>, copie ce numéro et colle-le sur <b>AfterShip</b> (site ou appli).", act: 'aftership' },
    { id: 'bloque', q: "Mon colis ne bouge plus, c'est normal ?", k: 'bouge bouger suivi tracking bloque rien nouvelle avance statut normal toujours depuis',
      a: "Oui, c'est fréquent : le suivi peut rester <b>plusieurs jours sans nouvelle info</b>, surtout pendant le vol et le passage en douane. Regarde le suivi dans l'appli (Colis, puis Détails, puis le numéro de suivi tout en bas). Tant que tu es dans les délais (6 à 18 jours de livraison), pas d'inquiétude. Au-delà, ouvre un <b>ticket</b> sur le site LoveGoBuy ou demande sur le groupe de discussion.", act: 'group' },
    { id: 'prixlivr', q: 'Combien coûte la livraison ?', k: 'combien cout coute prix livraison frais tarif poids estimer estimation kilo volume calcul cher',
      a: "Le prix dépend du <b>poids</b>, du <b>volume</b> du colis et de la ligne choisie.<br>• Les prix sont les plus avantageux entre <b>500 g et 5 kg</b> par colis.<br>• Le volume compte : un coussin d'1 kg coûte bien plus cher à envoyer qu'un pull épais d'1 kg.<br>• Pour estimer avant de payer, utilise l'onglet <b>Estimation</b> sur l'accueil LoveGoBuy.<br>• Poids indicatifs : t-shirt 250 g, short 350 g, pull 500 à 800 g, pantalon 600 g, chaussures 1 à 1,2 kg. Le poids est aussi indiqué sur la fiche de chaque article." },
    { id: 'essai', q: "C'est quoi le colis d'essai ?", k: 'colis essai test calcul precis exact vacuum vide sous volumineux emballage',
      a: "Pour <b>2 € par colis</b>, LoveGoBuy prépare ton colis et te donne son <b>poids et son prix de livraison exacts</b> en 24 h environ, avant que tu paies.<br>• Fais-le quand <b>tous tes articles sont arrivés</b> à l'entrepôt.<br>• Pour les articles volumineux (doudoune, pull épais…), choisis aussi le <b>Vacuum pack</b> (mise sous vide) : le colis prend moins de place et coûte moins cher.", act: 'tuto' },
    { id: 'coupons', q: `Comment obtenir les ${S.coupon || '500 €'} de coupons ?`, k: '500 485 coupon coupons reduction code promo offert offerts bon inscription parrainage cadeau',
      a: "Inscris-toi sur LoveGoBuy avec le lien du site : tu reçois <b>485 € de coupons</b> (environ 500 €), ajoutés <b>automatiquement</b> à ton compte dès l'inscription.<br>• Ils servent uniquement à réduire la <b>livraison</b>.<br>• Tu peux utiliser <b>un seul coupon par colis</b>.", act: 'promo' },
    { id: 'rembours', q: 'Comment me faire rembourser ?', k: 'rembourse remboursement rembourser annuler annulation cancel argent retour retourner',
      a: "• Si le vendeur n'a pas envoyé l'article au bout de <b>8 jours</b>, tu peux demander le remboursement.<br>• Une fois l'article arrivé à l'entrepôt, tu as <b>5 jours</b> pour le demander.<br>• L'argent revient sur ton <b>solde LoveGoBuy</b> (pas sur ton compte bancaire) en <b>3 à 8 jours</b>." },
    { id: 'qc', q: 'Je ne vois pas les photos de contrôle (QC)', k: 'qc photo photos controle verification entrepot voir vois pas apparait',
      a: "Les photos de contrôle arrivent en général <b>1 à 2 jours</b> après l'arrivée de l'article à l'entrepôt. Toujours rien au bout de <b>72 h</b> ? Ouvre un <b>ticket</b> sur le site LoveGoBuy pour les demander." },
    { id: 'message', q: "Que veut dire ce message de l'appli ?", k: 'message veut dire signifie recharge need closed ferme apply cancel statut appli application',
      a: "• « <b>Need to recharge</b> » : le prix de l'article a changé, tu dois payer la différence.<br>• « <b>Apply cancel</b> » : ta demande d'annulation est en cours.<br>• « <b>Colis fermé</b> » : l'article est resté plus de 60 jours à l'entrepôt et il est reparti chez le vendeur.<br>Un autre message ? Envoie une capture sur le groupe de discussion.", act: 'group' },
    { id: 'fiable', q: "LoveGoBuy, c'est fiable ?", k: 'fiable confiance arnaque scam serieux sur securise lovegobuy marche vraiment legit',
      a: "LoveGoBuy est un <b>agent d'achat</b> : il achète l'article au vendeur en Chine, le reçoit dans son entrepôt, te montre des <b>photos de contrôle</b>, puis te l'envoie. Si le vendeur n'envoie pas l'article, tu es <b>remboursé</b> sur ton solde LoveGoBuy. Le groupe de discussion est là si tu as un doute." },
    { id: 'ligne', q: 'Quelle ligne de livraison choisir ?', k: 'ligne dhl dpd europe eu transporteur choisir choix meilleure',
      a: "LoveGoBuy EU, DHL ou DPD : les délais sont <b>à peu près les mêmes</b>. Prends simplement la <b>moins chère</b> des lignes proposées pour ton colis." },
    { id: 'taille', q: 'Quelle taille prendre ?', k: 'taille tailles size guide mesure grand petit fit correspondance prendre',
      a: "Choisis la taille sur la page LoveGoBuy de l'article, avec le guide des tailles du vendeur. Les photos des fiches montrent l'étiquette, et la règle posée à côté donne les dimensions réelles. Un doute ? Demande sur le groupe de discussion.", act: 'group' },
    { id: 'stockage', q: 'Combien de temps mes articles restent à l\'entrepôt ?', k: 'stockage stocker garder entrepot jours gratuit reste rester 60 attendre',
      a: "Le stockage est <b>gratuit pendant 60 jours</b>. Passé ce délai, l'article repart chez le vendeur : pense à expédier ton colis avant." },
    { id: 'contact', q: 'Comment contacter le service client ?', k: 'service client contacter contact aide support ticket probleme parler joindre',
      a: "Ouvre un <b>ticket</b> sur le site LoveGoBuy, depuis ton compte. Tu peux aussi poser ta question sur le <b>groupe de discussion</b>.", act: 'group' },
    { id: 'commander', q: 'Comment commander un article du site ?', k: 'commander acheter achat commande etapes faire comment panier',
      a: "1. Ouvre la fiche de l'article et touche <b>Voir sur LoveGoBuy</b>.<br>2. Choisis ta taille et ta couleur, puis achète.<br>3. Quand l'article est à l'entrepôt, vérifie les photos de contrôle et demande l'expédition.<br>4. Paie la livraison avec tes coupons. Tout est montré pas à pas dans le tuto.", act: 'tuto' },
    { id: 'memephoto', q: 'Est-ce que je vais recevoir la même chose que sur les photos ?', k: 'meme photo photos reel reelle vrai qualite identique pareil',
      a: "Les photos des fiches sont les <b>photos exactes de l'article</b>, étiquettes et détails compris. Et quand ton article arrive à l'entrepôt, LoveGoBuy te montre des <b>photos de contrôle</b> avant l'envoi : tu vérifies que c'est bien ce que tu as commandé." },
    { id: 'payer', q: 'Comment payer ?', k: 'payer paiement carte bancaire apple pay google paypal moyen usd dollar euro',
      a: "LoveGoBuy propose plusieurs moyens : <b>carte bancaire</b>, <b>Apple Pay</b>, <b>Google Pay</b> et d'autres. Tu paies deux fois : l'article d'abord, la livraison ensuite." },
    { id: 'prixsite', q: 'Le prix affiché sur le site est-il le bon ?', k: 'prix affiche bon exact change yuan cny different',
      a: "Le prix affiché est celui de la page LoveGoBuy, relevé à la date indiquée sous le prix. Il peut changer : le prix qui compte est celui affiché sur LoveGoBuy au moment de commander. La <b>livraison n'est pas comprise</b> : elle se paie à part, au moment d'envoyer ton colis." },
    { id: 'separer', q: 'Pourquoi séparer les catégories dans mes colis ?', k: 'separer categories pourquoi electronique liquide bijou bijoux melanger',
      a: "L'électronique, les liquides et les bijoux partent sur des lignes de livraison spéciales. En les gardant chacun de leur côté, chaque colis part sur la bonne ligne et coûte moins cher." },
    { id: 'ecran', q: "Comment ajouter le site sur mon écran d'accueil ?", k: 'iphone android ecran accueil installer raccourci icone appli application telephone',
      a: "<b>iPhone</b> : dans Safari, touche « ••• », puis Partager, puis « Sur l'écran d'accueil ».<br><b>Android</b> : dans Chrome, touche « ⋮ » en haut à droite, puis « Ajouter à l'écran d'accueil ».<br>Toutes les étapes sont illustrées dans le petit tuto.", act: 'ecran' },
    { id: 'douane', q: 'Mon colis peut-il être saisi à la douane ?', hide: true, k: 'saisi saisie douane attrape attraper bloque confisque perdu risque',
      a: "C'est <b>extrêmement rare</b> : moins d'un colis sur 500. En général, le colis est simplement saisi et n'arrive pas chez toi. LoveGoBuy prend cela en charge : <b>si le colis est assuré, il est remboursé</b>. Les règles peuvent changer : pour ce genre de question, ouvre un <b>ticket</b> sur le site LoveGoBuy." },
  ];

  // ---------- compréhension des questions ----------
  // 1. la question est nettoyée (accents, majuscules, apostrophes, langage SMS, fautes de frappe courantes) ;
  // 2. chaque réponse a des « tournures » (P) qui la désignent presque à coup sûr, et des mots-clés (k) ;
  //    (« ! » devant une tournure = très forte, ex. un article cassé) ;
  //    un mot-clé présent dans beaucoup de réponses (« colis », « livraison ») compte peu, un mot rare compte beaucoup ;
  // 3. si deux réponses sont trop proches, le bot demande laquelle on veut au lieu de deviner ;
  // 4. si rien ne correspond vraiment, il le dit et propose le groupe de discussion ;
  // 5. « tu as des Jordan 4 ? » : le bot cherche lui-même dans les articles du site (find, plus bas) ;
  // 6. deux questions dans le même message (« combien de temps et combien ça coûte ? ») : il répond aux deux.
  const P = {
    search: ['(trouv|cherch|recherch)', '\\blien\\b', '\\bdispo', 'pas sur le site', 'existe (en|pas|sur)', 'ou (je peux )?(trouv|achet)', 'il est ou (le|l|cet|ce) (article|produit|lien)', 'vous avez (le|la|les|des|un|une)',
      '!rupture', 'indisponible', 'introuvable', 'plus (en stock|disponible)', 'lien .{0,12}(marche|fonctionne|mort|casse|\\bhs\\b)', '(ajouter|rajouter|mettre) (les|des|le|la|un|une) \\w+ (sur le site|au site)', 'vous pouvez (ajouter|rajouter)'],
    delai: ['combien de (temps|jours|jour|semaines|semaine)', '\\bquand\\b.*\\b(recoi|recev|arriv|livr|reçoi)', '(recoi|recev|arriv|livr)\\w* quand', '\\bdelai', '(temps|duree) de (livraison|reception|transport|envoi)', '(met|prend|faut)\\w* combien de', '(ca|sa|il) (met|prend) (combien|longtemps)', 'en combien de', 'long (a|pour) (arriver|recevoir|venir)', 'c est long', '(trop|si|tres|super|hyper|vraiment|tellement|aussi) long', 'ca fait long', 'arrive (quand|dans combien)', 'rapide',
      'avant noel', 'a temps pour', 'temps d attente', '!dure combien', '!combien .{0,15}\\bdure', 'pour quand', 'quand (je|j) .{0,12}(aurai|recevrai)', '(l ai|l aurai|l aurais) quand', '(\\d+|deux|trois|quatre) semaines'],
    suivi: ['\\bsuivi\\b', '\\bsuivre\\b', 'tracking', '\\btrack', 'numero de suivi', 'aftership', 'ou (est|en est) (mon|ma|le|la) (colis|commande|paquet)', 'ou en est', 'localiser',
      '(colis|commande|paquet) (est|il est|elle est) ou\\b', 'il est ou (mon|ma|le|la) (colis|commande|paquet)', 'ou (trouver|voir|je vois|est|je trouve) (le|mon|un) (suivi|tracking|numero)', 'sais ou est', 'ou (j )?en suis'],
    bloque: ['(ne |n )?bouge (plus|pas)', 'n avance (plus|pas)', '\\bbloque', '(pas|plus|aucune) (de |d )?(nouvelle|info|mise a jour|maj)', 'toujours (le meme|rien|pas|au meme)', 'rien ne (bouge|change|avance)', 'meme statut', 'depuis .* (jours|semaines) .*(rien|pareil|meme|bouge)',
      'en retard', '\\bcoince', '(pas|plus) a jour', 'met\\w* (pas|plus) a jour', 'aucune nouvelle', 'en transit depuis', 'ca fait \\d+ (jours|semaines)', 'toujours rien', '!(bloque|coince|retenu|arrete)\\w* (a|en|par|dans|au) (la |les )?douane', '!pas (encore )?recu .{0,25}(semaines|jours|mois)', '(pas|rien|jamais) (encore |toujours )?recu (mon|ma|le|la|mes) (colis|commande|article|paquet)', '!(y a|il y a|depuis) \\d+ (mois|semaines) .{0,30}(rien|pas) (encore )?recu', '(statut|suivi|colis) .{0,15}(change|evolue) (pas|plus)', 'depuis (\\d+ (jours|semaines|heures)|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|hier|longtemps)'],
    prixlivr: ['(combien|prix|cout|tarif|frais|cher).{0,30}(livraison|envoi|expedi|port\\b|shipping|colis|expedier|envoyer)', '(livraison|envoi|shipping|expedition|port\\b).{0,25}(combien|prix|cout|cher|tarif)', '\\bpoids\\b', '\\b(kg|kilo|kilos|grammes)\\b', 'estim', 'frais de port', 'combien je vais payer', '\\bpes(e|ent)\\b', 'combien (pese|coute l envoi)',
      '\\bfdp\\b', 'frais d (envoi|expedition)', 'combien d articles', 'c est cher d (envoyer|expedier)'],
    essai: ['colis (d )?essai', '\\bessai\\b', 'colis test', 'vacuum', 'sous vide', 'rehearsal', 'mise sous vide', '!(prix|poids|cout) exact .{0,25}(livraison|colis|envoi)', 'avant de payer', 'reduire le (volume|poids|prix)', 'compress'],
    coupons: ['livraison gratuite', '\\b(500|485)\\b', '!coupon', 'code promo', '\\bpromo\\b', 'reduc', 'parrain', '!inscri', 'creer (un |mon )?compte', 'ouvrir un compte', 'bon de reduction', '(500|485) euros? offert', 'invitation', '\\bbonus\\b', 'bienvenue', '(faut|besoin d|avoir|sans) (un )?compte', '!inscri\\w* sans', '!sans (le|ton|votre) lien'],
    rembours: ['recuper\\w* (mon|l|de l|mes) argent', '\\bargent\\b', '!rembours', 'annul', '\\bcancel', 'retour', 'recuperer (mon|l) argent', 'me faire rendre',
      'renvoyer', 'retourner', 'vendeur .{0,20}(envoi|envoy|expedi)\\w* (pas|rien|toujours)', '!vendeur .{0,20}(pas|rien)\\b', 'me plait pas', 'pas (satisfait|content)', 'change d avis', '!je me suis trompe'],
    qc: ['\\bqc\\b', 'photos? (de )?control', 'photos? (de l |a l |dans l )?entrepot', 'voir (mon|l) article avant', 'verifier (mon|l) article', 'photos? avant', '(recoi\\w*|recev\\w*|aurai|avoir|voir) (les|des|mes) photos', 'quand .{0,20}photos', 'pas (de|les|recu de|recu les|eu de|eu les) photos'],
    message: ['repayer', 'payer (la|une) difference', 'payer (encore|a nouveau|de nouveau)', 'supplement', 'need to recharge', '\\brecharge', 'apply cancel', 'colis (est )?ferme', 'veut dire', 'signifie', 'message (de|dans|sur) (l )?(appli|application|site)', 'ca veut dire quoi', 'c est quoi ce message'],
    fiable: ['c est quoi lovegobuy', 'lovegobuy c (est )?quoi', 'qu est ce que lovegobuy', 'comment (fonctionne|marche) lovegobuy', 'le site c (est )?quoi', 'c est quoi (le|ce) site', 'dangereu', 'agent d achat', 'fiable', 'arnaqu', '\\bscam', 'serieux', 'confiance', '\\blegit', '\\bsafe\\b', 'securis', 'c est sur\\b', 'sans risque', 'vraiment (fiable|sur|serieux)', 'se faire avoir',
      '\\bpeur\\b', 'me faire (avoir|voler|arnaquer)', 'deja (recu|commande)', '\\bavis\\b', 'temoignage'],
    ligne: ['\\bligne', '\\bdhl\\b', '\\bdpd\\b', 'transporteur', 'quel(le)? (livraison|mode de livraison|envoi) (choisir|prendre)', 'meilleure livraison', 'livraison la moins chere', 'mode d (envoi|expedition|livraison)', 'quelle livraison'],
    taille: ['\\btaille', '\\bsize', 'pointure', 'mesure', 'guide des tailles', 'taille (petit|grand)', 'quelle taille', 'je fais du\\b', 'je chausse', '\\bdu (xs|s|m|l|xl|xxl)\\b', '\\bdu (3[5-9]|4[0-9])\\b'],
    stockage: ['combien de temps .*(laisser|garder|rester|stock)', 'laisser (mes|les|mon|l) (article|colis)', 'laisser .*(combien de temps|entrepot)', '\\bgarder\\b', '\\bstock', 'reste(nt)? (a|dans) l entrepot', 'garder? (a|dans) l entrepot', '\\b60 jours', 'attendre (pour|avant d) (envoyer|expedier)',
      'payant .{0,25}entrepot', 'regrouper', '\\bgrouper', 'plusieurs commandes', 'attendre (d avoir|que tout|d en avoir)', 'tout recu', '\\brepart', 'au bout de combien'],
    contact: ['!\\bcass', '!\\babim', '!endommag', '!defectu', '!\\btrompe', '!mauvais(e)? (article|taille|couleur|produit|modele)', 'pas (le bon|la bonne|les bons) ', '!il manque', '\\bprobleme', '\\bsouci', 'service client', 'contacter', '\\bjoindre', '\\bsupport\\b', '\\bticket', 'parler (a|avec|au) (quelqu|une personne|un humain|le service|support)', 'qui (je )?contacte',
      '!reclamation', 'plainte', 'telephone', '\\bmail\\b', '!arrive (ouvert|dechire|vide)'],
    commander: ['entrepot .*(apres|ensuite|maintenant|quoi faire)', 'et apres', 'je fais quoi', '(prochaine|derniere) etape', '(expedi\\w*|envoyer) (mon|mes|le|les) (colis|articles?)', 'commander (les|le|la|des|un|une|cet|ce|cette)', 'veux commander', 'marche comment', 'fonctionne comment', 'comment (ca|sa) fonctionne', 'comment (je |j )?(commande|achet|passe)', 'passer (une |ma )?commande', 'acheter (un|cet|ce|l)', 'comment (ca|sa) marche', 'premiere commande', 'comment (on )?fait (pour )?(acheter|commander)', 'etapes pour commander', 'jamais commande',
      '^ comment (on|je) fai[ts] $', 'sais pas comment', '\\btuto', 'comprend\\w* rien', 'explique', 'on commande (sur|ou|comment)', '\\betapes\\b', 'par ou commencer', 'comment acheter', '\\bdebut', 'comment on (commande|achete)', 'on commande comment', '!marche a suivre'],
    memephoto: ['qualite', '(meme|pareil|identique).{0,25}photo', 'photo.{0,25}(reel|vrai|contractuel|identique|pareil)', 'recevoir la meme chose', 'conforme', 'ressembl', 'comme sur (la|les) photo'],
    payer: ['comment (je )?(pay|regl)', 'payer (avec|par|en)', 'par (carte|paypal)', 'paiement', '\\bcarte\\b', 'paypal', 'apple ?pay', 'google ?pay', 'moyens? de paiement', 'regler',
      '!(on|je) pa(y|i)e (comment|quand)', 'comment (on|je|tu) pa(y|i)', 'pa(y|i)e\\w* (comment|quand)', '!quand .{0,14}\\b(on|je) pa(y|i)e'],
    prixsite: ['en (euros?|dollars?|yuan)', 'prix (affiche|du site|sur le site|indique)', 'bon prix', 'prix (a|est) (change|different)', '\\byuan', '\\bcny\\b', 'pas le meme prix', 'prix (pas )?(a jour|exact)',
      'prix (est |n est |sont )?(pas |plus )?(le meme|les memes|a jour)', '!prix avec (la )?livraison', '!livraison (est |c est )?(comprise|incluse|inclus|compris)', 'prix .{0,12}(augment|baiss|mont)', 'si pas cher', 'pourquoi .{0,20}(pas cher|moins cher|si peu)'],
    separer: ['separ', 'electroniq', 'liquide', 'parfum', 'bijou', 'melanger', 'plusieurs categories', 'ecouteur', 'airpods', 'batterie', 'plusieurs colis', '(mettre|envoyer) .{0,30} avec\\b', 'dans le meme colis'],
    ecran: ['ecran d accueil', 'installer', 'raccourci', 'appli du site', 'application du site', 'telecharger (le site|l appli)', 'ajouter le site', 'icone', '(le )?site en appli', 'site (sur|dans) mon (iphone|telephone|tel|android|ecran|portable)', '(y a|il y a|existe|avez) .{0,12}appli'],
    douane: ['\\bdouane\\b', 'saisi', 'confisqu', '!(saisi|confisqu).{0,30}rembours', '!rembours.{0,30}(saisi|confisqu)', 'douane .*(bloque|pris|garde|attrap|saisi)', '(bloque|pris|attrap) .*douane', 'perdu', 'assurance', '\\bassure'],
  };
  // mots de langage SMS et fautes fréquentes → mot correct
  const SMS = {
    cb: 'combien', cmb: 'combien', cbn: 'combien', combiens: 'combien', tps: 'temps', qd: 'quand', kan: 'quand', qand: 'quand', kand: 'quand',
    pk: 'pourquoi', pq: 'pourquoi', pourkoi: 'pourquoi', koi: 'quoi', kwa: 'quoi', cmt: 'comment', cmnt: 'comment', comen: 'comment', komen: 'comment',
    jsp: '', stp: '', svp: '', slt: 'salut', bjr: 'bonjour', bsr: 'bonsoir', cc: 'coucou', mrc: 'merci', mci: 'merci', thx: 'merci', ty: 'merci',
    coli: 'colis', collis: 'colis', colie: 'colis', livraisson: 'livraison', livrason: 'livraison', livrer: 'livraison', livre: 'livraison', livree: 'livraison', livres: 'livraison',
    remboursser: 'rembourser', rembourcement: 'remboursement', ranbourser: 'rembourser', dispo: 'disponible', lgb: 'lovegobuy', lovegobuy: 'lovegobuy', site: 'site',
    cmd: 'commande', cde: 'commande', commende: 'commande', comande: 'commande', comander: 'commander', achte: 'achete', recu: 'recu', resu: 'recu',
    sa: 'ca', ca: 'ca', ke: 'que', ki: 'qui', g: 'j ai', jai: 'j ai', c: 'c est', cest: 'c est', ya: 'il y a', yaura: 'il y aura', tkt: '', mtn: 'maintenant',
    tracking: 'tracking', trk: 'tracking', suivit: 'suivi', suivie: 'suivi', semaine: 'semaines', jour: 'jours', ptn: '', wesh: 'salut', yo: 'salut', wsh: 'salut',
    jle: 'je le', jla: 'je la', jpeux: 'je peux', jpe: 'je peux', jveux: 'je veux', jsuis: 'je suis', chui: 'je suis', jfais: 'je fais', jdois: 'je dois', jvais: 'je vais',
    vs: 'vous', cv: 'ca va', oe: 'oui', ouais: 'oui', ouai: 'oui', dacc: 'd accord', nn: 'non', jcherche: 'je cherche', jrecherche: 'je recherche', jcherch: 'je cherche', jveu: 'je veux', jveut: 'je veux', tas: 'tu as', pa: 'pas', fai: 'fait', bg: '', frr: '', frero: '', frerot: '', bro: '', poto: '', dsl: '', tjr: 'toujours', tjrs: 'toujours', bcp: 'beaucoup', app: 'appli', tel: 'telephone', paye: 'paie', payes: 'paie',
  };
  const norm = (text) => {
    let t = String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/€/g, ' euros ').replace(/['’`´]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    t = t.split(' ').map((w) => (w in SMS ? SMS[w] : w)).filter(Boolean).join(' ');
    return ` ${t} `.replace(/\s+/g, ' ').replace(/ c est est /g, ' c est ').replace(/ portes? cartes? /g, ' portecartes ').replace(/ t shirts? /g, ' tshirt ').replace(/ air pods? /g, ' airpods '); // « porte carte » n'est pas une carte bancaire
  };
  // mots trop courants pour départager deux réponses
  const STOP = new Set(('a au aux avec dans chez sans entre ca ce ces cet cette c d de des du elle en est et etre il ils j je l la le les leur lui m ma me mes moi mon n ne nous on ou par pas pour qu que qui quoi quel quelle quels quelles s sa se ses si son sur t ta te tes toi ton tu un une vos votre vous y '
    + 'comment fais faire fait est sont suis peux peut puis veux voudrais aimerais savoir dire bien bon bonne alors donc mais aussi tout tous toute toutes tres trop plus moins deja encore '
    + 'vais va vas vont aller allez ete etait sera faut veut voulais avez avons chose truc '
    + 'mdr lol ptdr svp merci salut bonjour question aide besoin j ai avoir as ont c est il y quand combien pourquoi article articles produit site lovegobuy').split(' '));
  const stem = (w) => { w = w.replace(/(s|x)$/, ''); return w.length > 5 ? w.slice(0, 5) : w; };
  const words = (t) => t.trim().split(' ').filter((w) => (w.length > 2 || w === 'qc' || w === 'kg') && !STOP.has(w));
  const lev1 = (a, b) => { // distance d'édition ≤ 1 (une lettre en trop, en moins ou différente)
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0, j = 0, d = 0;
    while (i < a.length && j < b.length) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++d > 1) return false;
      if (a.length > b.length) i++; else if (b.length > a.length) j++; else { i++; j++; }
    }
    return d + (a.length - i) + (b.length - j) <= 1;
  };
  // index : pour chaque réponse, ses mots-clés (racines) ; poids d'un mot = rareté parmi les réponses
  const IDX = BOT.map((e) => {
    const keys = new Map();
    for (const w of words(norm(e.k))) keys.set(stem(w), w);
    for (const w of words(norm(e.q))) if (!keys.has(stem(w))) keys.set(stem(w), w);
    return { e, keys, re: (P[e.id] || []).map((p) => ({ r: new RegExp(p.replace(/^!/, '')), w: p[0] === '!' ? 8 : 4 })) };
  });
  const DF = new Map();
  for (const x of IDX) for (const s of x.keys.keys()) DF.set(s, (DF.get(s) || 0) + 1);
  const W = (s) => 1 + Math.log(BOT.length / (DF.get(s) || 1));

  // petites phrases de politesse et hors sujet
  const PALS = '(beaucoup|bcp|bien|pour|ton|ta|la|les|tes|aide|reponse|reponses|a|toi|le|bot|infos?|encore|mille fois|frere|chef|mec|gros|mon (gars|reuf|pote|frere)|l equipe|la team|infiniment|c est (gentil|top|parfait|cool))';
  const TALK = [
    { re: /^ ?(salut |bonjour |bonsoir )?(tu (peux|pourrais) m aider|j ai (une|des|un) (question|questions|probleme|souci)|aide moi|aidez moi|besoin d aide|help|aide)( stp| svp| s il te plait)? ?$/, a: 'Bien sûr ! Écris ta question en quelques mots (par exemple « délai de livraison » ou « comment suivre mon colis »), ou choisis-en une ci-dessous.' },
    { re: /^ ?(salut|bonjour|bonsoir|coucou|hello|hey|hi|cava|ca va|salam|re)( (ca va|toi|a toi|tout le monde|bot|le bot))* ?$/, a: 'Salut 👋 Pose-moi ta question sur la commande LoveGoBuy, ou choisis-en une ci-dessous.' },
    { re: new RegExp(`^ ?(ok |top |super |parfait |nickel |d accord |ah |oui |ca marche )*merci( ${PALS})* ?$`), a: 'Avec plaisir 🙌 Une autre question ?' },
    { re: /^ ?(ah |oui |bon )?(ok|okay|oki|d accord|dac|ca marche|super|top|parfait|cool|nickel|genial|oui|non|bien recu|compris|je vois|je comprends|c est bon|c est note|ah)( (merci|je vois|je comprends|c est bon|compris|top|super|parfait))* ?$/, a: 'Parfait ! Si tu as une autre question, je suis là.' },
    { re: /^ ?(mdr|lol|ptdr|haha|ahah|hahaha|xd|trop drole)( (mdr|lol|ptdr|haha|ahah|xd))* ?$/, a: '😄 Une autre question ?' },
    { re: /^ ?((ok |top |super )?merci (beaucoup |bcp |bien )?(et )?)?(bonne (soiree|journee|nuit|fin de journee)|au revoir|a plus|a bientot|a la prochaine|ciao|bye|salut a plus)( (a toi|merci|a plus))* ?$/, a: 'À bientôt 👋 Reviens quand tu veux si tu as une question.' },
    { re: /^ (c est qui|t es qui|t qui|tu es qui|qui es tu|t es quoi) $/, a: "Je suis l'assistant du site : je réponds aux questions les plus posées sur la commande LoveGoBuy. Pour parler à une vraie personne, passe par le groupe de discussion.", act: 'group' },
    { re: /\b(t es|tu es|es tu|qui es tu|un robot|un bot|une ia|un humain|une vraie personne)\b/, only: true, a: "Je suis l'assistant du site : je réponds aux questions les plus posées sur la commande LoveGoBuy. Pour parler à une vraie personne, passe par le groupe de discussion.", act: 'group' },
  ];
  // sujets dont le bot ne parle pas : il renvoie vers le groupe, sans rien affirmer
  const ASIDE = /\b(rep|reps|replica|replicas|replique|repliques|fake|fakes|faux|contrefa\w*|copie|copies|vinted|hacoo|taxe|taxes|tva|frais de douane|droits de douane|payer la douane|euros? par article|par article|euros? article|\d ?e article|declar\w*|legal|legale|illegal|illegale|original|originale|originales|originaux|authenti\w*|officiel|officielle|officiels|officielles|fausse|fausses|copiee?s?|copier|taxee?s?|taxer|contre facons?|dupes?|imitations?|hacco|haco|vintd|vinteed|repz|pandabuy|aaa|c est (des|du|de la) vrai\w*)\b/;
  // questions sans réponse validée par Vytoxx : renvoi au groupe plutôt qu'une réponse à côté
  const GROUP = /\b(point relais|points relais|mondial relay|relais colis|en relais|belgique|suisse|luxembourg|dom tom|la reunion|guadeloupe|martinique|plusieurs fois|en (2|3|4|10|deux|trois|quatre) fois|\d ?x sans frais|klarna|alma|mineur|mineure|quel age|adresse de livraison|chang\w* (d |mon |l )adresse)\b/;
  const TELEGRAM = /\b(rejoindre|acceder|trouver|ou est|c est quoi|lien (du|vers le|de)) .{0,14}(telegram|groupe|canal)\b/;
  const ONE1 = /(^|[^\d.,:])1 ?[.:] ?1(?![\d.,:])(?!\s*(kg|kilo|kilos|g|gr|grammes?|euros?|€|cm|m|h|jours?)\b)/i; // « 1.1 », « 1:1 » (pas « 1,1 kg », « 1/1 », « 1.1 kg »)
  // écrit autrement à côté d'un nom d'article : « tn 1,1 », « casquette 1/1 », « jordan 4 1 1 » (sans article : un poids, une date, une taille)
  const ONE1X = /(^|[^\d])1(\s*[^a-z0-9\s]{0,3}\s*|\s+(pour|to|point|virgule|sur)\s+)1(?!\d)(?!\s*(kg|kilo|kilos|g|gr|grammes?|euros?|€|cm|m|h|jours?|paires?|fois|colis|coupons?|articles?|semaines?|mois|pieces?)\b)/i;
  const ASIDE_A = "Pour cette question, le mieux est de demander directement sur le <b>groupe de discussion</b> : on te répondra au cas par cas.";

  // la réponse à UNE question (sans la recherche d'articles)
  const faq = (t) => {
    const ws = words(t);
    const scored = IDX.map((x) => {
      let sc = 0, hits = 0, kw = 0, strong = false;
      for (const { r, w } of x.re) if (r.test(t)) { sc += w; hits++; if (w > 4) strong = true; }
      for (const w of ws) {
        const s = stem(w);
        if (x.keys.has(s)) { sc += W(s); kw++; continue; }
        if (w.length >= 5) for (const [ks, k] of x.keys) if (k.length >= 5 && lev1(w, k)) { sc += W(ks) * 0.8; kw++; break; }
      }
      return { e: x.e, sc, hits, kw, strong };
    }).filter((x) => x.sc > 0).sort((a, b) => b.sc - a.sc);
    const hits = scored.reduce((n, x) => n + x.hits, 0);
    // une seule tournure reconnue suffit ; sans tournure, il faut au moins deux mots-clés de la même réponse
    const sure = scored.filter((x) => x.hits || x.kw >= 2);
    if (!sure.length || sure[0].sc < 1.8) {
      // question d'un ou deux mots (« livraison », « colis ») : on propose les réponses possibles
      if (ws.length && ws.length <= 2 && scored.length && ws.every((w) => IDX.some((x) => x.keys.has(stem(w))))) return { pick: scored.slice(0, 3).map((x) => x.e), hits };
      return { none: true, near: scored.slice(0, 3).map((x) => x.e), hits };
    }
    const strong = sure.find((x) => x.strong);
    if (strong) return { e: strong.e, hits, strong: true };
    const [a, b] = sure;
    // nettement devant → on répond ; trop serré → on demande
    if (!b || a.sc - b.sc >= 2 || a.sc >= b.sc * 1.45) return { e: a.e, hits };
    return { pick: sure.filter((x) => x.sc >= a.sc * 0.7).slice(0, 3).map((x) => x.e), hits };
  };

  // ---------- recherche d'un article du site (« tu as des Jordan 4 ? », « doudoune Moncler », « c'est combien les TN ? ») ----------
  // Le bot ne connaît aucun produit par cœur : il lit la liste des articles du site (titre, marque, catégorie) que app.js lui passe.
  // Autres façons de dire un type d'article ou une marque → morceaux à chercher dans « titre marque catégorie »
  const SYN = {
    chaussure: ['chaussures'], chaussures: ['chaussures'], basket: ['chaussures'], baskets: ['chaussures'], sneaker: ['chaussures'], sneakers: ['chaussures'], paire: ['chaussures'], paires: ['chaussures'], shoes: ['chaussures'], pompes: ['chaussures'],
    tn: ['tn', 'air max plus'], af1: ['air force'], airforce: ['air force'], aj4: ['jordan 4'], j4: ['jordan 4'], aj1: ['jordan 1'], j1: ['jordan 1'], airmax: ['air max'],
    jogging: ['jogger', 'jogging', 'pantalon', 'survet'], jogger: ['jogger', 'jogging', 'pantalon'], survet: ['survet', 'ensembles', 'jogger', 'jogging', 'pantalon'], survetement: ['survet', 'ensembles', 'jogger', 'jogging', 'pantalon'],
    hoodie: ['hoodie', 'hooded', 'hood', 'capuche'], capuche: ['capuche', 'hoodie', 'hooded', 'hood'], pull: ['pull', 'sweat', 'cardigan', 'knit'], pulls: ['pull', 'sweat', 'cardigan', 'knit'],
    tshirt: ['t shirt', 'tee'], tee: ['t shirt', 'tee'], teeshirt: ['t shirt', 'tee'], tshirts: ['t shirt', 'tee'], maillot: ['maillot', 'jersey'],
    doudoune: ['doudoune', 'puffer'], doudounes: ['doudoune', 'puffer'], veste: ['veste', 'jacket', 'coupe vent', 'windrunner', 'blouson'], vestes: ['veste', 'jacket', 'coupe vent', 'windrunner', 'blouson'], manteau: ['manteau', 'parka', 'doudoune'],
    ensemble: ['ensembles'], ensembles: ['ensembles'], tenue: ['ensembles'], sac: ['sac', 'sacoche', 'bag', 'pochette'], sacs: ['sac', 'sacoche', 'bag', 'pochette'], sacoche: ['sacoche', 'sac', 'pochette'],
    casquette: ['casquette'], casque: ['airpods max', 'casque audio', 'headphone'], casques: ['airpods max', 'casque audio', 'headphone'], lunettes: ['glasses', 'sunglasses', 'lunettes de soleil'], lunette: ['glasses', 'sunglasses', 'lunettes de soleil'], montre: ['montre', 'rolex', 'watch'], portecartes: ['porte cartes', 'porte carte', 'card holder'], ecouteurs: ['airpods', 'ecouteur'], ecouteur: ['airpods', 'ecouteur'], enceinte: ['enceinte', 'jbl'],
    claquette: ['claquette', 'slide', 'sandale'], claquettes: ['claquette', 'slide', 'sandale'], bottes: ['botte', 'boots', 'ugg'], crampons: ['crampon'],
    monclair: ['moncler'], vuitton: ['louis vuitton'], lv: ['louis vuitton'], ralph: ['ralph lauren'], rl: ['ralph lauren'], tnf: ['north face'], northface: ['north face'], cp: ['c p company'],
    stone: ['stone island'], nb: ['new balance'], pjs: ['parajumpers'], pj: ['parajumpers'], arcteryx: ['arc teryx'], uggs: ['ugg'], addidas: ['adidas'], naike: ['nike'], lacost: ['lacoste'],
  };
  // mots du titre trop vagues pour décider seuls qu'on parle d'un article
  const VAGUE = new Set('m xl xs xxl hiver homme femme noir noire noirs noires blanc blanche blancs blanches gris grise bleu bleue rouge vert verte rose beige marron jaune orange violet top quality qualite new nouveau nouvelle set pack edition special the and with pour sans piece accessoires autres electronique original prix'.split(' '));
  // mots qui servent à demander, pas à décrire l'article
  const ASK = new Set('cherche cherches chercher recherche trouve trouver lien liens disponible stock vends vendez vend faites voir ajouter rajouter prix coute coutent cher chere euros existe ici taille tailles couleur model modele modeles genre style comme marque marques paire paires dernier derniere toujours encore actuellement maintenant trucs aurais aurait auriez moins plus petit moyen possible besoin veux voudrais vends vendez proposez hasard reste'.split(' '));
  // Mots de politesse, d'envie ou de demande : autour d'un article, ils n'en font pas une phrase (« bonjour jordan 4 », « tn svp »,
  // « je veux des uggs », « vous avez encore des tn »). Tout autre mot (« c'est », « trop », « comment », « ça se ») en fait une phrase.
  const REQ = new Set('bonjour bonsoir bjr salut slt wsh wesh hello hey coucou cc yo svp stp merci mrc please plait s te vous je j tu t y a as avez aurais auriez aurait veux veut voudrais voudrai aimerais aimerai me moi peux peut pouvez pourrais pourriez montrer montrez voir avoir trouver pas ne n quoi quel quelle quels quelles ou ya on ok okay dac alors sinon besoin bro frero frerot frere frr reuf gros mec chef bsr re ah souhaite souhaiterais souhaiterai acheter prendre produits interesse interessee interesses interessent offrir cadeau cadeaux idee idees noel meme memes envoie envoyez donne donnez dispo dispos disponibles mets mettre prends prendrais kiffe adore aime passer passe tarif tarifs quelques plusieurs derniers dernieres meilleur meilleurs meilleure meilleures nouveau nouveaux nouvelle nouvelles liste deux trois juste affiche affichez catalogue rayon seulement uniquement collection collections categorie categories tendance tendances'.split(' '));
  // Mots qui font d'un message une phrase et non une recherche : « c'est », « ça », « mon », « trop », « comment », « pourquoi »…
  // Les autres petits mots (« aussi », « tous », « vos », « bien », « articles ») n'empêchent pas la recherche.
  const MARK = new Set('dans chez entre ca ce ces cet cette c elle elles est etre ils leur lui m ma mes mon par qu que qui sa se ses si son sur comment fais faire fait font sont suis savoir dire donc mais tres trop deja vais va vas vont aller allez ete etait sera faut voulais mdr lol ptdr question aide ai quand combien pourquoi site'.split(' '));
  // Mots du service (frais, garantie, contact, photos…) : jamais le nom d'un article, même s'ils ressemblent à un titre (« mail » / « maillot »)
  const SERVICE = new Set('super coup qualite qualites frais port ports cache caches cachee cachees garantie garanties sav retard retards minimum risque risques promo promos promotion promotions numero mail email mails contact contacts video videos guide facture factures limite limites commission abonnement preuve preuves echange echanges relais magasin magasins boutique boutiques info infos information informations photo photos express entrepot solution solutions insta instagram tiktok snap snapchat telegram whatsapp discord groupe groupes canal age emballage emballages service services date dates temps monde compte comptes application appli avis probleme problemes souci soucis reponse reponses conseil conseils astuce astuces code codes reduction reductions remise remises solde soldes insuffisant insuffisante taxe taxes tva assurance colis commande commandes livraison livraisons paiement paiements remboursement remboursements retour retours adresse adresses pays delai delais suivi douane coupon coupons parrainage point points erreur erreurs bug'.split(' '));
  // Noms de produits et de marques courants : s'ils sont demandés et absents du site, le bot le dit (« je n'ai pas trouvé … »).
  // Un mot inconnu qui n'est pas dans cette liste (« un entrepôt », « une garantie ») n'est pas pris pour un article.
  const PRODUCTS = new Set(('parfum iphone ipad macbook ps4 ps5 ps6 playstation xbox switch console manette lego labubu peluche pokemon sacoche banane casquette bonnet echarpe gant chaussette calecon boxer short bermuda jean chemise polo costume robe jupe legging manteau parka blouson bomber gilet cardigan sweat hoodie pull tshirt maillot survetement jogging pyjama lunette montre bague collier bracelet boucle chaine ceinture portefeuille portecartes sac valise coque ecouteur casque enceinte clavier chargeur tong claquette sandale botte bottine mocassin crampon basket sneaker chaussure croc ugg doudoune veste pantalon ensemble '
    + 'adidas nike puma reebok asics salomon vans converse timberland birkenstock gucci prada dior chanel hermes vuitton balenciaga burberry fendi versace givenchy celine loewe bottega ysl moncler arcteryx patagonia lacoste tommy hilfiger boss armani levis carhartt stussy supreme bape palace essentials corteiz trapstar syna hellstar sp5der spider amiri rhude kith represent jordan yeezy dunk shox vapormax samba campus gazelle spezial rolex cartier omega casio swatch apple samsung sony dyson airpods beats jbl bose oakley rayban goyard mcm coach kenzo jacquemus margiela lululemon gymshark psg barca real maillots').split(' '));
  const VERB = /^(je|j|tu|il|elle|on|ca|se|me|te|m)$/; // juste avant « porte », « montre », « suit », « coupe » : c'est un verbe, pas un article
  const ADJ = /^(long|longue|longs|longues|court|courte|courts|courtes|fit|no)$/;
  const ADJ1 = /^(autre|large)$/; // seulement tapés seuls (« large »), pas dans « autre chose », « autre couleur »
  // mots de tous les jours qui sont aussi dans des titres : ils ne nomment un article que seuls ou après « des, un, une, les »
  // (« ensemble », « des hauts ») ; pas dans « en haut », « au max », « avec la box », « tout ensemble », « pour le sport »
  const WEAK = /^(haut|bas|max|ensemble|box|logo|face|sport|foot|chaine)$/; // ne nomme jamais un article à lui seul
  const PRICEW = /^(c|est|sont|combien|cb|coute|coutent|prix|cher|chere|chers|cheres|ca|ces|il|elle|ils|elles|vaut|valent|fait|font|moins|plus|euros)$/; // les mots d'une question de prix
  const INTENT = /\b((tu|t|vous|y|il y) (n )?(as|avez|a|aurais|auriez|aurait) (pas |plus )?(des|du|de la|de l|d|de|les|le|la|un|une|quoi comme)|(avez vous|as tu|vendez vous) (des|du|de la|les|le|la|un|une)|(re)?cherch\w* (des|du|de la|les|le|la|un|une)|trouv\w* (des|du|de la|les|le|la|un|une)|liens? (du|de la|des|de l|pour|vers)|ou sont (les|vos)|montre\w* moi|il (vous |te |en )?reste (des|du|les|le|la|un|une)|(tu|vous) (vends|vendez|faites|proposez) (des|les|le|la|un|une))\b/;
  const SHIP = /\b(livraison|envoi|envoyer|expedi\w*|colis|port|kg|kilo|kilos|pese|pesent|poids|grammes)\b/;
  const PRICE = /\b(prix|combien|coute|coutent|cher)\b/;
  const flat = (s) => ` ${String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const plain = (w) => w.replace(/(s|x)$/, '');
  // le mot tel qu'il est écrit dans un titre du site : « replika » → « replica », « doudoun » → « doudoune » (le bot ne recopie pas une faute)
  const canon = (w, idx) => {
    const syn = SYN[w] || SYN[plain(w)];
    // une faute de frappe connue (« monclair », « addidas ») : le bot écrit le vrai nom
    if (syn) return syn.length === 1 && !syn[0].includes(' ') && syn[0].slice(0, 2) === w.slice(0, 2) && Math.abs(syn[0].length - w.length) <= 2 && syn[0] !== plain(w) && !idx.some((x) => x.toks.includes(w)) ? syn[0] : w;
    if (/^\d+$/.test(w)) return w;
    const p = plain(w);
    if (idx.some((x) => x.toks.some((k) => k === w || plain(k) === p))) return w;
    for (const x of idx) { const k = x.toks.find((k) => (p.length >= 4 && k.startsWith(p)) || (w.length >= 7 && k.length >= 7 && w.slice(0, 2) === k.slice(0, 2) && lev1(w, k))); if (k) return k; }
    return w;
  };
  const INDEX = new WeakMap();
  const indexOf = (catalog) => {
    if (!INDEX.has(catalog)) INDEX.set(catalog, catalog.map((a) => { const hay = flat(`${a.title} ${a.brand || ''} ${a.category || ''}`); return { a, hay, toks: hay.trim().split(' '), title: flat(a.title).trim().split(' ').filter((k) => k.length > 1 || /\d/.test(k)), brand: flat(a.brand || '').trim().split(' ').filter(Boolean) }; }));
    return INDEX.get(catalog);
  };
  // l'article contient-il ce mot de la question ?
  // (mot entier, ou son début s'il est assez long : « bag » ne doit pas trouver « bague », ni « switch » trouver « stitch »)
  const has = (x, w) => {
    const syn = SYN[w] || SYN[plain(w)];
    // (une abréviation compte aussi telle quelle : « cp » veut dire C.P. Company, mais « Coque CP » est un titre)
    if (syn) return (w.length <= 3 && x.toks.includes(w)) || syn.some((n) => (n.includes(' ') ? x.hay.includes(` ${n}`) : x.toks.some((k) => k === n || k === `${n}s` || (n.length >= 5 && k.startsWith(n)))));
    if (/^\d+$/.test(w)) return x.toks.includes(w);
    const p = plain(w);
    return x.toks.some((k) => k === w || plain(k) === p || (p.length >= 4 && k.startsWith(p)) || (w.length >= 7 && k.length >= 7 && w.slice(0, 2) === k.slice(0, 2) && lev1(w, k)));
  };
  const BROKEN = /\b(marche (pas|plus)|fonctionne (pas|plus)|mort|casse|\bhs\b|rupture|indisponible|introuvable|plus (en stock|disponible)|erreur)\b/; // lien cassé : montrer la même fiche n'aide pas
  const CHEAP = /\b(moins cher|moins chere|moins chers|moins cheres|pas cher|pas chere|pas chers|pas cheres|le moins|la moins|les moins|petit prix|petits prix|moins de \d+)\b/;
  const LATEST = /\b(nouveaute\w*|nouveaux articles|nouveaux produits|derniers articles|dernieres arrivees|quoi de neuf|quoi de nouveau|derniers ajouts)\b/;
  /** Cherche dans les articles du site ([{ id, title, brand, category, eur? }]). Renvoie null si la question ne parle pas d'un article,
   *  sinon { items (4 au plus), ids (tous), total, query, partial, cheap, latest } ; items vide = demandé mais pas sur le site. */
  const find = (text, catalog, f = null, force = false) => {
    if (!catalog || !catalog.length) return null;
    const asked = / montre\w* moi /.test(norm(text)); // « montre-moi les … » : demandé clairement
    const SIZE = / (en )?(taille|pointure) (\d{2}( \d)?|xs|s|m|l|xl|xxl) | en (\d{2}( \d)?|xs|xl|xxl) /; // « tn taille 42 », « doudoune en taille L » : une taille, pas un modèle
    const sized = SIZE.test(norm(text));
    // tournures toutes faites qui entourent un article sans en faire une phrase (« est-ce que », « il me faut », « tout ce qui est »)
    const strip = (x) => x.replace(/ air pods? /, ' airpods ').replace(/^ (ah )?d accord (et )?(?=\S)/, ' ').replace(/ (qu )?est ce qu(e)? /, ' ').replace(/ fai[st] (moi )?voir /, ' ').replace(/ j ai besoin /, ' ').replace(/ il (me|nous) fau(t|drait) /, ' ').replace(/ tout ce qui est /, ' ').replace(/ c est quoi (?=(vos|tes|les|des|comme) )/, ' ').replace(/ c est ou $/, ' ').replace(/ (je suis |ca m )?interess\w* (par |pour )?/, ' interesse ').replace(/ pas trop (cher\w*) /, ' pas $1 ').replace(/ (cet hiver|cet ete|cette annee) /, ' ').replace(/ comme (ca|cela|celles ci|ceux ci) /, ' ').replace(/ (c est |ce serait |est il |serait il )?possible d avoir /, ' ').replace(/ je vais prendre /, ' ').replace(/ c est pour (?=(des|les|du) )/, ' ').replace(/^ que (?=(des|les|du) )/, ' ').replace(/ ca existe( chez vous)? /, ' ').replace(/ par hasard /, ' ').replace(/ ce serait pour /, ' ').replace(/ rien que /, ' ').replace(/ (je veux|je voudrais|j aimerais) que (?=(le|la|les|des|l) )/, ' ').replace(/ c est possible $/, ' ').replace(/ c est ou (?=(les|des|vos|tes) )/, ' ').replace(/ sont ou $/, ' ').replace(/ (quels?|quelles?) sont (vos|tes|les) /, ' ').replace(/ pour (mon|ma|mes|un|une) (copain|copine|frere|soeur|pere|mere|fils|fille|mari|femme|pote|potes|ami|amie|amis|cousin|cousine|neveu|niece|papa|maman|mec|meuf|cheri|cherie|enfant|enfants|collegue) /, ' ').replace(SIZE, ' ').replace(/ (est|sont) (?=(dispo\w*|en stock) )/, ' ');
    let t = norm(text).replace(/ montre\w* moi /, ' ').replace(/ pas trop (cher\w*) /, ' pas $1 ').replace(/^ (ah )?(d accord|ok|okay) (et )?(?=\S)/, ' ');
    t = strip(t); // « en 42 » : une pointure, pas un modèle
    const cap = Number((t.match(/ moins de (\d+) /) || [])[1]) || 0; // « doudoune à moins de 50 euros »
    if (cap) t = t.replace(/ moins de \d+ /, ' moins cher ');
    f = sized || !f ? faq(t) : f;
    if (!force && LATEST.test(t) && !f.strong) { const l = [...catalog].sort((p, q) => q.id - p.id).slice(0, 4); return { items: l, ids: l.map((a) => a.id), total: l.length, query: '', partial: false, latest: true }; }
    const together = t.match(/ (mettre|mets|prendre|prends|acheter|commander|envoyer|grouper|regrouper|expedier|recevoir)\b(.*) ensemble $/); // « mettre … ensemble » : adverbe, sauf « je prends un ensemble »
    if (!force && (/^ ((ok|merci|ok merci) (boss|chef|bg|frero|frerot|frere|bro|gros|mec|a toi|a vous|beaucoup|bcp)|(ok |wsh |wesh |salut |slt |yo |bonjour |bjr |cc |coucou |hello |hey |merci )(l ami|mon ami|la team|le sang)) $/.test(norm(text)) || /^ merci (beaucoup|bien|bcp) /.test(norm(text)) || BROKEN.test(t) || (together && !/(^| )(des|un|une|l|le|les|d|cet)$/.test(together[2].trim())) || /^ merci (bien |beaucoup )?(pour|d) /.test(t))) return null; // « merci pour les tn » : un remerciement
    // « c'est quoi le moins cher ? » sans nommer d'article : les moins chers de tout le site
    const remark = / c est (\w+ )?pas cher/.test(t) && !/ (quoi|quel|quelle|quels|quelles|lequel|laquelle|lesquels) /.test(t); // « c'est pas cher » : une remarque, pas une demande
    if (!force && !remark && CHEAP.test(t) && !SHIP.test(t) && !f.hits && !/\bligne/.test(t) && catalog.some((a) => a.eur != null)) {
      const named0 = t.trim().split(' ').filter((w) => w && !STOP.has(w) && !ASK.has(w) && w.length > 1 && !/^(cher|chere|chers|cheres)$/.test(w));
      if (!named0.length) { const l = catalog.filter((a) => a.eur != null).sort((p, q) => p.eur - q.eur || q.id - p.id).slice(0, 4); return { items: l, ids: l.map((a) => a.id), total: l.length, query: '', partial: false, cheapest: true }; }
    }
    const idx = indexOf(catalog);
    const raw = t.trim().split(' ');
    // Une marque qui est aussi un petit mot courant (« On ») ne compte que dans deux cas sûrs, jamais ailleurs
    // (« que fait-on ? », « là on fait comment », « c'est quoi on » restent des questions) :
    //  - tous les autres mots du message sont des mots d'articles : « chaussures on », « on cloudmonster 3 » ;
    //  - elle est demandée par son nom : « tu as des on ? », « je cherche la marque on ».
    let brandStop = null;
    const onVerb = (n) => /^(a|n|y|en|le|la|les|l|m|t|s|lui|leur|dit|est|peut|va|fait|doit|se|me|te|nous|vous|veut|as|ai|avez|faut|voudrais|aimerais|pas|ne)$/.test(n) || (ASK.has(n) && !idx.some((y) => has(y, n))); // « on a… », « on cherche… » : le sujet, pas la marque
    const FILL = /^(des|de|du|la|le|les|un|une|d|l|et|a|au|aux|en|pour|avec|sans|marque)$/; // petits mots qui n'en font pas une phrase
    const isWord = (w) => !SERVICE.has(w) && idx.some((y) => has(y, w));
    const cands = raw.filter((w) => STOP.has(w) && w.length > 1 && !/^(des|de|du|la|le|les|un|une)$/.test(w) && idx.some((x) => x.brand.includes(w)));
    if (cands.length === 1 && raw.filter((x) => x === cands[0]).length === 1 && !onVerb(raw[raw.indexOf(cands[0]) + 1] || '')) {
      const w = cands[0];
      const only = (list) => { const rest = list.filter((x) => x !== w && !FILL.test(x) && !REQ.has(x) && !ASK.has(x) && !PRICEW.test(x) && !(STOP.has(x) && !MARK.has(x)) && x.length > 1 && !/^\d+$/.test(x)); return list.includes(w) && rest.every((x) => VAGUE.has(x) || VAGUE.has(plain(x)) || (!STOP.has(x) && isWord(x))) ? rest.length : -1; };
      const m = t.match(INTENT);
      // tout le message, ou tout ce qui suit « tu as des… », n'est fait que de mots d'articles
      if (only(raw) >= 1 || (m && only(t.slice(m.index + m[0].length).trim().split(' ').filter(Boolean)) >= 0)) brandStop = w;
    }
    const all = raw.filter((w) => w && (!STOP.has(w) || w === brandStop) && (w.length > 1 || /\d/.test(w)));
    const core = all.filter((w) => !REQ.has(w) || w === brandStop);
    const toks = core.filter((w) => !ASK.has(w) && !SERVICE.has(w) && !/^(elle|elles|ils|cher|chere|chers|cheres)$/.test(w));
    const known = [], unknown = [];
    // (une couleur ou un nombre absent des titres, « tn noires 43 », n'empêche pas la recherche)
    for (const w of toks) (idx.some((x) => has(x, w)) ? known : VAGUE.has(w) || VAGUE.has(plain(w)) || /^\d+$/.test(w) ? [] : unknown).push(w);
    const specific = known.filter((w) => !VAGUE.has(w) && !/^\d+$/.test(w));
    const named = unknown.filter((w) => w.length > 1 && !/^\d+$/.test(w));
    const intent = asked || INTENT.test(t);
    const isBrand = (w) => { const p = plain(w); return idx.some((x) => x.brand.some((b) => b === w || plain(b) === p)); };
    const cheap = CHEAP.test(t);
    const topSearch = f.e && f.e.id === 'search';
    const free = !f.hits || topSearch; // aucune autre réponse ne se reconnaît dans la question
    // « des airpods ? », « parfum » : ces mots servent aussi à la réponse sur les colis séparés, l'article passe devant
    const soft = free || (f.e && f.e.id === 'separer' && !f.strong);
    const inStock = f.e && !f.strong && ((f.e.id === 'stockage' && / en stock /.test(t)) || (f.e.id === 'commander' && / (acheter|achete|prendre) /.test(t))); // « tn en stock ? », « je veux acheter une ceinture » : on parle de l'article, pas du stockage ni de la façon de commander
    // Une recherche d'article est un message fait seulement de mots d'articles, de petits mots (« des, la, pour… ») et de mots de
    // demande ou de politesse (REQ, ASK) : « jordan 4 », « bonjour jordan 4 », « je veux une doudoune moncler », un titre entier.
    // Dès qu'il y a un autre mot (« c'est trop long », « ça se porte comment », « comment suit-on ? »), c'est une phrase, pas une
    // recherche, même si « long », « porte » ou « suit » figurent dans un titre du site (contrôles du HOCS des 19 et 20/12/2026).
    const typed = strip(` ${flat(text).trim().split(' ').map((w) => (w !== 'c' && w in SMS ? SMS[w] : w)).filter(Boolean).join(' ')} `).trim().split(' ').filter(Boolean); // les mots tels qu'ils sont écrits (« C.P. » ne devient pas « c'est p »)
    // « il » ne passe que dans « il y a », « il reste », « il me faut » (ou une question de prix : « il coûte combien »)
    const ilOk = (i) => /^(y|reste|vous|te|en|me|nous)$/.test(typed[i + 1] || '');
    const okWord = (w, extra, i) => w === 'il' ? ilOk(i) || !!(extra && extra.test(w)) : w === 'm' ? /^(en|taille)$/.test(typed[i - 1] || '') : FILL.test(w) || REQ.has(w) || ASK.has(w) || SERVICE.has(w) || VAGUE.has(w) || VAGUE.has(plain(w)) || /^\d+$/.test(w) || w === brandStop || (extra && extra.test(w)) || (STOP.has(w) && !MARK.has(w)) || isWord(w);
    // « je porte du 42 », « tu me montre » : le mot d'article vient juste après un sujet, c'est un verbe
    const verb = typed.some((w, i) => i && VERB.test(typed[i - 1]) && typed[i - 1] !== brandStop && !REQ.has(w) && !ASK.has(w) && !FILL.test(w) && isWord(w));
    const clean = (extra) => !verb && !/ ou pas $/.test(` ${typed.join(' ')} `) && typed.every((w, i) => okWord(w, extra, i));
    const wtoks = toks.filter((w) => !VAGUE.has(w) && !VAGUE.has(plain(w)));
    const whole2 = wtoks.length >= 2 && idx.some((x) => wtoks.every((w) => has(x, w))); // un article du site porte tous ces mots
    const sms = typed[0] === 'c' && typed[1] !== 'p'; // « c long », « c porte » : « c'est… » en langage SMS
    // question de prix sur un article : « c'est combien les jordan 4 », « bonjour, le prix des uggs svp », rien d'autre autour
    const weak0 = specific.length > 0 && specific.every((w) => WEAK.test(w)) && typed.some((w) => /^(max|min|maximum|minimum)$/.test(w)); // « combien max », « max combien »
    const serviceQ = typed.some((w) => SERVICE.has(w)); // on parle du service (« 3x sans frais », « jordan en promo ») : la réponse du bot passe devant
    const asksPrice = (PRICE.test(t) || cheap) && !serviceQ && !weak0 && !SHIP.test(t) && !/ et (pas |trop |tres )?(cher|chere|chers|combien)\b/.test(t) && clean(PRICEW);
    // … ou avec un modèle que le site n'a pas (« c'est combien le maillot psg ») : seulement si aucune autre réponse ne s'y reconnaît
    const priceLoose = (PRICE.test(t) || cheap) && !serviceQ && !weak0 && !SHIP.test(t) && !/ et (pas |trop |tres )?(cher|chere|chers|combien)\b/.test(t) && !verb && typed.every((w, i) => okWord(w, PRICEW, i) || (!STOP.has(w) && w.length > 1)) && unknown.every((w) => /\d/.test(w) || PRODUCTS.has(w) || PRODUCTS.has(plain(w)) || isBrand(raw[raw.indexOf(w) - 1] || '')); // un vrai produit, un modèle à chiffre, ou le mot juste après une marque
    // « en haut », « plus bas », « au max », « avec la box », « le logo », « pour le sport », « tout ensemble », « lien de la chaîne » :
    // des emplois de tous les jours, pas des articles ; « ensemble de sport », « l'ensemble », « le haut », « la chaine » en sont
    const weak = specific.length > 0 && specific.every((w) => WEAK.test(w)) && typed.some((w, i) => {
      if (!WEAK.test(w)) return false;
      const p = typed[i - 1] || '', pp = typed[i - 2] || '';
      if (/^(en|au|plus|avec|sans)$/.test(p)) return true;
      if (w === 'haut' && p === 'la' && typed.length === 2) return true; // « là-haut »
      if (w === 'bas' && ((p === 'prix' && i === typed.length - 1) || (i === 0 && typed[1] === 'les' && typed[2] === 'prix'))) return true; // « prix bas ? », « bas les prix »
      if (w === 'max' && /^(articles?|kg|kilos?|euros?|jours?|colis)$/.test(p)) return true;
      if (w === 'chaine' && p === 'la' && pp === 'a') return true; // « à la chaîne »
      if (/^(le|la|l)$/.test(p) && (/^(pour|avec|sans)$/.test(pp) || /^(box|logo)$/.test(w))) return true;
      if (p === 'pour') return true;
      if (w === 'ensemble' && i === typed.length - 1 && /^(tout|tous|toutes|deux|trois|avoir|mettre|mets|article|articles|colis|prendre|acheter|commander|envoyer|recevoir|grouper)$/.test(p)) return true;
      if (w === 'chaine' && typed.some((x) => /^(lien|liens|telegram|canal|rejoindre|votre|ta|ton|vos)$/.test(x))) return true;
      return false;
    });
    const bare = toks.length >= 1 && !unknown.length && clean() && !sms && !serviceQ && !weak;
    const pure = bare && core.length === toks.length; // aucun mot de question autour (« taille nike » n'est pas une recherche)
    // le nom d'un article du site tapé tel quel (« Yeezy 500 », « Sabots Birkenstock ») : il passe devant toute autre réponse,
    // même si un de ses mots ressemble à une question (500 → coupons, stock → stockage, track → suivi)
    const titled = pure && toks.length >= 2 && idx.some((x) => toks.every((w) => has(x, w)));
    const near = !intent && !serviceQ && raw.length <= 3 && raw.every((w) => FILL.test(w) || w === unknown[0] || isWord(w)) && unknown.length === 1 && !/ment$/.test(unknown[0]) && !/^(arrive|arrivee|arrives|arrivees|recu|recue|recus|bloque|bloquee|perdu|perdue|paye|payee|commande|commandee|expedie|expediee|envoye|envoyee|livre|livree|casse|cassee|abime|abimee|annule|annulee|rembourse|remboursee|valide|validee|confirme|normal|bizarre|vrai|faux|fake|oui|non|ok|quoi|bien|mal|top|nul|cool|gratuit|gratuite|gratuits|inclus|incluse|compris|comprise|offert|offerte|offerts)$/.test(unknown[0]) && raw.slice(0, raw.indexOf(unknown[0])).some(isBrand) && !f.hits && !SHIP.test(t) && specific.some(isBrand); // marque connue + modèle inconnu : « dior b23 », « adidas campus »
    if (weak && !force) return null;
    if ((force ? specific.length : specific.some((w) => !ADJ.test(w) && (!ADJ1.test(w) || typed.length === 1))) && (force || titled || (intent && !serviceQ && !f.strong && (soft || !unknown.length)) || (asksPrice && !unknown.length) || (priceLoose && free) || (bare && (free || inStock || (whole2 && !faq(` ${raw.filter((w) => !wtoks.includes(w)).join(' ')} `).hits))) || (pure && soft) || (topSearch && !unknown.length) || near)) {
      const within = (l) => { const u = l.filter((a) => a.eur != null && a.eur <= cap); return cap && u.length ? u : l; };
      // il faut tous les mots qui nomment l'article ; un chiffre ou une couleur affine seulement (« jordan 4 » ne doit pas ramener une « Boombox 4 »)
      const score = (x) => specific.reduce((n, w) => n + (has(x, w) ? 1 : 0), 0);
      let list = idx.map((x) => ({ x, n: score(x) })).filter((y) => y.n > 0);
      const best = Math.max(0, ...list.map((y) => y.n));
      list = list.filter((y) => y.n === best);
      let partial = best < specific.length || named.length > 0 || toks.some((w) => /^\d+$/.test(w) && !known.includes(w));
      for (const w of known.filter((k) => !specific.includes(k))) { const finer = list.filter((y) => has(y.x, w)); if (finer.length) list = finer; else if (/^\d+$/.test(w)) partial = true; }
      // d'abord les articles dont le titre est entièrement dans la question (« Chaussures On » avant les 67 autres chaussures), puis les plus récents
      const lit = (x, w) => { const p = plain(w); return x.title.some((k) => k === w || plain(k) === p || (p.length >= 4 && k.startsWith(p))) || ((SYN[w] || SYN[p]) && x.title.some((k) => has({ hay: ` ${k} `, toks: [k] }, w))); };
      const whole = new Map(list.map((y) => [y.x.a.id, y.x.title.every((k) => toks.some((w) => lit({ a: y.x.a, title: [k] }, w))) ? y.x.title.length : 0])); // le titre le plus complet d'abord
      const arts = within(list.map((y) => y.x.a)).sort(cheap ? (p, q) => (p.eur ?? 1e9) - (q.eur ?? 1e9) || q.id - p.id : (p, q) => whole.get(q.id) - whole.get(p.id) || q.id - p.id);
      // Le libellé : seulement des mots écrits dans les titres. Une couleur ou un NOMBRE n'y figure que si tous les articles montrés
      // le portent (« tn 1;1 », « tn 2 euros », « jordan 4 100 » → « tn », « jordan »), et « 1 1 » jamais, sauf dans un titre qui le porte.
      const shown = arts.slice(0, 4).map((a) => idx.find((x) => x.a === a));
      let label = toks.filter((w) => known.includes(w) && ((specific.includes(w) && !/^\d+$/.test(w)) || shown.every((x) => has(x, w)))).map((w) => canon(w, idx)).join(' ');
      if (/(^| )1 1( |$)/.test(label) && !shown.every((x) => / 1 1 /.test(flat(x.a.title)))) label = label.replace(/(^| )1( 1)+(?= |$)/g, '$11');
      return { items: arts.slice(0, 4), ids: arts.map((a) => a.id), total: arts.length, query: label, partial, titled: titled || (whole2 && (bare || asksPrice)), cheap: cheap && arts.some((a) => a.eur != null), sized, exact: arts.length > 0 && whole.get(arts[0].id) > 0 };
    }
    // demandé clairement (« tu as des … ? »), mais rien de ce nom sur le site
    // (seuls les mots de la liste PRODUCTS sont repris dans « je n'ai pas trouvé … » : jamais un mot quelconque du visiteur)
    const prod = named.filter((w) => PRODUCTS.has(w) || PRODUCTS.has(plain(w)));
    const onlyProd = !intent && free && prod.length > 0 && typed.every((w) => PRODUCTS.has(w) || PRODUCTS.has(plain(w)) || REQ.has(w) || FILL.test(w) || /^\d+$/.test(w)); // « ps5 », « ps5 svp »
    if ((intent || onlyProd) && soft && prod.length && !specific.length && toks.length <= 5) return { items: [], ids: [], total: 0, query: prod.join(' '), partial: false };
    return null;
  };
  const SEARCH = BOT.find((e) => e.id === 'search');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notFound = (query) => ({ id: 'search', q: SEARCH.q, act: SEARCH.act,
    a: `Je n'ai pas trouvé «\u00a0<b>${esc(query)}</b>\u00a0» sur le site pour l'instant.<br>1. Essaie un autre mot dans la <b>barre de recherche</b> (la marque, ou le type de produit).<br>2. Toujours rien ? Va sur le <b>groupe de discussion</b> et envoie une capture d'écran du produit en demandant gentiment le lien.` });

  // une question à la fois : politesse, sujets écartés, article du site, puis les réponses
  const one = (text, ctx) => {
    const t = norm(text);
    if (!t.trim()) return null;
    for (const x of TALK) if (x.re.test(t) && (!x.only || words(t).length <= 4)) return { talk: x.a, act: x.act };
    if (TELEGRAM.test(t)) return { talk: "Le <b>groupe de discussion</b> est sur Telegram : touche le bouton ci-dessous pour le rejoindre et poser ta question.", act: 'group' };
    const f = faq(t);
    const one1 = ONE1.test(String(text));
    const aside = (ASIDE.test(t) || one1) && !/\b(saisi|confisqu)/.test(t);
    // un article du site peut porter un mot écarté dans son nom (« Replica ») : s'il est demandé, on le montre
    let found = find(text, ctx.catalog, f);
    // « jordan 4 1.1 saisi ? » : la question porte sur la douane, pas de cartes
    if (found && /\b(saisi|confisqu)/.test(t) && (ASIDE.test(t) || one1 || ONE1X.test(String(text)))) found = null;
    // (jamais sur une simple demande : le bot écrirait lui-même « rep », « fake », « vinted » dans sa réponse)
    // sauf si le mot écarté est dans le nom même de l'article montré (« Sneakers Replica Maison Margiela ») ou si ce nom est tapé en entier
    const said = found && found.items.length ? ` ${found.query} ` : '';
    const asideQ = ASIDE.test(said);
    const inName = () => {
      const m = `${t}${said}`.match(new RegExp(ASIDE.source, 'g')) || []; const top = found.items[0]; if (!m.length || !top || one1 || found.partial) return false;
      const tt = flat(top.title); const mw = m.join(' ').split(' '); const others = found.query.split(' ').filter((w) => w && !mw.includes(w));
      // le mot écarté ET les autres mots de la demande sont tous dans le nom de l'article montré (« replica margiela », pas « replica jordan 4 »)
      return m.every((x) => tt.includes(` ${x} `)) && others.length > 0 && others.every((w) => tt.includes(` ${w}`));
    };
    const named11 = () => found.titled && found.exact && / 1 1 /.test(flat(found.items[0].title));
    if (found && found.items.length && (one1 || ONE1X.test(String(text))) && !/\b(saisi|confisqu)/.test(t) && !named11()) return { talk: ASIDE_A, act: 'group', aside: true };
    if (asideQ && !aside && !(found.titled && found.exact) && !inName()) return { talk: ASIDE_A, act: 'group', aside: true };
    if ((aside || GROUP.test(t)) && found && !(found.titled && found.exact) && !(aside && inName())) found = null;
    // « tn taille 42 » : l'article, puis la réponse sur les tailles
    if (found && found.items.length) return found.sized ? { e: SEARCH, ...found, then: [BOT.find((e) => e.id === 'taille')] } : { e: SEARCH, ...found };
    if (aside) return { talk: ASIDE_A, act: 'group', aside: true };
    if (found) return { e: notFound(found.query), missing: found.query };
    if (GROUP.test(t) && !f.strong) return { talk: ASIDE_A, act: 'group', aside: true };
    return f;
  };
  /** ctx.catalog : les articles du site [{ id, title, brand, category, eur }] (facultatif). */
  const answer = (text, ctx = {}) => {
    const whole = one(text, ctx);
    if (!whole) return null;
    // plusieurs questions dans le même message : on répond à chacune (seulement si elle est comprise à coup sûr)
    const parts = String(text).replace(/(\d)( ?)\.( ?)(\d)/g, '$1$2\u0001$3$4').replace(/(\d)( ?),( ?)(\d)/g, '$1$2\u0002$3$4').replace(/['’`´]/g, ' ').split(/[?!.;\n]+|,| et aussi | et (?=(?:sinon |apres )?(?:comment|combien|quand|ou |est ce|c est|c |ca |je |j |quel|pourquoi|y a|il y a|on |tu |vous |le |la |les |sur ))| mais (?=(?:comment|combien|quand|ou |est ce|c est|quel|pourquoi))| sinon | puis /i).map((s) => (s || '').replace(/\u0001/g, '.').replace(/\u0002/g, ',').trim()).filter((s) => s.length > 3);
    if (parts.length > 1 && !whole.aside) {
      const got = []; let items = null;
      for (const p of parts) {
        const r = one(p, ctx);
        if (r && r.aside) return r;
        if (r && r.items && !items) items = r; else if (r && r.e && !r.items && !r.missing && !got.includes(r.e)) got.push(r.e);
      }
      if (items && got.length) return { ...items, then: got.slice(0, 2) }; // « tu as des TN ? et c'est combien la livraison ? »
      if (got.length > 1) return { e: got[0], es: got.slice(0, 3) };
    }
    return whole;
  };
  /** Pour la barre de recherche du site : les articles qui correspondent aux mots tapés, pluriels et autres noms compris (ids), ou null. */
  const match = (text, catalog) => { const r = find(text, catalog, { hits: 0 }, true); return r && r.ids.length ? r.ids : null; };
  // un mot que le bot peut écrire lui-même : mot écrit tel quel dans un titre du site, ou de ses propres listes (produits, autres noms)
  const safe = (w, catalog) => PRODUCTS.has(w) || PRODUCTS.has(plain(w)) || !!(SYN[w] || SYN[plain(w)]) || indexOf(catalog).some((x) => x.toks.some((k) => k === w || plain(k) === plain(w)));
  window.VXBOT = { BOT, answer, find, match, norm, safe, debug: (q) => { const t = norm(q), ws = words(t); return IDX.map((x) => [x.e.id, x.re.filter(({ r }) => r.test(t)).length, ws.filter((w) => x.keys.has(stem(w)))]).filter((x) => x[1] || x[2].length); } };
})();
