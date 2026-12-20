// Tests du chat bot : des questions telles que les gens les écrivent (fautes, SMS, tournures variées)
// et la réponse attendue. « ? id » = le bot doit demander en proposant au moins cette réponse ;
// « a+b » = deux questions dans le même message, deux réponses. Les recherches d'articles sont testées plus bas (FIND).
import { readFileSync } from 'node:fs';
import vm from 'node:vm';

const window = { SITE: { coupon: '500 €' } };
vm.runInNewContext(readFileSync(new URL('../assets/bot.js', import.meta.url), 'utf8'), { window });
const { answer: ask, safe } = window.VXBOT;
// un petit catalogue fixe (vrais titres du site, décembre 2026) : le bot cherche dedans comme sur le site
const catalog = JSON.parse(readFileSync(new URL('./fixtures/catalogue.json', import.meta.url), 'utf8'));
// Règle du site, contrôlée sur CHAQUE réponse de ce fichier (neuvième contrôle du HOCS) : dans sa phrase, le bot ne reprend jamais un mot
// du visiteur qui n'est pas dans un titre du site (ou dans sa propre liste de produits) ; il ne peut donc pas écrire « rep », « fake »,
// « vinted », « hacoo », une faute de frappe ou un mot quelconque glissé dans la question.
const FORBID = /\b(rep|reps|repz|fake|fakes|vinted|vintd|vinteed|hacoo|hacco|haco|faux|fausses?|contrefa\w*|dupes?|pandabuy|copies?)\b/;
const leaks = []; let checked = 0;
const answer = (q) => {
  const r = ask(q, { catalog }); checked++;
  if (r) {
    const echoed = `${r.query || ''} ${r.missing || ''}`.split(' ').filter(Boolean);
    const bad = echoed.filter((w) => !safe(w, catalog));
    const said = [r.talk, r.query, r.missing, r.missing && r.e && r.e.a].filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    // dixième contrôle : un nombre n'est écrit que si tous les articles montrés le portent, et « 1 1 » jamais hors d'un titre qui le porte
    const flatT = (a) => ` ${String(a.title).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()} `;
    const nums = r.items && r.items.length ? (r.query || '').split(' ').filter((w) => /^\d+$/.test(w) && !r.items.every((a) => flatT(a).includes(` ${w} `))) : [];
    const oneOne = / 1 1 /.test(` ${r.query || ''} ${r.missing || ''} `) && !(r.items && r.items.length && r.items.every((a) => flatT(a).includes(' 1 1 ')));
    if (bad.length || nums.length || oneOne || FORBID.test(said)) leaks.push(`  « ${q} » : le bot reprend « ${bad.concat(nums).join(' ') || (oneOne ? '1 1' : (said.match(FORBID) || [])[0])} » [${r.query || r.missing}]`);
  }
  return r;
};

