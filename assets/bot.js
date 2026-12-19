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
    delai: ['combien de (temps|jours|jour|semaines|semaine)', '\\bquand\\b.*\\b(recoi|recev|arriv|livr|reçoi)', '(recoi|recev|arriv|livr)\\w* quand', '\\bdelai', '(temps|duree) de (livraison|reception|transport|envoi)', '(met|prend|faut)\\w* combien de', '(ca|sa|il) (met|prend) (combien|longtemps)', 'en combien de', 'long (a|pour) (arriver|recevoir|venir)', 'c est long', 'arrive (quand|dans combien)', 'rapide',
      'avant noel', 'a temps pour', 'temps d attente', '!dure combien', '!combien .{0,15}\\bdure', 'pour quand', 'quand (je|j) .{0,12}(aurai|recevrai)', '(l ai|l aurai|l aurais) quand', '(\\d+|deux|trois|quatre) semaines'],
    suivi: ['\\bsuivi\\b', '\\bsuivre\\b', 'tracking', '\\btrack', 'numero de suivi', 'aftership', 'ou (est|en est) (mon|ma|le|la) (colis|commande|paquet)', 'ou en est', 'localiser',
      '(colis|commande|paquet) (est|il est|elle est) ou\\b', 'il est ou (mon|ma|le|la) (colis|commande|paquet)', 'ou (trouver|voir|je vois|est|je trouve) (le|mon|un) (suivi|tracking|numero)', 'sais ou est', 'ou (j )?en suis'],
    bloque: ['(ne |n )?bouge (plus|pas)', 'n avance (plus|pas)', '\\bbloque', '(pas|plus|aucune) (de |d )?(nouvelle|info|mise a jour|maj)', 'toujours (le meme|rien|pas|au meme)', 'rien ne (bouge|change|avance)', 'meme statut', 'depuis .* (jours|semaines) .*(rien|pareil|meme|bouge)',
      'en retard', '\\bcoince', '(pas|plus) a jour', 'met\\w* (pas|plus) a jour', 'aucune nouvelle', 'en transit depuis', 'ca fait \\d+ (jours|semaines)', 'toujours rien', '(statut|suivi|colis) .{0,15}(change|evolue) (pas|plus)', 'depuis (\\d+ (jours|semaines|heures)|lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche|hier|longtemps)'],
    prixlivr: ['(combien|prix|cout|tarif|frais|cher).{0,30}(livraison|envoi|expedi|port\\b|shipping|colis|expedier|envoyer)', '(livraison|envoi|shipping|expedition|port\\b).{0,25}(combien|prix|cout|cher|tarif)', '\\bpoids\\b', '\\b(kg|kilo|kilos|grammes)\\b', 'estim', 'frais de port', 'combien je vais payer', '\\bpes(e|ent)\\b', 'combien (pese|coute l envoi)',
      '\\bfdp\\b', 'frais d (envoi|expedition)', 'combien d articles', 'c est cher d (envoyer|expedier)'],
    essai: ['colis (d )?essai', '\\bessai\\b', 'colis test', 'vacuum', 'sous vide', 'rehearsal', 'mise sous vide', '!(prix|poids|cout) exact .{0,25}(livraison|colis|envoi)', 'avant de payer', 'reduire le (volume|poids|prix)', 'compress'],
    coupons: ['livraison gratuite', '\\b(500|485)\\b', '!coupon', 'code promo', '\\bpromo\\b', 'reduc', 'parrain', '!inscri', 'creer (un |mon )?compte', 'ouvrir un compte', 'bon de reduction', '(500|485) euros? offert', 'invitation', '\\bbonus\\b', 'bienvenue', '!inscri\\w* sans', '!sans (le|ton|votre) lien'],
    rembours: ['recuper\\w* (mon|l|de l|mes) argent', '\\bargent\\b', '!rembours', 'annul', '\\bcancel', 'retour', 'recuperer (mon|l) argent', 'me faire rendre',
      'renvoyer', 'retourner', 'vendeur .{0,20}(envoi|envoy|expedi)\\w* (pas|rien|toujours)', '!vendeur .{0,20}(pas|rien)\\b', 'me plait pas', 'pas (satisfait|content)', 'change d avis', '!je me suis trompe'],
    qc: ['\\bqc\\b', 'photos? (de )?control', 'photos? (de l |a l |dans l )?entrepot', 'voir (mon|l) article avant', 'verifier (mon|l) article', 'photos? avant', '(recoi\\w*|recev\\w*|aurai|avoir|voir) (les|des|mes) photos', 'quand .{0,20}photos', 'pas (de|les|recu de|recu les|eu de|eu les) photos'],
    message: ['repayer', 'payer (la|une) difference', 'payer (encore|a nouveau|de nouveau)', 'supplement', 'need to recharge', '\\brecharge', 'apply cancel', 'colis (est )?ferme', 'veut dire', 'signifie', 'message (de|dans|sur) (l )?(appli|application|site)', 'ca veut dire quoi', 'c est quoi ce message'],
    fiable: ['c est quoi lovegobuy', 'lovegobuy c (est )?quoi', 'qu est ce que lovegobuy', 'comment (fonctionne|marche) lovegobuy', 'le site c (est )?quoi', 'agent d achat', 'fiable', 'arnaqu', '\\bscam', 'serieux', 'confiance', '\\blegit', '\\bsafe\\b', 'securis', 'c est sur\\b', 'sans risque', 'vraiment (fiable|sur|serieux)', 'se faire avoir',
      '\\bpeur\\b', 'me faire (avoir|voler|arnaquer)', 'deja (recu|commande)', '\\bavis\\b', 'temoignage'],
    ligne: ['\\bligne', '\\bdhl\\b', '\\bdpd\\b', 'transporteur', 'quel(le)? (livraison|mode de livraison|envoi) (choisir|prendre)', 'meilleure livraison', 'livraison la moins chere', 'mode d (envoi|expedition|livraison)', 'quelle livraison'],
    taille: ['\\btaille', '\\bsize', 'pointure', 'mesure', 'guide des tailles', 'taille (petit|grand)', 'quelle taille', 'je fais du\\b', 'je chausse', '\\bdu (xs|s|m|l|xl|xxl)\\b', '\\bdu (3[5-9]|4[0-9])\\b'],
    stockage: ['combien de temps .*(laisser|garder|rester|stock)', 'laisser (mes|les|mon|l) (article|colis)', 'laisser .*(combien de temps|entrepot)', '\\bgarder\\b', 'stock', 'reste(nt)? (a|dans) l entrepot', 'garder? (a|dans) l entrepot', '\\b60 jours', 'attendre (pour|avant d) (envoyer|expedier)',
      'payant .{0,25}entrepot', 'regrouper', '\\bgrouper', 'plusieurs commandes', 'attendre (d avoir|que tout|d en avoir)', 'tout recu', '\\brepart', 'au bout de combien'],
    contact: ['!cass', '!abim', '!endommag', '!defectu', '!trompe', '!mauvais(e)? (article|taille|couleur|produit|modele)', 'pas (le bon|la bonne|les bons) ', '!il manque', '\\bprobleme', '\\bsouci', 'service client', 'contacter', '\\bjoindre', '\\bsupport\\b', '\\bticket', 'parler (a|avec|au) (quelqu|une personne|un humain|le service|support)', 'qui (je )?contacte',
      '!reclamation', 'plainte', 'telephone', '\\bmail\\b', '!arrive (ouvert|dechire|vide)'],
    commander: ['entrepot .*(apres|ensuite|maintenant|quoi faire)', 'et apres', 'je fais quoi', '(prochaine|derniere) etape', '(expedi\\w*|envoyer) (mon|mes|le|les) (colis|articles?)', 'commander (les|le|la|des|un|une|cet|ce|cette)', 'veux commander', 'marche comment', 'fonctionne comment', 'comment (ca|sa) fonctionne', 'comment (je |j )?(commande|achet|passe)', 'passer (une |ma )?commande', 'acheter (un|cet|ce|l)', 'comment (ca|sa) marche', 'premiere commande', 'comment (on )?fait (pour )?(acheter|commander)', 'etapes pour commander', 'jamais commande',
      '^ comment (on|je) fai[ts] $', 'sais pas comment', '\\btuto', 'comprend\\w* rien', 'explique', 'on commande (sur|ou|comment)', '\\betapes\\b', 'par ou commencer', 'comment acheter', '\\bdebut', 'comment on (commande|achete)', 'on commande comment', '!marche a suivre'],
    memephoto: ['qualite', '(meme|pareil|identique).{0,25}photo', 'photo.{0,25}(reel|vrai|contractuel|identique|pareil)', 'recevoir la meme chose', 'conforme', 'ressembl', 'comme sur (la|les) photo'],
    payer: ['comment (je )?(pay|regl)', 'payer (avec|par|en)', 'par (carte|paypal)', 'paiement', '\\bcarte\\b', 'paypal', 'apple ?pay', 'google ?pay', 'moyens? de paiement', 'regler',
      '!(on|je) pa(y|i)e (comment|quand)', 'pa(y|i)e\\w* (comment|quand)', '!quand .{0,14}\\b(on|je) pa(y|i)e', 'plusieurs fois'],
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
    bg: '', frr: '', frero: '', frerot: '', bro: '', poto: '', dsl: '', tjr: 'toujours', tjrs: 'toujours', bcp: 'beaucoup', app: 'appli', tel: 'telephone', paye: 'paie', payes: 'paie',
  };
  const norm = (text) => {
    let t = String(text || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
      .replace(/€/g, ' euros ').replace(/['’`´]/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim();
    t = t.split(' ').map((w) => (w in SMS ? SMS[w] : w)).filter(Boolean).join(' ');
    return ` ${t} `.replace(/\s+/g, ' ').replace(/ c est est /g, ' c est ');
  };
  // mots trop courants pour départager deux réponses
  const STOP = new Set(('a au aux avec dans chez sans entre ca ce ces cet cette c d de des du elle en est et etre il ils j je l la le les leur lui m ma me mes moi mon n ne nous on ou par pas pour qu que qui quoi quel quelle quels quelles s sa se ses si son sur t ta te tes toi ton tu un une vos votre vous y '
    + 'comment fais faire fait est sont suis peux peut puis veux voudrais aimerais savoir dire bien bon bonne alors donc mais aussi tout tous toute toutes tres trop plus moins deja encore '
    + 'vais va vas vont aller allez ete etait sera faut veut voulais avez avons chose truc '
    + 'svp merci salut bonjour question aide besoin j ai avoir as ont c est il y quand combien pourquoi article articles produit site lovegobuy').split(' '));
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
    { re: /^ ?(salut |bonjour |bonsoir )?(tu (peux|pourrais) m aider|j ai (une|des|un) (question|questions|probleme|souci)|aide moi|aidez moi|besoin d aide|help)( stp| svp| s il te plait)? ?$/, a: 'Bien sûr ! Écris ta question en quelques mots (par exemple « délai de livraison » ou « comment suivre mon colis »), ou choisis-en une ci-dessous.' },
    { re: /^ ?(salut|bonjour|bonsoir|coucou|hello|hey|hi|cava|ca va|salam|re)( (ca va|toi|a toi|tout le monde|bot|le bot))* ?$/, a: 'Salut 👋 Pose-moi ta question sur la commande LoveGoBuy, ou choisis-en une ci-dessous.' },
    { re: new RegExp(`^ ?(ok |top |super |parfait |nickel |d accord |ah |oui |ca marche )*merci( ${PALS})* ?$`), a: 'Avec plaisir 🙌 Une autre question ?' },
    { re: /^ ?(ah |oui |bon )?(ok|okay|oki|d accord|dac|ca marche|super|top|parfait|cool|nickel|genial|oui|non|bien recu|compris|je vois|je comprends|c est bon|c est note|ah)( (merci|je vois|je comprends|c est bon|compris|top|super|parfait))* ?$/, a: 'Parfait ! Si tu as une autre question, je suis là.' },
    { re: /^ ?(mdr|lol|ptdr|haha|ahah|hahaha|xd|trop drole)( (mdr|lol|ptdr|haha|ahah|xd))* ?$/, a: '😄 Une autre question ?' },
    { re: /^ ?(merci (beaucoup |bcp |bien )?)?(bonne (soiree|journee|nuit|fin de journee)|au revoir|a plus|a bientot|a la prochaine|ciao|bye|salut a plus)( (a toi|merci|a plus))* ?$/, a: 'À bientôt 👋 Reviens quand tu veux si tu as une question.' },
    { re: /^ (c est qui|t es qui|tu es qui|qui es tu|t es quoi) $/, a: "Je suis l'assistant du site : je réponds aux questions les plus posées sur la commande LoveGoBuy. Pour parler à une vraie personne, passe par le groupe de discussion.", act: 'group' },
    { re: /\b(t es|tu es|es tu|qui es tu|un robot|un bot|une ia|un humain|une vraie personne)\b/, only: true, a: "Je suis l'assistant du site : je réponds aux questions les plus posées sur la commande LoveGoBuy. Pour parler à une vraie personne, passe par le groupe de discussion.", act: 'group' },
  ];
  // sujets dont le bot ne parle pas : il renvoie vers le groupe, sans rien affirmer
  const ASIDE = /\b(rep|reps|replica|replicas|replique|repliques|fake|fakes|faux|contrefa\w*|copie|copies|vinted|hacoo|taxe|taxes|tva|frais de douane|droits de douane|payer la douane|declar\w*|legal|legale|illegal|illegale|original|originale|originaux|authenti\w*|officiel|officielle|c est (des|du|de la) vrai\w*)\b/;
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
      if (ws.length && ws.length <= 2 && scored.length && ws.every((w) => IDX.some((x) => x.keys.has(stem(w))))) return scored.length === 1 ? { e: scored[0].e, hits } : { pick: scored.slice(0, 3).map((x) => x.e), hits };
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
    jogging: ['jogg', 'pantalon', 'survet'], joggings: ['jogg', 'pantalon', 'survet'], jogger: ['jogg', 'pantalon'], survet: ['survet', 'ensembles'], survetement: ['survet', 'ensembles'],
    hoodie: ['hood', 'capuche'], hoodies: ['hood', 'capuche'], capuche: ['capuche', 'hood'], pull: ['pull', 'sweat', 'cardigan', 'knit'], pulls: ['pull', 'sweat', 'cardigan', 'knit'],
    tshirt: ['t shirt', 'tee'], tee: ['t shirt', 'tee'], teeshirt: ['t shirt', 'tee'], tshirts: ['t shirt', 'tee'], maillot: ['maillot', 'jersey'],
    doudoune: ['doudoune', 'puffer'], doudounes: ['doudoune', 'puffer'], veste: ['veste', 'jacket', 'coupe vent', 'windrunner', 'blouson'], vestes: ['veste', 'jacket', 'coupe vent', 'windrunner', 'blouson'], manteau: ['manteau', 'parka', 'doudoune'],
    ensemble: ['ensembles'], ensembles: ['ensembles'], tenue: ['ensembles'], sac: ['sac', 'sacoche', 'bag', 'pochette'], sacs: ['sac', 'sacoche', 'bag', 'pochette'], sacoche: ['sacoche', 'sac', 'pochette'],
    casquette: ['casquette'], lunettes: ['lunette'], montre: ['montre', 'rolex'], montres: ['montre', 'rolex'], ecouteurs: ['airpods', 'ecouteur'], ecouteur: ['airpods', 'ecouteur'], enceinte: ['enceinte', 'jbl'],
    claquette: ['claquette', 'slide', 'sandale'], claquettes: ['claquette', 'slide', 'sandale'], bottes: ['botte', 'boots', 'ugg'], crampons: ['crampon'],
    monclair: ['moncler'], vuitton: ['louis vuitton'], lv: ['louis vuitton'], ralph: ['ralph lauren'], rl: ['ralph lauren'], tnf: ['north face'], northface: ['north face'], cp: ['c p company'],
    stone: ['stone island'], nb: ['new balance'], pjs: ['parajumpers'], pj: ['parajumpers'], arcteryx: ['arc teryx'], uggs: ['ugg'], addidas: ['adidas'], naike: ['nike'], lacost: ['lacoste'],
  };
  // mots du titre trop vagues pour décider seuls qu'on parle d'un article
  const VAGUE = new Set('homme femme noir noire blanc blanche gris grise bleu rouge vert rose top quality qualite new nouveau nouvelle set pack edition special the and with pour sans piece hauts bas accessoires autres electronique original prix'.split(' '));
  // mots qui servent à demander, pas à décrire l'article
  const ASK = new Set('cherche cherches chercher recherche trouve trouver lien liens disponible stock vends vendez vend faites montre montrez voir ajouter rajouter prix coute coutent cher chere euros existe ici taille tailles couleur model modele modeles genre style comme marque paire paires dernier derniere'.split(' '));
  const INTENT = /\b((tu|t|vous|y|il y) (n )?(as|avez|a) (pas |plus )?(des|du|de la|de l|d|de|les|le|la|un|une|quoi comme)|(avez vous|as tu|vendez vous) (des|du|de la|les|le|la|un|une)|(re)?cherch\w* (des|du|de la|les|le|la|un|une)|trouv\w* (des|du|de la|les|le|la|un|une)|liens? (du|de la|des|de l|pour|vers)|ou sont (les|vos)|montre\w* moi|vous (vendez|faites) (des|du|les))\b/;
  const SHIP = /\b(livraison|envoi|envoyer|expedi\w*|colis|port|kg|kilo|kilos|pese|pesent|poids|grammes)\b/;
  const PRICE = /\b(prix|combien|coute|coutent|cher)\b/;
  const flat = (s) => ` ${String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
  const plain = (w) => w.replace(/(s|x)$/, '');
  const INDEX = new WeakMap();
  const indexOf = (catalog) => {
    if (!INDEX.has(catalog)) INDEX.set(catalog, catalog.map((a) => { const hay = flat(`${a.title} ${a.brand || ''} ${a.category || ''}`); return { a, hay, toks: hay.trim().split(' ') }; }));
    return INDEX.get(catalog);
  };
  // l'article contient-il ce mot de la question ?
  const has = (x, w) => {
    const syn = SYN[w] || SYN[plain(w)];
    if (syn) return syn.some((n) => x.hay.includes(` ${n}`));
    if (/^\d+$/.test(w)) return x.toks.includes(w);
    const p = plain(w);
    return x.toks.some((k) => k === w || plain(k) === p || (p.length >= 4 && k.startsWith(p)) || (w.length >= 6 && k.length >= 6 && lev1(w, k)));
  };
  /** Cherche dans les articles du site. Renvoie null si la question ne parle pas d'un article, sinon { items, total, query, partial } (items vide = demandé mais pas sur le site). */
  const find = (text, catalog, f = null) => {
    if (!catalog || !catalog.length) return null;
    const t = norm(text);
    f = f || faq(t);
    const idx = indexOf(catalog);
    const toks = t.trim().split(' ').filter((w) => w && !STOP.has(w) && !ASK.has(w) && (w.length > 1 || /\d/.test(w)));
    const known = [], unknown = [];
    for (const w of toks) (idx.some((x) => has(x, w)) ? known : unknown).push(w);
    const specific = known.filter((w) => !VAGUE.has(w) && !/^\d+$/.test(w));
    const intent = INTENT.test(t);
    const topSearch = f.e && f.e.id === 'search';
    const free = !f.hits || topSearch; // aucune autre réponse ne se reconnaît dans la question
    const asksPrice = PRICE.test(t) && !SHIP.test(t);
    const bare = toks.length >= 1 && toks.length <= 4 && !unknown.length; // « jordan 4 », « doudoune moncler »
    if (specific.length && ((intent && !f.strong && (free || !unknown.length)) || (asksPrice && free) || (bare && (free || asksPrice)) || (topSearch && !unknown.length))) {
      const score = (x) => known.reduce((n, w) => n + (has(x, w) ? 1 : 0), 0);
      const ranked = idx.map((x) => ({ a: x.a, n: score(x) })).filter((x) => x.n > 0).sort((p, q) => q.n - p.n || q.a.id - p.a.id);
      const full = ranked.filter((x) => x.n === known.length);
      const list = full.length ? full : ranked.filter((x) => x.n === ranked[0].n);
      return { items: list.slice(0, 4).map((x) => x.a), total: list.length, query: known.join(' '), partial: !full.length };
    }
    // demandé clairement (« tu as des … ? »), mais rien de ce nom sur le site
    const named = unknown.filter((w) => w.length > 1 && !/^\d+$/.test(w));
    if (intent && free && named.length && !specific.length && toks.length <= 5) return { items: [], total: 0, query: toks.join(' '), partial: false };
    return null;
  };
  const SEARCH = BOT.find((e) => e.id === 'search');
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const notFound = (query) => ({ id: 'search', q: SEARCH.q, act: SEARCH.act,
    a: `Je n'ai pas trouvé « <b>${esc(query)}</b> » sur le site pour l'instant.<br>1. Essaie un autre mot dans la <b>barre de recherche</b> (la marque, ou le type de produit).<br>2. Toujours rien ? Va sur le <b>groupe de discussion</b> et envoie une capture d'écran du produit en demandant gentiment le lien.` });

  // une question à la fois : politesse, sujets écartés, article du site, puis les réponses
  const one = (text, ctx) => {
    const t = norm(text);
    if (!t.trim()) return null;
    for (const x of TALK) if (x.re.test(t) && (!x.only || words(t).length <= 4)) return { talk: x.a, act: x.act };
    if (ASIDE.test(t) && !/\b(saisi|confisqu)/.test(t)) return { talk: ASIDE_A, act: 'group', aside: true };
    const f = faq(t);
    const found = find(text, ctx.catalog, f);
    if (found) return found.items.length ? { e: SEARCH, ...found } : { e: notFound(found.query), missing: found.query };
    return f;
  };
  /** ctx.catalog : les articles du site [{ id, title, brand, category }] (facultatif). */
  const answer = (text, ctx = {}) => {
    const whole = one(text, ctx);
    if (!whole) return null;
    // deux questions dans le même message : on répond aux deux (seulement si chacune est comprise à coup sûr)
    const parts = String(text).split(/[?!.;\n]+|,| et (?=(?:aussi |sinon |apres )?(?:comment|combien|quand|ou |est ce|c est|c |ca |je |j |quel|pourquoi|y a|il y a|on |tu |vous |le |la |les ))| mais (?=(?:comment|combien|quand|ou |est ce|c est|quel|pourquoi))| sinon | puis /i).map((s) => (s || '').trim()).filter((s) => s.length > 3);
    if (parts.length > 1 && !whole.aside) {
      const got = [];
      for (const p of parts) { const r = one(p, ctx); if (r && r.e && !r.items && !got.includes(r.e)) got.push(r.e); if (r && r.aside) return r; }
      if (got.length > 1) return { e: got[0], es: got.slice(0, 3) };
    }
    return whole;
  };
  window.VXBOT = { BOT, answer, find, norm, debug: (q) => { const t = norm(q), ws = words(t); return IDX.map((x) => [x.e.id, x.re.filter(({ r }) => r.test(t)).length, ws.filter((w) => x.keys.has(stem(w)))]).filter((x) => x[1] || x[2].length); } };
})();
