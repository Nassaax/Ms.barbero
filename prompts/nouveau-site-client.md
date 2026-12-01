# Nouveau site client — avec le skill motionsites-web-builder

Utilise le skill **motionsites-web-builder** et suis tout son workflow (brief → exemples → **choix de direction avec moi** → médias → spec → build → captures et corrections → livraison).

## Brief client
- Nom du commerce : [nom]
- Métier : [ex. barber shop, restaurant, institut de beauté…]
- Ville / adresse complète : [adresse ou « à compléter »]
- Cible et positionnement : [ex. jeune, ambitieux, haut de gamme, familial…]
- Ambiance souhaitée : [ex. noir & blanc urbain, noir et or vintage, minimal clair…]
- Logo : [fichier joint / capture du profil Instagram / à créer]
- Photos : [jointes / captures Instagram jointes / pas encore]
- Services et prix : [liste, ou « ne pas afficher les prix »]
- Horaires : [ou « à compléter »]
- Réservation / contact : [lien Planity/Booksy/EasyWeek…, WhatsApp, téléphone, sans rendez-vous]
- Réseaux : [Instagram, TikTok, Facebook]
- Avis clients réels : [texte + auteur + source, ou rien]
- Mentions légales : [nom officiel, n° BCE, TVA oui/non, ou « à compléter »]
- Nom de domaine : [acheté chez … / pas encore]
- Objectif n°1 du site : [réservations / appels / montrer le style]
- En plus : [ex. galerie, page tarifs, bouton « Réserver » toujours visible…]
- Direction préférée (facultatif) : [si je sais déjà laquelle je veux, sinon propose-m'en]
- Guide interactif : [oui / non / idée précise, ex. « compose ta pose d'ongles »] (oui par défaut)

## Choix de direction (avant de construire)
Ne choisis pas seul : propose-moi **3 directions visuelles**, puis **attends ma réponse** avant d'écrire le site.
1. Ouvre `examples/INDEX.md` du skill et retiens les 3 exemples les plus proches du brief (métier, ambiance, cible).
   Lis-les en entier. Les 3 directions doivent être **vraiment différentes** (ex. une vidéo plein écran,
   une typographie géante éditoriale, un scroll cinématique), pas trois variantes du même hero.
2. Pour chaque direction, donne :
   - le nom de l'exemple MotionSites dont elle s'inspire ;
   - l'**idée signature** adaptée à ce client (l'effet dont on se souviendra, tiré de son identité) ;
   - l'ambiance en 3 mots, la palette (hex) et les 2 polices ;
   - 2 ou 3 effets clés et la structure des sections ;
   - le titre principal tel qu'il apparaîtrait ;
   - l'idée de **guide interactif** (voir plus bas) en une ligne : la peur qu'il lève, le schéma et les étapes.
3. Construis pour chacune un **mini-hero** (premier écran seulement, avec les vraies photos et le logo du client),
   fais une capture desktop et une mobile, et envoie-moi les 3 côte à côte.
4. Termine par ta recommandation en une ligne et pourquoi. Je réponds avec un numéro, ou un mélange
   (ex. « la 2 avec la typo de la 1 »), puis tu construis le site complet dans cette direction.

## Règles de contenu
1. **Ne jamais inventer** d'adresse, de prix, d'horaires, d'avis, de chiffres ou de diplômes. Tout ce qui est inconnu va dans `assets/config.js`. Un champ vide ne s'affiche pas : jamais de « Lorem », de « [à compléter] » ni de faux avis à l'écran.
2. Si un lien ou une page est inaccessible (réseau bloqué), dis-le et continue avec la config, sans deviner.
3. Les textes sont en français, au ton de la marque (tutoiement si la cible est jeune), courts et précis. Le titre a un vrai point de vue, et les boutons commencent par un verbe (« Réserver mon créneau »).
4. Nettoie les liens de réservation (retire `fbclid`, les paramètres Instagram, etc.).
5. Liste dans le README tout ce que tu as supposé et qu'il faut faire valider par le client.

## Médias
- Utilise les **vraies photos du client**. Si je n'envoie que des captures Instagram, recadre proprement les images (sans l'interface Instagram), avec les mêmes noms de fichiers pour pouvoir les remplacer par les originaux HD.
- **Vectorise le logo** en SVG (potrace), séparé en parties animables (symbole / texte), et réutilise-le pour le favicon, l'icône Apple, la navigation et le pied de page.
- Génère une image `og.jpg` en 1200×630 pour les partages.