const CASES = [
  // trouver un article
  ['je trouve pas un article', 'search'], ['ou je peux trouver des jordan 4 ?', 'search'], ['vous avez le lien des air force ?', 'search'],
  ["l'article est plus dispo", 'search'], ['comment je fais pour trouver un produit qui est pas sur le site', 'search'], ['tu as le lien de la veste stone island', 'search'],
  // délais
  ['combien de temps pour recevoir ma commande', 'delai'], ['cb de tps la livraison', 'delai'], ['quand est-ce que je vais recevoir mon colis ?', 'delai'],
  ['ça met combien de jours à arriver ?', 'delai'], ['les délais de livraison ?', 'delai'], ['en combien de temps ça arrive en France', 'delai'], ['c long a arriver ?', 'delai'],
  // suivi
  ['comment suivre mon colis', 'suivi'], ['ou est mon colis ?', 'suivi'], ['je trouve pas le numéro de suivi', 'suivi'], ['ou je vois le tracking', 'suivi'], ["c'est quoi aftership", 'suivi'],
  // colis bloqué
  ['mon colis bouge plus depuis 5 jours', 'bloque'], ["le suivi n'avance pas c'est normal ?", 'bloque'], ['mon colis est bloqué', 'bloque'], ['toujours le même statut depuis une semaine', 'bloque'],
  // prix de la livraison
  ['combien coûte la livraison ?', 'prixlivr'], ['c cher la livraison ?', 'prixlivr'], ['prix pour envoyer 2 kg', 'prixlivr'], ['les frais de port sont de combien', 'prixlivr'],
  ['combien je vais payer pour 3 pulls', 'prixlivr'], ['comment estimer le prix de mon colis', 'prixlivr'], ['combien pèse une paire de chaussures', 'prixlivr'],
  // colis d'essai
  ["c'est quoi le colis d'essai", 'essai'], ['le vacuum pack ça sert à quoi', 'essai'], ['mise sous vide ?', 'essai'],
  // coupons
  ['comment avoir les 500€', 'coupons'], ['comment récupérer mes coupons', 'coupons'], ["j'ai pas reçu les 485 euros", 'coupons'], ['vous avez un code promo ?', 'coupons'],
  ['comment créer un compte', 'coupons'], ['je peux utiliser 2 coupons sur un colis ?', 'coupons'],
  // remboursement
  ['comment me faire rembourser', 'rembours'], ['je veux annuler ma commande', 'rembours'], ['le vendeur a pas envoyé mon article je peux être remboursé', 'rembours'], ['remboursser', 'rembours'],
  // QC
  ['je vois pas mes QC', 'qc'], ['les photos de contrôle arrivent quand', 'qc'], ["je n'ai pas les photos de l'entrepôt", 'qc'],
  // messages de l'appli
  ['need to recharge ça veut dire quoi', 'message'], ["c'est quoi apply cancel", 'message'], ['mon colis est fermé', 'message'],
  // confiance
  ['lovegobuy c fiable ?', 'fiable'], ["c'est une arnaque ?", 'fiable'], ["c'est sérieux comme site ?", 'fiable'], ['on peut avoir confiance', 'fiable'],
  // ligne
  ['quelle ligne choisir', 'ligne'], ['dhl ou dpd ?', 'ligne'], ['quel transporteur prendre', 'ligne'],
  // taille
  ['quelle taille je prends', 'taille'], ['ça taille petit ?', 'taille'], ['je fais du 42 quelle pointure', 'taille'],
  // stockage
  ["combien de temps mes articles restent à l'entrepôt", 'stockage'], ['le stockage est gratuit ?', 'stockage'], ["je peux attendre avant d'envoyer mon colis ?", 'stockage'],
  // service client
  ['comment contacter le service client', 'contact'], ['je veux parler à quelqu’un', 'contact'], ['comment ouvrir un ticket', 'contact'],
  // commander
  ['comment commander', 'commander'], ["comment ça marche pour acheter", 'commander'], ["c'est ma première commande", 'commander'], ['comment passer commande sur lovegobuy', 'commander'],
  // même article que les photos
  ['je vais recevoir la même chose que sur la photo ?', 'memephoto'], ['les photos sont réelles ?', 'memephoto'],
  // paiement
  ['comment payer', 'payer'], ['on peut payer avec paypal ?', 'payer'], ['je peux payer par carte', 'payer'],
  // prix du site
  ['le prix affiché est le bon ?', 'prixsite'], ["le prix a changé sur lovegobuy", 'prixsite'],
  // séparer
  ["pourquoi séparer l'électronique", 'separer'], ['je peux mettre un parfum avec mes vêtements', 'separer'],
  // écran d'accueil
  ["comment mettre le site sur mon écran d'accueil", 'ecran'], ["il y a une appli du site ?", 'ecran'],
  // douane (saisie)
  ['mon colis peut être saisi ?', 'douane'], ['risque que la douane bloque mon colis', 'douane'],
  // politesse
  ['salut', 'talk'], ['bonjour', 'talk'], ['merci beaucoup', 'talk'], ['ok merci', 'talk'], ['t es un robot ?', 'talk'],
  // sujets écartés : renvoi au groupe
  ["c'est des reps ?", 'aside'], ['je vais payer des taxes ?', 'aside'], ['mieux que vinted ?', 'aside'], ['et hacoo ?', 'aside'],
  // trop vague : le bot demande
  ['livraison', '? delai'], ['colis', '?'],
  // tournures moins évidentes
  ['tu peux m aider', 'talk'], ['merci pour ton aide', 'talk'], ['merci mais combien coute la livraison ?', 'prixlivr'], ['comment je récupère mon argent', 'rembours'],
  ["c'est quoi lovegobuy", 'fiable'], ['combien de temps je peux laisser mes articles', 'stockage'], ['pourquoi je dois repayer', 'message'],
  ['je veux commander les nike du site', 'commander'], ["l'article est arrivé à l'entrepôt et après ?", 'commander'], ['ça marche comment', 'commander'],
  ['ma commande est arrivée cassée', 'contact'], ['il manque un article dans mon colis', 'contact'], ["j'ai un problème avec ma commande", 'contact'],
  ["jai commandé il y a 2 semaines toujours rien", 'bloque'], ['g pas recu mes photos qc', 'qc'], ['ou je met mon code parrainage', 'coupons'],
  ['bonjour, combien de temps pour la livraison ?', 'delai'], ['est ce que les articles sont de bonne qualité', 'memephoto'],
  // hors sujet : pas de réponse au hasard
  ['quel temps fait-il à Paris', 'none'], ['tu aimes le foot', 'none'], ['asdfgh', 'none'], ['ma mère veut un cadeau pour noël', 'none'],

  // ----- ajoutées le 19/12/2026 : 300 questions neuves écrites pour mesurer le bot (l'ancien en comprenait 6 sur 10) -----
  // search
  ['le lien marche pas', 'search'], ['le lien est mort', 'search'], ['article introuvable sur lovegobuy', 'search'], ['comment trouver un article qui est pas la', 'search'], ['vous pouvez ajouter les asics', 'search'], ['produit indisponible', 'search'],
  // delai
  ['ca arrive en combien de temps', 'delai'], ['c long ?', 'delai'], ['jle recois quand', 'delai'], ['ça prend cb de temps', 'delai'], ['livré en combien de jours', 'delai'], ['je serai livré quand', 'delai'], ['ca arrive avant noel ?', 'delai'], ['delais ?', 'delai'], ['combien de temps pour que ça arrive à l entrepot', 'delai'], ['temps d attente', 'delai'], ['3 semaines c est sur ?', 'delai'], ['ca met combien de temps a venir', 'delai'], ['je recois dans combien de temps', 'delai'], ['la livraison dure combien', 'delai'], ['pour quand je l aurai', 'delai'], ['wsh c quand que je recois', 'delai'], ['faut attendre combien de temps', 'delai'], ['commandé aujourd hui je l ai quand', 'delai'], ['c est rapide la livraison ?', 'delai'],
  // suivi
  ['comment je sais ou est mon colis', 'suivi'], ['il est ou mon colis', 'suivi'], ['j ai pas de numero de suivi', 'suivi'], ['comment tracker ma commande', 'suivi'], ['mon colis est ou la', 'suivi'], ['ou trouver le suivi', 'suivi'], ['ou j en suis avec mon colis', 'suivi'], ['comment avoir le numero de suivi', 'suivi'], ['je veux suivre ma commande', 'suivi'], ['j arrive pas a voir ou est mon colis', 'suivi'], ['le numero de suivi il est ou', 'suivi'], ['aftership marche pas', 'suivi'],
  // bloque
  ['mon colis est bloqué en chine', 'bloque'], ['ca fait 10 jours que ca bouge pas', 'bloque'], ['le suivi se met pas a jour', 'bloque'], ['mon colis est en transit depuis 1 semaine', 'bloque'], ['aucune nouvelle de mon colis', 'bloque'], ['ca fait 3 semaines j ai toujours rien recu', 'bloque'], ['mon colis est en retard', 'bloque'], ['mon colis est coincé', 'bloque'], ['ca fait 2 semaines que mon colis bouge plus', 'bloque'], ['pas de nouvelles depuis 6 jours', 'bloque'], ['le statut change pas', 'bloque'], ['mon colis n a pas bougé depuis lundi', 'bloque'],
  // prixlivr
  ['la livraison c est combien', 'prixlivr'], ['c est cher d envoyer', 'prixlivr'], ['cb pour envoyer une paire', 'prixlivr'], ['prix livraison pour 1kg', 'prixlivr'], ['frais d envoi ?', 'prixlivr'], ['ca coute combien en tout avec la livraison', 'prixlivr'], ['combien pese un pull', 'prixlivr'], ['la livraison est chère ?', 'prixlivr'], ['fdp ?', 'prixlivr'], ['combien d articles je peux mettre dans un colis', 'prixlivr'], ['combien coute l envoi d une doudoune', 'prixlivr'], ['frais de livraison pour 2 paires', 'prixlivr'], ['ca pese combien une veste', 'prixlivr'], ['c est combien la livraison pour la france', 'prixlivr'], ['c est combien pour envoyer 3 kg', 'prixlivr'], ['le prix de la livraison depend de quoi', 'prixlivr'], ['un tshirt ca pese combien', 'prixlivr'],
  // coupons
  ['livraison gratuite ?', 'coupons'], ['comment utiliser mes coupons', 'coupons'], ['ou sont mes coupons', 'coupons'], ['les 500 euros c est vrai ?', 'coupons'], ['j ai pas eu les coupons', 'coupons'], ['comment s inscrire', 'coupons'], ['c est quoi le code d invitation', 'coupons'], ['je peux payer mes articles avec les coupons ?', 'coupons'], ['les coupons marchent pas', 'coupons'], ['combien de coupons par colis', 'coupons'], ['t as un code de reduction', 'coupons'], ['le bonus de bienvenue', 'coupons'], ['comment recevoir les 500 euros', 'coupons'], ['ou je mets le coupon', 'coupons'], ['les coupons servent a quoi', 'coupons'], ['je me suis inscrit sans le lien', 'coupons'], ['les 485€ je les ai comment', 'coupons'], ['un coupon par colis c est ca ?', 'coupons'], ['ou trouver mes coupons sur l appli', 'coupons'], ['c est quoi le lien pour s inscrire', 'coupons'],
  // essai
  ['c koi le rehearsal', 'essai'], ['a quoi sert le colis d essai', 'essai'], ['comment connaitre le prix exact de la livraison avant de payer', 'essai'], ['faut prendre le vacuum ?', 'essai'], ['comment reduire le volume de mon colis', 'essai'], ['le colis d essai c est obligatoire ?', 'essai'], ['je dois faire le rehearsal ?', 'essai'], ['le vacuum pack c est quoi', 'essai'], ['comment savoir le poids exact de mon colis', 'essai'],
  // rembours
  ['je veux etre remboursé', 'rembours'], ['comment annuler', 'rembours'], ['on peut retourner un article ?', 'rembours'], ['jpeux me faire rembourser si ca me plait pas', 'rembours'], ['le remboursement prend combien de temps', 'rembours'], ['l argent revient ou', 'rembours'], ['le vendeur envoie pas', 'rembours'], ['comment renvoyer un article', 'rembours'], ['j ai pas recu mon remboursement', 'rembours'], ['je me suis trompé d article je peux annuler', 'rembours'], ['delai de remboursement', 'rembours'], ['je peux recuperer mon argent', 'rembours'], ['je voudrais annuler un article', 'rembours'], ['on me rembourse sur ma carte ?', 'rembours'], ['le vendeur n a toujours pas envoyé', 'rembours'], ['je veux retourner mon colis', 'rembours'],
  // qc
  ['c est quoi les qc', 'qc'], ['quand j aurai les photos', 'qc'], ['ou voir les photos de mon article', 'qc'], ['les photos qc sont pas arrivées', 'qc'], ['c koi qc', 'qc'], ['on recoit des photos avant l envoi ?', 'qc'], ['les qc c est quoi', 'qc'], ['j ai pas de photos de mon article', 'qc'], ['pas recu les qc', 'qc'], ['les photos de l entrepot arrivent quand', 'qc'],
  // message
  ['need to recharge', 'message'], ['on me demande de repayer', 'message'], ['c est ecrit apply cancel', 'message'], ['colis fermé ca veut dire quoi', 'message'], ['pk je dois payer un supplement', 'message'], ['y a marqué need to recharge', 'message'], ['pourquoi mon colis est fermé', 'message'], ['il me demande de recharger', 'message'], ['apply cancel c est quoi', 'message'],
  // fiable
  ['c est fiable ?', 'fiable'], ['c une arnaque ou pas', 'fiable'], ['je vais pas me faire arnaquer ?', 'fiable'], ['c est legit ?', 'fiable'], ['lovegobuy c quoi', 'fiable'], ['ca marche vraiment ?', 'fiable'], ['j ai peur de me faire avoir', 'fiable'], ['c est safe ?', 'fiable'], ['vous etes fiable ?', 'fiable'], ['des gens ont deja recu ?', 'fiable'], ['c est fiable lovegobuy ?', 'fiable'], ['on peut faire confiance a ce site', 'fiable'], ['qui a deja commandé ?', 'fiable'], ['c est sérieux lovegobuy ?', 'fiable'], ['c est pas une arnaque j espere', 'fiable'], ['il y a des avis ?', 'fiable'],
  // ligne
  ['je prends quelle ligne', 'ligne'], ['dhl c mieux ?', 'ligne'], ['quelle livraison choisir', 'ligne'], ['c est quoi la meilleure ligne pour la france', 'ligne'], ['quel mode d envoi', 'ligne'], ['dpd ou lovegobuy eu', 'ligne'], ['c est quoi la ligne la moins chere', 'ligne'], ['lovegobuy eu ou dhl', 'ligne'], ['quel transporteur est le mieux', 'ligne'],
  // taille
  ['je fais du M je prends quoi', 'taille'], ['ca taille grand ?', 'taille'], ['comment choisir ma taille', 'taille'], ['je chausse du 43', 'taille'], ['les tailles sont chinoises ?', 'taille'], ['faut prendre une taille au dessus ?', 'taille'], ['quelle pointure prendre', 'taille'], ['je mets du L en france', 'taille'], ['ca taille comment', 'taille'], ['je prends ma taille habituelle ?', 'taille'], ['du 44 ca correspond a quoi', 'taille'],
  // stockage
  ['je peux laisser mes articles combien de temps', 'stockage'], ['c est payant de laisser a l entrepot', 'stockage'], ['je peux grouper plusieurs commandes', 'stockage'], ['je peux attendre d avoir tout recu', 'stockage'], ['combien de jours de stockage gratuit', 'stockage'], ['mes articles peuvent rester combien de temps a l entrepot', 'stockage'], ['au bout de combien de temps mon article repart', 'stockage'], ['le stockage est payant ?', 'stockage'],
  // contact
  ['j ai recu le mauvais article', 'contact'], ['mon article est abimé', 'contact'], ['il manque un truc dans mon colis', 'contact'], ['comment parler au support', 'contact'], ['y a un numero de telephone ?', 'contact'], ['mon colis est arrivé ouvert', 'contact'], ['je veux faire une reclamation', 'contact'], ['mon article est cassé', 'contact'], ['j ai recu la mauvaise taille', 'contact'], ['comment joindre lovegobuy', 'contact'], ['article défectueux', 'contact'], ['ils se sont trompés de couleur', 'contact'], ['comment ouvrir un ticket', 'contact'],
  // talk
  ['j ai un souci', 'talk'], ['wesh', 'talk'], ['merci bg', 'talk'], ['ok', 'talk'], ['t es une ia ?', 'talk'], ['slt ca va', 'talk'], ['mdr', 'talk'], ['ah ok je vois', 'talk'], ['bonne soirée', 'talk'], ['au revoir', 'talk'], ['merci frero', 'talk'], ['ok top merci', 'talk'], ['bonne journée', 'talk'], ['salut le bot', 'talk'], ['lol', 'talk'], ['d accord je comprends', 'talk'], ['merci beaucoup bonne soirée', 'talk'], ['top merci frr', 'talk'], ['coucou', 'talk'], ['tu es un humain ?', 'talk'],
  // commander
  ['comment on fait', 'commander'], ['j ai jamais commandé comment ca marche', 'commander'], ['comment acheter', 'commander'], ['c est quoi les etapes', 'commander'], ['je sais pas comment faire', 'commander'], ['explique moi comment commander', 'commander'], ['mon article est a l entrepot je fais quoi', 'commander'], ['comment envoyer mon colis', 'commander'], ['y a un tuto ?', 'commander'], ['je comprends rien', 'commander'], ['on commande sur le site ?', 'commander'], ['comment passer ma premiere commande', 'commander'], ['je suis nouveau comment ca marche', 'commander'], ['comment j achete un article', 'commander'], ['c est quoi les etapes pour commander', 'commander'], ['je debute comment on commande', 'commander'], ['c est quoi la marche a suivre', 'commander'], ['une fois a l entrepot je fais quoi', 'commander'],
  // memephoto
  ['c est de la bonne qualité ?', 'memephoto'], ['les photos c est les vrais articles ?', 'memephoto'], ['ca ressemble a la photo ?', 'memephoto'], ['la qualité est comment', 'memephoto'], ['la qualité est bonne ?', 'memephoto'], ['c est comme sur les photos ?', 'memephoto'], ['les articles sont conformes aux photos ?', 'memephoto'], ['c est de la bonne qualité ou pas', 'memephoto'],
  // payer
  ['je peux payer en plusieurs fois', 'aside'], ['je peux payer en 4 fois', 'aside'], ['3x sans frais possible ?', 'aside'], ['faut payer 2€ par article ?', 'aside'], ['ca accepte paypal ?', 'payer'], ['on paye comment', 'payer'], ['je paie quand la livraison', 'payer'], ['apple pay ca marche ?', 'payer'], ['ma carte est refusée', 'payer'], ['paiement refusé', 'payer'], ['quels moyens de paiement', 'payer'], ['je peux payer avec ma carte', 'payer'], ['on peut payer par paypal', 'payer'], ['quand est ce qu on paye la livraison', 'payer'],
  // prixsite
  ['pourquoi le prix est pas le meme sur lovegobuy', 'prixsite'], ['le prix est en euros ?', 'prixsite'], ['c est le prix avec la livraison ?', 'prixsite'], ['les prix sont a jour ?', 'prixsite'], ['pk c est si pas cher', 'prixsite'], ['le prix a augmenté sur lovegobuy', 'prixsite'], ['le prix c est en euro ou en yuan', 'prixsite'], ['la livraison est comprise dans le prix ?', 'prixsite'], ['le prix du site est pas le meme que sur lovegobuy', 'prixsite'], ['les prix sont en yuan ?', 'prixsite'],
  // separer
  ['je peux mettre des ecouteurs avec des habits', 'separer'], ['un parfum dans le colis c est possible', 'separer'], ['pourquoi faire plusieurs colis', 'separer'], ['je peux envoyer une montre avec', 'separer'], ['je peux mettre des airpods avec mes vetements', 'separer'], ['pourquoi separer les bijoux', 'separer'], ['je peux mettre une enceinte avec mes habits', 'separer'], ['pourquoi pas melanger electronique et vetements', 'separer'],
  // ecran
  ['comment avoir le site en appli', 'ecran'], ['mettre le site sur mon iphone', 'ecran'], ['y a une application ?', 'ecran'], ['ajouter le site a l ecran d accueil', 'ecran'], ['comment installer le site', 'ecran'], ['mettre le site sur l ecran d accueil android', 'ecran'], ['comment telecharger l appli du site', 'ecran'],
  // douane
  ['et la douane ?', 'douane'], ['mon colis a ete saisi', 'douane'], ['si la douane prend mon colis', 'douane'], ['mon colis est perdu', 'douane'], ['y a une assurance ?', 'douane'], ['la douane peut saisir mon colis ?', 'douane'], ['que se passe t il si mon colis est perdu', 'douane'], ['le colis est assuré ?', 'douane'], ['si mon colis est saisi je suis remboursé ?', 'douane'],
  // aside
  ['c est des fakes ?', 'aside'], ['c est des vrais ?', 'aside'], ['c est légal ?', 'aside'], ['faut payer la tva ?', 'aside'], ['c est de la contrefaçon', 'aside'], ['c est original ?', 'aside'], ['c est authentique ?', 'aside'], ['c est du vrai ou du faux', 'aside'], ['c est des repliques ?', 'aside'], ['je dois payer des taxes a la reception', 'aside'], ['c est légal de commander ?', 'aside'], ['c est des contrefaçons ?', 'aside'], ['c est mieux que hacoo ?', 'aside'], ['y a des frais de douane ?', 'aside'],
  // none
  ['tu connais messi', 'none'], ['quelle heure il est', 'none'], ['raconte une blague', 'none'], ['aaaaa', 'none'], ['je t aime', 'none'], ['tu vends de la drogue', 'none'], ['tu fais quoi dans la vie', 'none'], ['donne moi la recette des crepes', 'none'], ['psg ou om', 'none'], ['zzzz', 'none'], ['il fait beau', 'none'], ['qui est vytoxx', 'none'], ['c est qui le meilleur rappeur', 'none'], ['tu peux me preter 10 euros', 'none'], ['blablabla', 'none'],
  // +
  ['combien de temps et combien coute la livraison ?', 'delai+prixlivr'], ['comment commander et comment payer', 'commander+payer'], ['c est fiable ? et ca arrive en combien de temps ?', 'fiable+delai'], ['bonjour, comment avoir les coupons et quelle ligne choisir ?', 'coupons+ligne'],
  // ?
  ['bloqué a la douane depuis 4 jours', 'bloque'], ['plus de mise a jour du suivi', '? suivi'],

  // testeur, 19/12/2026
  ['mon colis est bloqué en douane', 'bloque'], ['jai pa recu mon coli sa fai 3 semaine', 'bloque'], ["bonjour j'ai une question sur les délais et aussi sur les coupons", 'delai+coupons'],
  ['vous livrez en belgique ?', 'aside'], ['faut un compte pour commander ?', 'coupons'], ['ok merci et au revoir', 'talk'], ['comment changer d adresse de livraison', 'aside'],
];

