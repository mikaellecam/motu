// Builds docs/report/rapport.docx, the school report, in French.
// Needs node, the packages in package.json (npm install) and ImageMagick (`magick`).
//   cd docs/report/rapport && npm install && npm run diagrams && npm run build
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { readFileSync } from 'node:fs';
import {
  AlignmentType, BorderStyle, Document, Footer, Header, ImageRun, LevelFormat, Packer, PageNumber,
  Paragraph, Tab, TableOfContents, TabStopType, TextRun,
} from 'docx';
import {
  C, FONT, H1, P, TEXT_DXA, bullets, fr, note, screens, spacer, table, wideFigure,
} from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const shots = join(here, '../../screenshots');
const diag = (f) => join(here, 'diagrams', f);
const shot = (f) => join(shots, f);

// Cover ---------------------------------------------------------------------

// The school's logo (insa-hautsdefrance.fr), 1875 × 411.
const logo = readFileSync(join(here, 'insa-hdf.png'));
const logoRun = (heightPx) => new ImageRun({
  type: 'png', data: logo, transformation: { width: Math.round(heightPx * 1875 / 411), height: heightPx },
});
const AUTHOR = 'Mikael LE CAM';

const cover = [
  new Paragraph({ children: [logoRun(62)], alignment: AlignmentType.CENTER, spacing: { after: 900 } }),
  new Paragraph({ children: [new TextRun({ text: 'Motu', font: FONT, size: 96, bold: true, color: C.ink })], alignment: AlignmentType.CENTER }),
  new Paragraph({
    children: [new TextRun({ text: fr('Apprendre à investir sur des données réelles, sans argent réel'), size: 30, color: C.primary })],
    alignment: AlignmentType.CENTER, spacing: { after: 480 },
  }),
  ...wideFigure(shot('m13-2-district-12.png'), '', { maxCm: 9, numbered: false, trim: true }),
  new Paragraph({ children: [new TextRun({ text: fr("Actions & ETF, l'île des leçons sur la bourse, une fois ses douze leçons faites"), size: 16, color: C.muted, italics: true })], alignment: AlignmentType.CENTER }),
  new Paragraph({ children: [], spacing: { before: 600 } }),
  new Paragraph({ children: [new TextRun({ text: 'Rapport de projet', size: 32, bold: true, color: C.ink })], alignment: AlignmentType.CENTER }),
  new Paragraph({ children: [new TextRun({ text: fr('Module de développement mobile · INSA Hauts-de-France'), size: 24, color: C.muted })], alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
  new Paragraph({ children: [new TextRun({ text: 'Novembre 2026', size: 24, color: C.muted })], alignment: AlignmentType.CENTER, spacing: { after: 120 } }),
  new Paragraph({ children: [new TextRun({ text: AUTHOR, size: 26, bold: true, color: C.ink })], alignment: AlignmentType.CENTER }),
];

const contents = [
  new Paragraph({ children: [new TextRun({ text: 'Sommaire', size: 32, bold: true, color: C.ink })], spacing: { after: 160 } }),
  new TableOfContents('Sommaire', { hyperlink: true, headingStyleRange: '1-1' }),
  P("Le sommaire se remplit à l'ouverture dans Word (accepter la mise à jour des champs), ou par clic droit, « Mettre à jour les champs ».", { run: { size: 16, color: C.muted, italics: true } }),
];

// 1. Le projet ----------------------------------------------------------------

const projet = [
  H1('1. Le projet'),
  P("Motu s'adresse aux débutants de 18 à 30 ans dont l'épargne dort sur un Livret A et qui n'ont jamais investi. Il leur apprend à investir **sur des données de marché réelles, sans argent réel**. Rien de ce qu'il affiche n'est un conseil ou une prévision : il décrit ce qui s'est passé, jamais ce qui va se passer."),
  P("L'application a deux moitiés. **Les îles** sont les leçons : de courts exercices construits sur des épisodes réels (2008, mars 2020, 2022), une île par thème. **Le bac à sable** est un portefeuille fictif aux prix du jour, plus des **voyages dans le temps** : des portefeuilles qui partent d'une date passée et avancent dans l'histoire réelle. Une leçon peut ouvrir un voyage, et le portefeuille peut valider une leçon."),
];

// 2. Fonctionnalités --------------------------------------------------------------

const fonctionnalites = [
  H1('2. Les fonctionnalités'),
  table(['Fonctionnalité', 'Prévue', 'Réalisée'], [
    ['Questionnaire d’accueil qui choisit le point de départ', 'Oui', 'Oui'],
    ['Île **Actions & ETF** : 12 leçons', 'Oui', 'Oui'],
    ['Île **Les bases** : 9 leçons (épargne de précaution, inflation, crédit, arnaques)', 'Non', 'Oui, ajoutée en cours de route'],
    ['Îles dessinées, une leçon = un bâtiment ; carte pour naviguer', 'Oui', 'Oui'],
    ['Portefeuille fictif de 50 000 €, ordres d’achat et de vente, frais', 'Oui', 'Oui'],
    ['Voyages dans le temps, avec arrêts sur les moments clés et bilan', 'Oui', 'Oui'],
    ['Simulateur d’investissement programmé (DCA), Livret A simulé', 'Oui', 'Oui'],
    ['Catalogue de 29 actifs, page d’un actif, glossaire', 'Oui', 'Oui'],
    ['Hors ligne, français et anglais, accessibilité', 'Oui', 'Oui'],
    ['Îles Trading, Immobilier, Crypto', 'Visibles', 'Non (après la V1)'],
  ], [5.4, 1.2, 2]),
  spacer(80),
  table(['Exigence du sujet', 'Dans Motu'], [
    ['3 écrans et une navigation', 'Quatre onglets et leurs parcours (actif, ordre, voyage, leçon)'],
    ['Formulaire avec validation', 'Ordre, création d’un voyage, questionnaire, simulateur'],
    ['Liste dynamique', 'Catalogue, positions, glossaire, portefeuilles'],
    ['API REST, JSON vers objets Dart', 'Notre backend et Frankfurter (section 8)'],
    ['Persistance, cache, hors ligne', 'SQLite avec drift (sections 6 et 7)'],
    ['États chargement / données / erreur', 'Sur chaque écran (section 5)'],
    ['Graphique, 2 calculs métier', 'Cours, valeur, répartition ; calculs en section 9'],
    ['3 animations, dont 2 codées', 'Trois codées à la main (section 10)'],
    ['Tests unitaires', '1 353 tests dans l’application, 131 dans le backend (section 12)'],
  ], [2.4, 5.2]),
];

// 3. Écrans ---------------------------------------------------------------------

const ecrans = [
  H1('3. Les écrans'),
  screens(shots, [
    ['m6-7-onboarding-question', 'Le questionnaire'],
    ['m13-9-lesson-card', 'L’archipel et une leçon'],
    ['m6-3-predict-reveal', 'Prédire, puis révéler'],
    ['m7-4-reveal-drawing', 'Les courbes se dessinent (animation 3)'],
    ['m4-2-wallet', 'Le portefeuille et son île'],
    ['m4-6-wallet-pending', 'Un ordre en attente (animation 2)'],
    ['m4-3-explorer', 'Le catalogue'],
    ['m4-4-asset', 'La page d’un actif'],
    ['m4-5-order-sheet', 'Un ordre d’achat'],
    ['m5-3-trip-wallet', 'Un voyage en 2008'],
    ['m8-2-dca-result', 'Le simulateur de DCA'],
    ['m9-5-wallet-offline', 'Hors ligne'],
  ], 4),
];

// 4. Architecture ------------------------------------------------------------------

const architecture = [
  H1("4. L'architecture"),
  P("Deux programmes. **L'application Flutter** fait tout ce que voit l'utilisateur et marche hors ligne. **Un petit backend Go** se place entre elle et le fournisseur de cours de bourse : la clé du fournisseur ne peut pas être livrée dans une application, et le backend télécharge l'historique une fois pour tous les utilisateurs. Il ne garde aucune donnée personnelle."),
  ...wideFigure(diag('systeme.png'), 'Les deux programmes et les deux sources de données', { diagram: true }),
  P("L'application est en quatre couches. La **présentation** affiche, sans logique métier. L'**application** tient l'état des écrans. Le **domaine** fait les calculs, sans dépendre de Flutter, du réseau ni de l'heure. Les **données** sont seules à toucher au réseau et au disque. Un test fait échouer l'intégration continue si une couche en appelle une qu'elle ne devrait pas."),
  ...wideFigure(diag('couches.png'), "Les quatre couches de l'application et leurs classes principales", { diagram: true, maxCm: 9 }),
  P("**Le temps est un paramètre.** Le domaine ne lit jamais l'heure : on lui passe une horloge, celle d'aujourd'hui pour le portefeuille, une date passée pour un voyage. Toute donnée de marché est coupée à cette date. Le même code sert donc les deux cas, et un voyage ne peut jamais voir l'avenir."),
  table(['Question du sujet', 'Réponse'], [
    ['Où est l’état ?', 'Dans la base locale ; l’état des écrans en est déduit'],
    ['Qui choisit entre API et cache ?', 'Les dépôts de la couche données, et eux seuls'],
    ['Où sont les calculs ?', 'Dans le domaine, en fonctions pures'],
    ['Qui persiste ?', 'La couche données, derrière les dépôts'],
    ['Erreurs et chargement ?', 'Typés, et portés jusqu’à l’écran (section 5)'],
    ['Et une reconstruction ?', 'Rien n’est rechargé : seul ce qui a changé est recalculé'],
  ], [2.4, 5.4]),
];

// 5. État ----------------------------------------------------------------------

const etat = [
  H1("5. La gestion de l'état"),
  P("**Choix : Riverpod.** Il fallait trois choses : un état de chargement, de données ou d'erreur sur chaque écran, un état séparé pour chaque portefeuille (chaque voyage a sa propre date), et pouvoir tester la logique sans construire d'écran. Riverpod les fournit toutes les trois ; `setState`, Provider ou Bloc auraient demandé de les réécrire à la main."),
  P("Chaque écran affiche donc l'un de trois états : un squelette pendant le chargement, les données, ou une erreur dite en mots avec un bouton « Réessayer ». Pendant un rafraîchissement, les données précédentes restent affichées. Des cours anciens ne sont pas une erreur : un bandeau le signale à part."),
];

// 6. Persistance -----------------------------------------------------------------

const persistance = [
  H1('6. La persistance et le modèle de données'),
  P("**Choix : SQLite, avec drift.** Les données sont relationnelles et se lisent par périodes (les cours d'un actif entre deux dates). Un stockage clé-valeur ne permet pas ces requêtes ; drift ajoute à SQLite des requêtes vérifiées à la compilation et des migrations testées."),
  P("Les tables de **cache** gardent ce qui vient du réseau et peuvent être vidées. Les tables **utilisateur** gardent ce que l'utilisateur a créé et ne dépendent jamais du cache. Les positions ne sont pas stockées : elles se déduisent des exécutions d'ordres."),
  ...wideFigure(diag('modele-portefeuille.png'), 'Les tables utilisateur autour d’un portefeuille', { diagram: true }),
  P("**L'argent n'est jamais un nombre à virgule flottante** : les montants sont des entiers en centimes, pour qu'aucune erreur d'arrondi ne s'accumule sur des milliers d'opérations."),
];

// 7. Cache -------------------------------------------------------------------------

const cache = [
  H1('7. Le cache : persistance, invalidation, rafraîchissement'),
  P("Deux niveaux. **Le backend** télécharge l'historique de chaque actif une fois, puis ajoute chaque nouvelle séance. **L'application** garde ce qu'elle a déjà reçu : elle répond tout de suite depuis sa base, et ne redemande que ce qui manque."),
  table(['Donnée', 'Redemandée'], [
    ['Historique des cours', 'Seulement les nouveaux jours ; en entier après une division d’actions'],
    ['Dernier prix', 'Toutes les 15 min quand la bourse est ouverte, jamais quand elle est fermée'],
    ['Taux de change', 'Seulement les nouveaux jours'],
    ['Catalogue, calendrier de la bourse', 'Une fois par jour'],
    ['Leçons', 'Livrées avec l’application ; une version plus récente est téléchargée'],
  ], [2.6, 5.2]),
  spacer(80),
  P("**Hors ligne**, une requête qui échoue retombe sur le cache, et un bandeau indique la date des derniers cours. Tout se consulte sans connexion. Les réglages permettent d'actualiser tout de suite ou de vider le cache, sans jamais toucher aux portefeuilles."),
];

// 8. APIs et données ------------------------------------------------------------------

const donnees = [
  H1('8. Les API et les données'),
  P("**Twelve Data** fournit les cours. Son plan gratuit ne couvre que les bourses américaines, donc le catalogue passe par des ETF et des actions européennes cotés à New York : 29 actifs, depuis l'an 2000. **Frankfurter** donne les taux de change de la BCE, sans clé. L'INSEE fournit l'inflation pour les leçons."),
  P("Notre API REST renvoie du JSON, que l'application convertit en objets Dart. Les prix y sont des chaînes de caractères plutôt que des nombres, pour ne perdre aucune décimale. Les leçons, elles, utilisent des données figées : leurs chiffres sont réels et ne changent jamais."),
];

// 9. Calculs ---------------------------------------------------------------------

const calculs = [
  H1('9. Les traitements et les calculs'),
  P("Tous les calculs sont dans le domaine et testés unitairement. Les principaux :"),
  ...bullets([
    "**La valeur d'un portefeuille** et ses plus-values, au prix et au taux de change du jour simulé.",
    "**Le rendement**, sans compter l'argent versé en cours de route comme un gain.",
    "**La volatilité** et **la pire baisse**, qui mesurent le risque passé d'un actif.",
    "**La décomposition d'un mouvement** : la part du marché, de la devise, et de l'entreprise.",
    "**L'investissement programmé (DCA)**, comparé à un placement unique et au Livret A.",
    "**Les intérêts du Livret A**, avec ses vrais taux et plafonds historiques.",
  ]),
  P("Un **moteur de voyage** fait avancer un portefeuille jour après jour : il exécute les ordres sur les vrais cours, verse les intérêts, et s'arrête sur les moments clés (un krach, par exemple) pour demander à l'utilisateur ce qu'il fait."),
];

// 10. Animations -------------------------------------------------------------------

const animations = [
  H1('10. Les animations'),
  table(['Animation codée à la main', 'Comment'], [
    ['**1.** Les bâtiments d’un portefeuille grandissent avec ses positions', 'Dessin sur un `CustomPainter`, animé par un `AnimationController`'],
    ['**2.** Un ordre en attente est un bâtiment en chantier, terminé à l’exécution', 'Un contrôleur découpé en trois étapes successives'],
    ['**3.** Les courbes d’une leçon se dessinent', 'Le tracé avance le long de la courbe, les valeurs comptent en même temps'],
  ], [4, 3.8]),
  spacer(80),
  P("S'y ajoutent les animations des îles et celles des graphiques. Toutes s'arrêtent si le téléphone demande moins d'animations."),
];

// 11. Score et recommandations -------------------------------------------------------

const score = [
  H1('11. Le score et les recommandations'),
  P("Motu ne recommande **aucun actif**. Sur la page d'un actif, **« Stabilité passée »** note sur 100 combien son prix a peu bougé, en quatre parts affichées avec leur explication. Ce n'est pas un classement : la note n'est jamais utilisée pour trier."),
  P("Le **questionnaire** d'accueil choisit la première leçon et dit pourquoi. Un **compagnon** commente ce qui arrive au portefeuille (une première perte, une position trop lourde) et renvoie vers la leçon qui l'explique."),
];

// 12. Tests -----------------------------------------------------------------------

const tests = [
  H1('12. Les tests'),
  table(['Zone', 'Tests'], [
    ['Domaine (calculs)', '465'],
    ['Application et données', '471'],
    ['Écrans, accessibilité et utilitaires', '417'],
    ['**Total de l’application**', '**1 353**'],
    ['Backend Go', '131'],
  ], [6.6, 1]),
  spacer(80),
  P("Les calculs ont été écrits en commençant par leurs tests, cas limites compris : historique vide, montant nul, prix manquant, jours fériés. Les captures d'écran sont elles aussi des tests. Tout tourne à chaque modification."),
];

// 13. Difficultés --------------------------------------------------------------------

const limites = [
  H1('13. Difficultés, limites, améliorations'),
  ...bullets([
    "**Les données** : aucun fournisseur gratuit ne donnait les cours européens ; le risque de change est devenu une leçon.",
    "**Le même code pour aujourd'hui et pour 2008**, sans qu'un voyage voie l'avenir.",
    "**Le hors ligne réel** : un essai en mode avion sur un téléphone a trouvé trois bugs que les tests ne voyaient pas.",
  ]),
  P("**Limites** : deux îles sur cinq, un catalogue en dollars, pas de compte ni de synchronisation. **Améliorations** : les îles suivantes, des cours européens en euros, une simulation de budget sur une vie."),
];

// 14. Agents ------------------------------------------------------------------------------

const agents = [
  H1("14. Le développement avec des agents d'IA"),
  note("**Déclaration.** Claude Code, l'agent de programmation d'Anthropic, a écrit le code de l'application et du backend, les tests, la documentation, et ce rapport. L'auteur a tenu le rôle de propriétaire du produit : il a décidé de ce que fait l'application, validé ce qu'elle montre, et relu ce qui a été fusionné."),
  P("**L'auteur** décide du produit, choisit le design sur des maquettes, valide les leçons et essaie l'application sur son téléphone. **Les agents** implémentent une tâche à la fois, en suivant des règles écrites dans le dépôt : l'architecture, aucune décision produit sans l'auteur, ne jamais affaiblir un test. Là où le cahier des charges se taisait, ils ont posé la question plutôt que choisi."),
  P("Leur code est vérifié par autre chose qu'eux-mêmes : les tests, dont ceux qui font respecter les couches, doivent passer avant toute fusion. Le design, lui, s'est jugé à l'œil de l'auteur."),
];

// Document -------------------------------------------------------------------------------

const heading = (size, color, before, after) => ({
  run: { font: FONT, size, bold: true, color },
  paragraph: { spacing: { before, after }, keepNext: true, keepLines: true },
});

const doc = new Document({
  creator: AUTHOR,
  title: 'Motu, rapport de projet',
  description: 'Rapport du projet de développement mobile',
  features: { updateFields: true },
  styles: {
    default: {
      document: { run: { font: FONT, size: 21, color: C.ink } },
      heading1: heading(30, C.ink, 320, 120),
      heading2: heading(24, C.primary, 200, 80),
      heading3: heading(22, C.ink, 200, 80),
    },
  },
  numbering: {
    config: [{
      reference: 'bullets',
      levels: [{ level: 0, format: LevelFormat.BULLET, text: '•', alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 400, hanging: 260 } } } }],
    }],
  },
  sections: [
    { properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } }, children: [...cover] },
    {
      properties: { page: { margin: { top: 1560, bottom: 1300, left: 1134, right: 1134, header: 600, footer: 600 } } },
      headers: {
        default: new Header({
          children: [new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: TEXT_DXA }],
            border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } },
            children: [
              logoRun(30),
              new TextRun({ children: [new Tab(), fr('Motu · Rapport de projet')], size: 16, color: C.muted }),
            ],
          })],
        }),
      },
      footers: {
        default: new Footer({
          children: [new Paragraph({
            tabStops: [{ type: TabStopType.RIGHT, position: TEXT_DXA }],
            border: { top: { style: BorderStyle.SINGLE, size: 4, color: C.line, space: 6 } },
            children: [
              new TextRun({ text: fr(`${AUTHOR} · INSA Hauts-de-France`), size: 16, color: C.muted }),
              new TextRun({ children: [new Tab(), 'Page ', PageNumber.CURRENT, ' sur ', PageNumber.TOTAL_PAGES], size: 16, color: C.muted }),
            ],
          })],
        }),
      },
      children: [
        ...contents, ...projet, ...fonctionnalites, ...ecrans, ...architecture, ...etat,
        ...persistance, ...cache, ...donnees, ...calculs, ...animations, ...score, ...tests,
        ...limites, ...agents,
      ],
    },
  ],
});

const out = join(here, '..', 'rapport.docx');
writeFileSync(out, await Packer.toBuffer(doc));
console.log(`wrote ${out}`);