## Motion design
- Dans la direction que j'ai choisie, applique **une idée signature tirée de l'identité du client** (une forme du logo, un objet du lieu, un motif), et applique-la partout : intro, transitions, révélations d'images.
- Base : loader court (version raccourcie aux visites suivantes), entrée du hero chorégraphiée, révélations au scroll, au moins une section épinglée ou horizontale, bandeau défilant qui réagit au scroll, un bouton magnétique, du grain, un scroll fluide (Lenis).
- Doit rester **sobre** : une seule technique lourde par page, rien qui clignote en boucle.
- Obligatoire : `prefers-reduced-motion` respecté, contenu visible même si le JS plante (loader avec filet de sécurité), vraie version mobile (carrousel au doigt au lieu de l'épinglage).

## Guide interactif de confiance (sauf si le brief dit « non »)
Une section où le visiteur **compose sa demande** en quelques choix, voit un schéma réagir en direct
et repart avec une demande claire, prête à montrer ou à envoyer au professionnel
(modèle : le guide de coupe « Dis-le comme un pro » de MS Barbero).
- **Concept :** identifie la peur n°1 du client de ce métier (« il ne va pas comprendre ce que je veux »,
  « on va m'arnaquer », « je ne sais pas décrire mon projet ») et conçois le guide pour la lever.
  Idées : manucure → main (forme, longueur, finition, motif) ; garage → voiture de profil (zone, bruit, depuis quand) ;
  tatoueur → silhouette (emplacement, taille, style) ; kiné → corps (zone, type de douleur, sans diagnostic) ;
  restaurant / traiteur → table (personnes, occasion, régime, allergies déclarées).
- **Structure :** en-tête (label + titre avec un point de vue + bénéfice « zéro malentendu, zéro surprise »).
  À gauche (sticky sur desktop), une **fiche technique en SVG inline** au style de la marque
  (grille fine, règle graduée, annotations en capitales, coins « Fiche … / Nom — … ») dont chaque choix modifie
  visiblement le dessin, sans qu'aucune étiquette ne chevauche le dessin. À droite, 3 à 5 étapes numérotées
  (`fieldset` + `legend`, vrais boutons radio ou cases à cocher en pastilles ≥ 44 px), chacune avec une explication
  courte qui change selon l'option. Les spécialités confirmées par le client vont dans une étape « Options en plus »
  à choix multiples.
- **Ticket « Ta demande » :** carte sombre façon ticket (pointillés + encoches) avec la phrase générée.
  Bouton principal « Réserver avec ma demande » : copie la demande puis ouvre la réservation, avec un message
  indiquant où la coller (ex. champ « Commentaire »). Si le lien de réservation accepte un pré-remplissage ou
  si un numéro WhatsApp existe dans la config, pré-remplis directement. Bouton secondaire « Copier seulement ».
- **Règles :** le guide aide à **décrire une demande**, jamais à donner un prix, un devis ou un diagnostic.
  Options et textes regroupés dans un seul objet JS (`OPTS`), facile à modifier. La phrase doit se lire
  naturellement pour toutes les combinaisons (teste-les). Tout ce qui n'est pas validé par le client va dans
  le README « à valider ».
- **Motion :** valeurs animées dans un objet d'état, interpolées avec GSAP (`expo.out`, ~0,9 s), écrites dans les
  attributs SVG par une fonction `render()`, et état final direct sans GSAP ou en `prefers-reduced-motion`.
  À l'entrée, le contour se dessine au trait, puis les étapes montent en cascade.
- **Détails :** choix mémorisé en `localStorage` (try/catch), `<title>`/`<desc>` du SVG mis à jour,
  `aria-live` sur les explications et la confirmation, lien « Ta [demande] » dans la navigation,
  bouton flottant « Réserver » masqué quand le ticket est à l'écran. Mobile : schéma au-dessus, choix en dessous,
  boutons du ticket en pleine largeur.
- **Test :** capture de l'état par défaut et d'une combinaison extrême (desktop + mobile), clic sur chaque groupe,
  vérification du presse-papiers et de l'ouverture du lien de réservation.

## Technique
- Site statique sans build : `index.html` + `assets/css` + `assets/js` + `assets/config.js` + `assets/img`.
- **Bibliothèques hébergées dans le projet** (GSAP, ScrollTrigger, Lenis dans `assets/vendor/`, récupérées via npm), pas de CDN. Seules les Google Fonts sont chargées de l'extérieur.
- SEO local : titre et description, Open Graph, favicon, `lang="fr-BE"`, données structurées schema.org adaptées au métier (HairSalon, Restaurant, BeautySalon…) générées depuis la config, avec ReserveAction vers le lien de réservation.
- Mentions légales belges : modale alimentée par la config, affichée seulement si le nom officiel et le n° BCE sont remplis.
- Bouton de réservation toujours accessible (flottant sur desktop, barre en bas sur mobile).
- Ajoute un `.vercelignore` qui exclut les fichiers internes (`README.md`, `prompts/`…) : ils restent dans le dépôt mais ne sont pas publiés sur le site du client.

## Vérification
- Captures Playwright en desktop 1440×900 et mobile 390×844, section par section, avec rapport : erreurs console, requêtes en échec, images cassées, débordement horizontal, polices chargées.
- Teste aussi le menu mobile et le mode animations réduites.
- Note la page avec la grille du skill. Corrige les 3 points les plus faibles et refais les captures, jusqu'à une moyenne d'au moins 8 sans note sous 7.

## Livraison
1. Commit et push sur la branche de travail, puis sur `main` (branche de production).
2. README en français : comment ouvrir le site, checklist de `config.js`, points à valider avec le client, résumé du motion design.
3. Déploie sur Vercel (projet connecté au dépôt GitHub, branche de production `main`). Donne-moi l'URL et vérifie le réglage « Deployment Protection » pour que le lien soit public.
4. Envoie-moi les captures finales desktop et mobile, plus un résumé en 3 lignes de l'idée signature.