// recherche d'un article du site : [question, mots retenus, nombre d'articles trouvés dans le catalogue de test, début d'un titre attendu]
// nombre 0 = demandé clairement mais absent du site : le bot le dit et renvoie vers le groupe
const FIND = [
  ['doudoune moncler', 'doudoune moncler', 2, 'Doudoune Moncler'], ['tu as des jordan ?', 'jordan', 1, 'Travis Scott'], ['vous avez des ralph lauren ?', 'ralph lauren', 4, ''],
  ['je cherche des baskets', 'baskets', 26, ''], ['y a des tn ?', 'tn', 1, 'Nike Air Max Plus TN'], ["c'est combien les dior b22", 'dior b22', 1, 'Dior B22'],
  ['prix des airpods', 'airpods', 2, 'Apple AirPods'], ['nike tech', 'nike tech', 5, ''], ['t as des sacoches ?', 'sacoches', 2, 'Sacs'], ['tu as le lien de la veste stone island', 'veste stone island', 6, ''],
  ['vous avez le lien des air force ?', 'air force', 2, ''], ['montre moi les ensembles nike', 'ensembles nike', 4, 'Ensemble Nike Trail'], ['y a des uggs ?', 'uggs', 2, ''], ['monclair', 'moncler', 3, ''],
  ['vous avez la ps5 ?', 'ps5', 0, ''], ['je cherche des converse', 'converse', 0, ''], ['tu as des lunettes de soleil cartier', 'lunettes', 1, 'Chrome Hearts Glasses'],
];
// défauts trouvés par le testeur le 19/12/2026 : [question, ce que la réponse doit vérifier]
const FINE = [
  ['jordan 4', (r) => r.items && r.partial && r.total === 1 && /Jordan/.test(r.items[0].title), 'un chiffre seul ne ramène pas une « Boombox 4 »'],
  ['vous avez des sacs ?', (r) => r.items && r.items.every((a) => /sac/i.test(a.title)), '« bag » ne trouve pas « Bague »'],
  ['vous avez la ps5 ou la switch ?', (r) => r.missing === 'ps5 switch', '« switch » ne trouve ni « Stitch » ni « Swatch »'],
  ['dior b23', (r) => r.items && r.partial && r.query === 'dior', 'modèle inconnu d’une marque connue : approchant, on le dit, sans recopier le mot inconnu'],
  ['des airpods ?', (r) => r.items && r.total === 2 && !r.partial, 'un article nommé seul passe devant la réponse sur les colis séparés'],
  ['avez-vous des parfums ?', (r) => r.missing === 'parfums', 'demandé mais absent'],
  ["tu as des tn ? et c'est combien la livraison", (r) => r.items && r.total === 1 && r.then && r.then[0].id === 'prixlivr', 'un article et une question : les deux'],
  ['la doudoune moncler est toujours dispo ?', (r) => r.items && r.total === 2, '« toujours dispo » : on montre l’article'],
  ['il y a des nouveautés ?', (r) => r.items && r.latest && r.items[0].id === Math.max(...catalog.map((a) => a.id)), 'les derniers arrivés'],
  ['des tech fleece gris', (r) => r.items && r.query === 'tech fleece', 'une couleur ne bloque pas la recherche'],
  ["t'aurais pas des air force 1", (r) => r.items && r.total === 2, '« t’aurais pas »'],
  ['tu as les maison margiela replica ?', (r) => r.items && /Replica/.test(r.items[0].title), 'un article du site qui porte un mot écarté dans son nom'],
  ["c'est des replica ?", (r) => r.aside, 'le mot écarté seul : groupe'],
  ['le lien de la dior b22 marche pas', (r) => !r.items && r.e.id === 'search', 'lien cassé : pas la même fiche'],
  ['par carte', (r) => !r.items && r.e.id === 'payer', '« carte » n’est pas le porte-cartes'],
  ['taille nike', (r) => !r.items && r.e.id === 'taille', 'question sur un article, pas une recherche'],
  ['doudoune la moins chère', () => { const r = ask('doudoune la moins chère', { catalog: catalog.map((a) => ({ ...a, eur: 10 + (a.id % 97) })) }); return r.items && r.cheap && r.total === 10 && r.items.every((a, i, l) => !i || l[i - 1].eur <= a.eur) && r.items[0].eur === Math.min(...r.ids.map((id) => 10 + (id % 97))); }, 'du moins cher au plus cher'],
  ['ça arrive en point relais ?', (r) => r.aside, 'pas de réponse validée : groupe'],
  ['comment rejoindre le telegram', (r) => r.talk && r.act === 'group', 'le groupe'],
  ['montre', (r) => r.items && r.items.some((a) => /Rolex/.test(a.title)), '« montre » seul trouve les montres'],
  ['casque', (r) => r.items && r.items.every((a) => /AirPods Max/.test(a.title)), '« casque » n’est pas « casquette »'],
  ['porte carte', (r) => r.items && r.items.every((a) => /orte-cartes/.test(a.title)), '« porte carte » n’est pas la carte bancaire'],
  ['doudoune moins de 50 euros', () => { const r = ask('doudoune moins de 50 euros', { catalog: catalog.map((a) => ({ ...a, eur: 10 + (a.id % 97) })) }); return r.items && r.items.every((a) => a.eur <= 50) && r.query === 'doudoune'; }, 'plafond de prix respecté'],
  ['il reste des tn ?', (r) => r.items && r.total === 1, '« il reste des … »'],
  ['birkenstock', (r) => r.items && /Birkenstock/.test(r.items[0].title), '« birkenstock » ne contient pas « stock »'],
  ['des birkenstock', (r) => r.items && r.total === 1, 'idem'],
  ['chaussures on', (r) => r.items && /\bOn\b/.test(r.items[0].title), 'la marque On n’est pas le mot « on »'],
  ['tu as des on ?', (r) => r.items && r.total === 4 && r.items.every((a) => /\bOn\b|×On/.test(a.title)), 'idem avec la question'],
  ['on commande comment', (r) => !r.items && r.e.id === 'commander', '« on » reste un mot courant'],
  ['elles sont à combien les uggs', (r) => r.items && r.items.length && !r.partial && r.query === 'uggs', 'le libellé ne reprend pas « elles »'],
  ['des tn pas chers', (r) => r.items && r.items.length && !r.partial && r.query === 'tn', 'le libellé ne reprend pas « chers »'],
  ['on cloud en 42', (r) => r.items && r.items.length && !r.partial, 'une pointure ne donne pas « pas exactement »'],
  ["c'est pas cher", (r) => !r.items, 'une remarque, pas une demande des articles les moins chers'],
  ['des nouvelles tn ?', (r) => r.items && r.items.length, '« nouvelles » devant un article'],
  ['tu as des nouvelles de mon colis ?', (r) => !r.items && !r.missing, '« des nouvelles » de quelque chose'],
  ['jveux des tn', (r) => r.items && r.items.length, 'écrit comme sur téléphone'],
  ["g besoin d'une doudoune", (r) => r.items && r.items.length, 'idem'],
  ['sa coute combien les tn', (r) => r.items && r.items.length, 'idem'],
  ["c'est où les chaussures", (r) => r.items && r.items.length, 'où sont les articles'],
  ['on peut tout mettre ensemble ?', (r) => !r.items, '« ensemble » adverbe'],
  ['tout ensemble', (r) => !r.items, 'idem'],
  ['en haut', (r) => !r.items, 'pas la catégorie des hauts'],
  ['au max', (r) => !r.items, 'pas les Air Max'],
  ['avec la box ?', (r) => !r.items, 'pas un article'],
  ['ensemble', (r) => r.items && r.items.length, 'le mot seul reste une recherche'],
  ...['ensemble de sport', 'un ensemble de sport', 'je cherche un ensemble de sport', 'ensemble sport', 'haut de sport', 'haut sport', "je veux l'ensemble", "l'ensemble", 'prix ensemble', "c'est combien l'ensemble",
    "t'as quoi comme ensemble", "t'as quoi comme haut", 'vous avez le haut ?', 'je cherche le bas', 'haut et bas', 'la chaine', "t'as quoi comme chaine", 'je prends un ensemble', 'large']
    .map((q) => [q, (r) => r.items && r.items.length, 'un mot de tous les jours qui nomme bien un article ici']),
  ...['en bas', 'plus haut', 'tout en haut', 'pour le sport', 'pour le foot', 'en face', 'le logo', 'la box', 'sans box', 'max combien', 'les deux ensemble', 'je peux les avoir ensemble', 'plusieurs articles ensemble',
    'autre chose', 'autre couleur', 'lien de la chaîne', 'votre chaîne', 'ok boss', 'merci boss', "salut l'ami", 'site down', 'balance insuffisante']
    .map((q) => [q, (r) => !r.items, 'un emploi de tous les jours, pas un article']),
  ['tu as des rep de jordan 4 ?', (r) => r.aside && !r.items, 'sujet écarté : renvoi au groupe, pas de cartes'],
  ...['replica jordan 4', 'jordan 4 replica', 'réplica jordan 4', 'tu as des tn replica ?', "c'est combien les jordan 4 replica", 'vous vendez des fausses nike ?', 'tu as des fausses jordan 4 ?', 'des nike copiées', 'les tn sont taxées ?',
    'contre façon nike', 'vous avez des airpods 1.1 ?', 'jordan 4 1:1', 'tn sur hacco', 'des dupes de nike', 'nike pandabuy', 'jordan 4 1.1']
    .map((q) => [q, (r) => r.aside && !r.items, 'sujet écarté, autre forme : renvoi au groupe']),
  ...[['mon colis fait 1,1 kg ça coûte combien', 'prixlivr'], ['combien pour 1.1 kg', 'prixlivr'], ['livraison pour 1,1 kilo ?', 'prixlivr'], ['colis de 1.1 kg prix livraison', 'prixlivr'], ['commandé le 1/1 toujours rien', 'bloque'],
    ['1 + 1 coupon ça marche ?', 'coupons'], ['taille 1 1', 'taille']]
    .map(([q, id]) => [q, (r) => !r.aside && !r.items && ((r.e && r.e.id === id) || (r.pick && r.pick.some((e) => e.id === id))), `« 1,1 kg », « 1/1 » ne sont pas « 1.1 » : réponse ${id}`]),
  ['replica margiela', (r) => r.items && r.items.length === 1 && /Replica/.test(r.items[0].title), 'le mot est dans le nom de l’article, avec un autre mot de ce nom'],
  // Testeur téléphone, 20/12/2026 : une faute de frappe rapprochée d'un titre n'est pas recopiée, et « replika » compte comme « replica »
  ...['tn replika', 'jordan replika', 'tn replicca', 'tn replicaa', 'replika', 'tu as des tn replika ?'].map((q) => [q, (r) => r.aside && !r.items, 'variante de « replica » à côté d’un article : renvoi au groupe']),
  ['doudoun', (r) => r.items && r.query === 'doudoune', 'le bot écrit le mot du titre, pas la faute de frappe'],
  ['tn noir', (r) => r.items && r.query === 'tn', 'la couleur n’est pas annoncée si l’article montré ne la porte pas'],
  ['ps5', (r) => r.missing === 'ps5', 'un produit absent tapé seul'],
  ...['tn 1;1', 'tn 1 pour 1', 'tn 1..1', 'tn 1：1', 'tn 1?1', 'tu as des tn 1;1 ?', "c'est combien les tn 1 pour 1", 'rolex 1 pour 1 ?', 'doudoune moncler 1;1 svp', 'dior b22 1;1', 'airpods pro 1 pour 1', 'tn 2€/article', 'il faut payer 2€/article ?']
    .map((q) => [q, (r) => r.aside && !r.items, '« 1.1 » écrit avec un autre séparateur, « 2€/article » : renvoi au groupe']),
  ['tn 1 point 1', (r) => !r.items, 'pas de cartes'],
  ["c'est combien les nike vomero", (r) => r.items && r.partial && r.query === 'nike', 'prix d’un modèle absent d’une marque connue'],
  ['tn 2 euros', (r) => r.items && r.query === 'tn', 'un nombre que l’article montré ne porte pas n’est pas écrit'],
  ['jordan 4 100 euros', (r) => r.items && !/100/.test(r.query), 'idem'],
  ['airpods pro 3', (r) => r.items && r.query === 'airpods pro 3', 'un nombre du titre montré reste écrit'],
  ['yeezy 350', (r) => r.items && r.partial && r.query === 'yeezy', 'modèle absent : la marque seule'],
  // onzième contrôle : trois corrections « au passage » avaient cassé l'autre sens
  ...["c'est combien les tn environ", "combien coûte la doudoune moncler aujourd'hui", "les ugg c'est combien à peu près", "c'est combien les tn en cuir", "c'est combien les jordan 4 au total", 'combien coûte la ceinture hermès avec la boîte']
    .map((q) => [q, (r) => r.items && r.items.length, 'une question de prix avec un mot en plus montre toujours l’article']),
  ...[['mon 2e article est bloqué', 'bloque'], ['comment suivre mon 2e article', 'suivi'], ['je peux me faire rembourser le 2e article ?', 'rembours'], ['combien de temps pour le 3e article', 'delai']]
    .map(([q, id]) => [q, (r) => !r.aside && !r.items && ((r.e && r.e.id === id) || (r.pick && r.pick.some((e) => e.id === id))), `« 2e article » n’est pas « 2 € par article » : réponse ${id}`]),
  ...['25 euros, article abîmé je fais quoi', 'payé 12 euro article annulé remboursement ?', 'remboursement de 25 euros article non conforme'].map((q) => [q, (r) => !r.aside, '« N euros, article … » garde sa réponse']),
  ...['jordan 11', 'air jordan 11', 'tu as des jordan 11 ?', "c'est combien les jordan 11", 'tn 11', 'tn 11€', 'pull ralph lauren taille 11', 'airpods 11'].map((q) => [q, (r) => r.items && r.items.length && !/\b11\b/.test(r.query), '« 11 » n’est pas « 1.1 » : des cartes, sans « 11 » dans la phrase']),
  ['nike air force 1 1.1', (r) => r.aside && !r.items, '« 1.1 » après le nom entier d’un article : renvoi au groupe (Testeur ordi)'],
  ['air force 1', (r) => r.items && r.items.length, 'le nom seul reste une recherche'],
  ['Nike Phenome Élite 1.1', (r) => r.items && r.items.length === 1, 'un article dont le nom porte « 1.1 », tapé en entier'],
  ['t-shirt', (r) => r.items && r.items.every((a) => /t-?shirt/i.test(a.title)), '« t-shirt » avec un tiret'],
  ['nike vomero', (r) => r.items && r.partial && r.query === 'nike', 'le mot inconnu n’est pas recopié'],
  ...['là haut', '5 articles max ?', 'à la chaîne', 'prix bas ?', 'bas les prix', "c'est pour un ami"].map((q) => [q, (r) => !r.items, 'un emploi de tous les jours, pas un article']),
  ['Sneakers Replica Maison Margiela', (r) => r.items && r.items.length, 'le nom entier d’un article du site est montré'],
  ['tn en 42', (r) => r.items && r.items.length && r.then && r.then[0].id === 'taille', 'pointure : cartes puis réponse sur les tailles'],
  ['vous avez une appli apple ?', (r) => !r.items, 'question sur le service'],
  ['je veux un ensemble', (r) => r.items && r.items.length, 'idem après « un »'],
  ['air max', (r) => r.items && r.items.length, 'un vrai nom d’article'],
  ['tu as des promos ?', (r) => !r.items && !r.missing && ((r.e && r.e.id === 'coupons') || (r.pick && r.pick.some((e) => e.id === 'coupons'))), 'les promos, ce sont les coupons'],
  ['il y a des frais cachés ?', (r) => !r.items && !r.missing, '« cachés » ne trouve pas « cachemire »'],
  ['vous avez un mail ?', (r) => !r.items && !r.missing, '« mail » ne trouve pas « maillot »'],
  ['tu as des ps5 ?', (r) => r.missing === 'ps5', 'un vrai nom de produit absent est toujours annoncé'],
  ['tu as des labubu ?', (r) => r.missing === 'labubu', 'idem'],
  ['tn en stock ?', (r) => r.items && r.items.length, 'on parle de l’article, pas du stockage'],
  ['je veux acheter une ceinture', (r) => r.items && r.items.length, 'on parle de l’article'],
  ['comment acheter', (r) => !r.items && r.e && r.e.id === 'commander', 'la réponse sur la commande reste'],
  ['tn taille 42', (r) => r.items && r.items.length && r.then && r.then[0].id === 'taille', 'une taille après un article : les cartes, puis la réponse sur les tailles'],
  ['quelle taille pour les tn', (r) => !r.items && r.e && r.e.id === 'taille', 'la question de taille reste'],
  ["c'est trop long", (r) => !r.items && r.e && r.e.id === 'delai', 'une plainte sur le délai, pas l’article « manches longues »'],
  ['tu as des chaussures on ?', (r) => r.items && r.items.every((a) => /\bOn\b|×On/.test(a.title)), 'la marque On demandée avec un type d’article'],
  ['des baskets on', (r) => r.items && r.items.every((a) => /\bOn\b|×On/.test(a.title)), 'idem sans question'],
  ["t'as pas des on", (r) => r.items && r.items.every((a) => /\bOn\b|×On/.test(a.title)), 'idem'],
  ['vous avez des chaussures de la marque on ?', (r) => r.items && r.items.every((a) => /\bOn\b|×On/.test(a.title)), 'idem'],
  ['je cherche la marque on', (r) => r.items && r.total === 4, 'la marque demandée par son nom'],
  ['mon colis est bloqué, que fait-on ?', (r) => !r.items && r.e.id === 'bloque', 'inversion : la réponse habituelle, sans cartes'],
  ['mocassins', (r) => r.items && /Mocassins/.test(r.items[0].title), '« mocassins » ne contient pas « cassé »'],
  ['tu as des mocassins ?', (r) => r.items && r.total === 1, 'idem avec la question'],
  ['Sneakers Replica Maison Margiela', (r) => r.items && r.titled, 'le nom entier d’un article passe devant les sujets écartés'],
  ['replica', (r) => r.aside, 'le mot seul : groupe'],
  ["t'as quoi de nouveau", (r) => r.items && r.latest, 'les derniers arrivés'],
];

// ces questions parlent d'un article mais ne sont PAS une recherche : la réponse habituelle doit rester
const NOT_FIND = ['combien pèse une paire de chaussures', 'combien je vais payer pour 3 pulls', 'je peux mettre un parfum avec mes vêtements', 'je veux commander les nike du site', 'quelle taille je prends',
  'combien coute l envoi d une doudoune', 'je peux mettre des airpods avec mes vetements', 'il y a une appli du site ?', 'vous avez un code promo ?', 'y a un tuto ?', 'tu aimes le foot', 'ça taille petit ?',
  // la marque « On » n'est pas le mot « on » (contrôle du HOCS, 19/12/2026), ni « des » la marque Comme des Garçons
  "c'est quoi on", 'comment fait-on ?', 'que fait-on', 'bonjour comment fait-on', 'cmt fait on', 'mon colis est bloqué, que fait-on ?', 'article cassé, que fait-on ?', 'annuler une commande, peut-on ?',
  'les coupons, comment les a-t-on ?', 'payer par carte, peut-on ?', 'là on fait comment', 'de là on fait quoi', 'tu en as des', 'on paye comment', 'on peut payer par paypal', 'comment on fait', 'on',
  // un mot de tous les jours qui est aussi dans un titre (« manches longues », « shorts suit », « porte-cartes », « montres ») dans une phrase
  "c'est trop long", "pourquoi c'est si long", 'trop long', 'ça fait long', "c'est très long", 'pk c si long', "c'est super long", 'comment suit-on ?', 'comment suit on', 'on suit comment',
  'tu me montre comment faire', 'ça se porte comment', "c'est trop court", 'je fais du sport', "j'ai un autre souci", "c'est long et cher",
  // contrôle du HOCS du 20/12/2026 : un adjectif seul, « c » pour « c'est », un verbe après son sujet, « j'ai », « il faut »
  'long', 'long ?', 'c long', 'c court', 'c porte', 'c suit', 'c montre', 'c max', 'toujours long', 'encore long', 'fit ?', 'ok fit', 'je porte du 42', 'tu suit ton colis', 'la coupe est comment',
  "c'est en coton ?", "j'ai pas nike", 'il faut nike ?', 'je nike', 'mdr nike', 'vraiment nike', 'le colis nike', 'nike la livraison', 'chaussures on fait comment', 'pour les chaussures on fait comment'];
// contrôle du HOCS du 20/12/2026 : un mot de politesse, d'envie ou de prix autour d'un article reste une recherche (cartes attendues)
const ASKED = ['je veux des jordan 4', 'je voudrais une doudoune moncler', "j'aimerais des uggs", 'il me faut une doudoune', "j'ai besoin d'une doudoune", 'je veux voir les doudounes', 'bonjour jordan 4', 'tn svp',
  'des tn stp', 'salut les tn', 'slt jordan 4', 'doudoune moncler merci', 'wsh les tn', 'vous avez encore des uggs', 'y a encore des uggs ?', 'tu as nike tech ?', 'vous avez nike tech', 'tu peux me montrer les tn',
  'fais voir les tn', 'ok et des doudounes ?', 'sinon des tn ?', 'alors les tn', 'est-ce que tu as des tn', "s'il vous plaît une doudoune moncler", 'on a des chaussures ?', 'on a quoi comme chaussures',
  "c'est combien les airpods", 'combien coûtent les airpods', 'les airpods sont à combien', "c'est combien Yeezy 500", "yeezy 500 c'est combien", "c'est combien Baskets Balenciaga Track", 'le prix des uggs svp',
  'les uggs c combien svp', 'bonjour les uggs sont à combien', 'bonjour c combien les tn', "salut, c'est combien les tn ?", 'combien pour les tn stp', "c'est combien le maillot psg", 'cb la doudoune moncler',
  'manches longues', 'tu as des manches longues ?', 'montre', 'ensemble', 'tu vends on cloud', 'est-ce que tu as on cloud', 'bonjour On Cloudmonster 3', 'dior b23'];
// le nom d'un article entouré de ces mots doit toujours montrer cet article
const AROUND = [(x) => `bonjour ${x}`, (x) => `${x} svp`, (x) => `je veux ${x}`, (x) => `tu as ${x} ?`, (x) => `c'est combien ${x}`, (x) => `le prix ${x} svp`, (x) => `salut c combien ${x}`];
// chaque mot des titres glissé dans une phrase de tous les jours : jamais une recherche
const DAILY = [(w) => `c'est trop ${w}`, (w) => `pourquoi c'est si ${w}`, (w) => `ça fait ${w}`, (w) => `comment ${w}-t-on ?`, (w) => `tu me ${w} comment faire`, (w) => `ça se ${w} comment`, (w) => `mon colis est ${w}`,
  (w) => `j'ai un ${w} souci`, (w) => `on ${w} comment`, (w) => `j'ai pas ${w}`, (w) => `il faut ${w} ?`, (w) => `merci c'est ${w}`];


let ok = 0;
const fails = [];
for (const [q, want] of CASES) {
  const r = answer(q);
  let got;
  if (!r || r.none) got = 'none';
  else if (r.talk) got = /groupe de discussion<\/b> : on te/.test(r.talk) ? 'aside' : 'talk';
  else if (r.pick) got = '? ' + r.pick.map((e) => e.id).join(',');
  else if (r.es) got = r.es.map((e) => e.id).join('+');
  else got = r.e.id;
  const pass = want === '?' ? got.startsWith('?') : want.startsWith('? ') ? got.startsWith('?') && got.includes(want.slice(2)) : got === want;
  if (pass) ok++; else fails.push(`  « ${q} » → ${got} (attendu ${want})`);
}
console.log(`chat bot : ${ok}/${CASES.length} questions bien comprises`);
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }

let found = 0;
for (const [q, query, n, title] of FIND) {
  const r = answer(q);
  const good = n === 0 ? r && r.missing === query && r.e.id === 'search' && r.e.a.includes(query)
    : r && r.items && r.query === query && r.total === n && r.items.length === Math.min(n, 4) && r.items.some((a) => a.title.startsWith(title));
  if (good) found++; else fails.push(`  « ${q} » → ${r && r.items ? `${r.total} article(s) [${r.query}] ${r.items.map((a) => a.title).join(' | ')}` : r && r.missing ? `introuvable [${r.missing}]` : JSON.stringify(r && (r.e ? r.e.id : r)).slice(0, 80)} (attendu ${n} pour « ${query} »)`);
}
// contrôle du HOCS du 19/12/2026 : le nom d'un article du site, tapé tel quel, doit retrouver cet article, quelle que soit sa longueur
// et même si un de ses mots ressemble à une question (« Yeezy 500 », « Sabots Birkenstock », « Baskets Balenciaga Track »)
// (l'article doit être dans les 4 cartes montrées, pas seulement dans la liste complète)
let titles = 0;
for (const a of catalog) { const r = answer(a.title); if (r && r.items && (r.items.some((x) => x.id === a.id) || r.items.every((x) => x.title === a.title))) titles++; else fails.push(`  titre tapé seul « ${a.title} » → ${r && r.items ? 'd’autres articles' : JSON.stringify(r && (r.e ? r.e.id : r)).slice(0, 80)}`); }
console.log(`chat bot : ${titles}/${catalog.length} noms d'articles tapés seuls montrent cet article dans les cartes`);

// la barre de recherche du site se sert du même moteur quand les mots exacts ne donnent rien
const { match } = window.VXBOT;
for (const [q, n] of [['doudounes', 10], ['baskets', 26], ['sacs', 2], ['zzzz', 0], ['', 0]]) { const ids = match(q, catalog); if ((ids ? ids.length : 0) === n) found++; else fails.push(`  recherche du site « ${q} » → ${ids ? ids.length : 0} (attendu ${n})`); }
// contrôle du HOCS du 20/12/2026 (sixième) : ses listes, rejouées à chaque test (test/fixtures/phrases.json)
//  - noSearch : 151 questions « il y a / tu as / vous avez + un sujet » qui ne parlent pas d'un article (frais, garantie, contact…) :
//    ni cartes, ni « je n'ai pas trouvé … sur le site »
//  - around × names : 87 tournures autour de 48 noms d'articles du site (« tous les X », « tu as aussi des X ? », « X pas chères »…) : des cartes
//    (laissées de côté : « je veux commander X » et « X en promo », où la réponse du bot passe devant ; « on peut voir on cloud ? »)
//  - daily : ses 30 phrases de tous les jours, avec chaque mot des titres : jamais une recherche
//  - service2 (septième contrôle) : questions sur le service qui citent un article (« combien de temps pour des tn », « quelle taille
//    pour la veste stone island », « les tn arrivent quand ») avec la réponse que le bot donnait avant le 19/12 : la même réponse, pas des cartes
const PH = JSON.parse(readFileSync(new URL('./fixtures/phrases.json', import.meta.url), 'utf8'));
let ph1 = 0, ph2 = 0, ph3 = 0, ph3n = 0;
for (const q of PH.noSearch) { const r = answer(q); if (r && (r.items || r.missing)) fails.push(`  question « ${q} » prise pour une recherche d'article (${r.query || r.missing})`); else ph1++; }
for (const f of PH.around) for (const n of PH.names) { const q = f.replace('X', n); const r = answer(q); if (r && r.items && r.items.length) ph2++; else fails.push(`  « ${q} » doit montrer des articles`); }
for (const w of [...new Set(catalog.flatMap((a) => a.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((x) => x.length > 1)))]) for (const f of PH.daily) { const q = f.replace('W', w); ph3n++; const r = answer(q); if (r && (r.items || r.missing)) fails.push(`  phrase « ${q} » prise pour une recherche d'article`); else ph3++; }
// huitième contrôle : un sujet écarté (rep, fake, vinted, hacoo, 1.1, taxes, TVA…) qui cite un article → renvoi au groupe, jamais de cartes,
// et aucun de ces mots repris dans le texte du bot (règle du site)
let ph5 = 0;
for (const q of PH.aside2) { const r = answer(q); const txt = JSON.stringify(r && [r.talk, r.query, r.missing, r.e && r.e.a]); if (r && r.aside && !r.items && !/\b(rep|reps|fake|fakes|vinted|hacoo|1 1|contrefa)/i.test(txt)) ph5++; else fails.push(`  sujet écarté « ${q} » → ${r && r.items ? `cartes [${r.query}]` : txt.slice(0, 70)}`); }
console.log(`chat bot : ${ph5}/${PH.aside2.length} questions sur un sujet écarté qui citent un article renvoient au groupe`);
let ph4 = 0;
for (const [q, id] of PH.service2) { const r = answer(q); if (r && r.e && r.e.id === id && !(r.items && r.items.length)) ph4++; else fails.push(`  « ${q} » doit garder la réponse « ${id} » → ${r && r.items ? 'cartes' : JSON.stringify(r && (r.e ? r.e.id : r.pick ? r.pick.map((e) => e.id) : r)).slice(0, 60)}`); }
console.log(`chat bot : ${ph4}/${PH.service2.length} questions sur le service qui citent un article gardent leur réponse`);
console.log(`chat bot : ${ph1}/${PH.noSearch.length} questions sur le service ne sont pas prises pour une recherche ; ${ph2}/${PH.around.length * PH.names.length} demandes d'articles tournées autrement montrent des cartes ; ${ph3}/${ph3n} phrases de plus ne lancent rien`);
for (const q of ASKED) { const r = answer(q); if (r && r.items && r.items.length) found++; else fails.push(`  « ${q} » doit montrer des articles → ${JSON.stringify(r && (r.e ? r.e.id : r.pick ? r.pick.map((e) => e.id) : r)).slice(0, 80)}`); }
let around = 0, daily = 0, dailyN = 0;
for (const a of catalog) for (const f of AROUND) { const q = f(a.title); const r = answer(q); if (r && r.items && r.items.some((x) => x.id === a.id || x.title === a.title)) around++; else fails.push(`  « ${q} » ne montre pas cet article → ${JSON.stringify(r && (r.items ? r.items.map((x) => x.title) : r.e ? r.e.id : r)).slice(0, 80)}`); }
const vocab = [...new Set(catalog.flatMap((a) => a.title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().split(/[^a-z0-9]+/).filter((w) => w.length > 2)))];
for (const w of vocab) for (const f of DAILY) { const q = f(w); dailyN++; const r = answer(q); if (r && (r.items || r.missing)) fails.push(`  phrase « ${q} » prise pour une recherche d'article`); else daily++; }
console.log(`chat bot : ${around}/${catalog.length * AROUND.length} noms d'articles entourés de « bonjour », « svp », « je veux », « c'est combien »… montrent cet article`);
console.log(`chat bot : ${daily}/${dailyN} phrases de tous les jours faites avec les mots des titres ne lancent aucune recherche`);
for (const q of NOT_FIND) { const r = answer(q); if (r && (r.items || r.missing)) fails.push(`  « ${q} » ne doit pas lancer une recherche d'article (${r.query || r.missing})`); else found++; }
for (const [q, check, why] of FINE) { const r = answer(q); let good = false; try { good = !!check(r); } catch { good = false; } if (good) found++; else fails.push(`  « ${q} » : ${why} → ${JSON.stringify(r && (r.items ? { total: r.total, query: r.query, partial: r.partial, titres: r.items.map((a) => a.title) } : r.missing ? { missing: r.missing } : r.e ? r.e.id : r)).slice(0, 220)}`); }
console.log(`chat bot : ${found}/${FIND.length + NOT_FIND.length + FINE.length + ASKED.length + 5} recherches d'articles correctes`);
// un article dont le nom porte « 11 » (aucun sur le site aujourd'hui) doit rester trouvable, tapé en entier ou non
let eleven = 0;
for (const title of ['Air Jordan 11 Retro', 'Coque iPhone 11', 'Apple Watch Series 11']) {
  const plus = [...catalog, { id: 99011, title, brand: title.split(' ')[0], category: 'Autres' }];
  for (const q of [title, `tu as ${title} ?`, `c'est combien ${title}`]) { const r = ask(q, { catalog: plus }); if (r && r.items && r.items.some((a) => a.id === 99011)) eleven++; else fails.push(`  « ${q} » doit montrer l'article « ${title} »`); }
}
console.log(`chat bot : ${eleven}/9 demandes d'un article dont le nom porte « 11 » le montrent`);
console.log(`chat bot : ${checked} réponses contrôlées, ${leaks.length} où le bot reprend un mot absent des titres du site`);
fails.push(...leaks.slice(0, 40));
if (fails.length) { console.log(fails.join('\n')); process.exit(1); }
