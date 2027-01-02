# Time Warp : Echoes of Evolution — bible

Version 0.15. Ce document décrit ce que le jeu est. Chaque partie dit si elle est **jouable** (dans le prototype), **prévue** (prochaine étape) ou **horizon** (direction, sans engagement).

## 1. Le concept en une phrase
Naufragé 280 millions d'années avant ta naissance, tu remontes le temps époque par époque, et **chaque époque garde la trace de tes actes**.

### Ce qui rend le jeu unique
Les jeux de survie demandent « comment tenir jusqu'à demain ? ». Time Warp ajoute « qu'est-ce que je laisse à celui que je serai dans cent millions d'années ? ». Tu sèmes une berge au Permien, tu manges ses fruits au Jurassique. Tu abats un grand prédateur, une meute a pris sa place à l'âge glaciaire.

### Les quatre piliers
| Pilier | Ce que cela impose | Ce que cela interdit |
|---|---|---|
| **La trace** | Tout acte marquant a un effet visible dans une époque suivante | Un choix dont on ne voit jamais la suite |
| **La matière ne suit pas, le savoir si** | On repart les mains vides ; on garde ce qu'on a appris et débloqué | Importer un stock ou une arme d'une autre époque |
| **Lire avant d'agir** | Chaque danger s'annonce et a au moins deux réponses | La mort sans avertissement |
| **Le passé n'est pas un décor** | Les habitants ont leurs raisons ; on demande, on échange | Le joueur en sauveur ou en maître |

### Le ton
Solitude, émerveillement, responsabilité. Phrases courtes. L'humour vient d'EVA, rarement. Aucune glorification de la conquête.

## 2. La boucle
1. **Arriver** (30 s) : un repère au loin, le bruit du lieu, les mains vides.
2. **S'installer** (1 à 3 min) : bois, outil, abri. L'abri rend un point sûr et ouvre le saut.
3. **Traverser** (2 à 5 min) : un relais intermédiaire, puis une zone dangereuse vers l'objectif.
4. **Choisir** (facultatif) : une lueur dorée propose un geste. Il coûte maintenant et rapportera plus tard.
5. **Sauter** : au camp ou au lieu de l'objectif. La divergence accumulée blesse.
6. **Revenir** : toute époque débloquée reste telle que tu l'as laissée.

## 3. Les traces et la divergence — jouable
| Acte | Où | Coût | Effet plus tard | Divergence |
|---|---|---|---|---|
| Semer la berge | Permien | 4 fibres | Jurassique : bosquet nourricier près du camp | +10 |
| Dresser un cairn | Permien | 4 pierres | Glaciaire : la première recrue te suit sans vivres | +15 |
| Laisser un foyer dans la grotte | Jurassique | 4 bois | Glaciaire : une grotte peinte, tiède et sûre, au milieu de la steppe | +15 |
| Abattre le grand théropode | Jurassique | Un long combat | Glaciaire : deux loups de plus | +25 |
| Enterrer une réserve de graines | Glaciaire | 4 nourriture | Néolithique : une parcelle déjà cultivée, des vivres, de l'eau | +20 |

**Règles**
- Une trace ne se reprend pas. L'écran annonce l'époque qui la ressentira avant de payer, jamais le détail.
- La divergence va de 0 à 100. Chaque saut retire `divergence × 0,4` points de santé, sans descendre sous 20. Chaque mort ajoute 3.
- Plus elle monte, plus une faille violette se voit dans le ciel.
- **Origin** est la référence et n'est jamais réécrite. La campagne se joue dans une branche **Altered**, ouverte par le crash lui-même. **Transcended** (technologie future assumée) reste un horizon.
- Une trace ne prétend pas prédire l'histoire réelle : c'est une règle de fiction.

**Trois issues du prologue**, selon le nombre de traces : Gardien (0 ou 1), Passeur (2 ou 3), Architecte (4 ou 5). Aucune n'est la bonne.

## 4. L'histoire
**2784.** Le TWS-01 AION quitte l'orbite pour un essai. Les étoiles s'éteignent, le vaisseau retombe dans un marais permien.

**Le prologue jouable** tient en quatre sauts : récupérer la balise (Permien), le module (Jurassique), le cristal (âge glaciaire), puis ancrer le tout dans un cercle de pierres (Néolithique). À la fin, quelque chose répond, très loin devant.

**La question de fond** (horizon) : le crash n'était pas un accident. Une chronologie née de tes propres traces l'a provoqué pour exister. Les fins longues (Restoration, Ascension, Multiverse, Dominion, Sacrifice, Transcendence) sont six réponses à cette découverte.

### EVA
L'assistante de l'AION. Elle constate, elle ne félicite pas. Elle avertit une fois. Elle ne ment jamais, mais elle signale ce qu'elle ignore. Une réplique dit un fait, puis ce qu'il implique : « La hache est usée : compte ses coups. » Elle ramène le survivant au camp quand il tombe ; son prix est la moitié des matériaux.

### Le clan et le village — jouable
Nara (chasse), Tovan (bois) et Seli (repos) sont des personnages fictifs, avec des équivalents au Néolithique. On les rencontre à leur foyer avant de pouvoir leur proposer un camp. Ils mangent, leur moral baisse s'ils ont faim, ils travaillent pendant ton absence.

### Les factions — horizon
Chacune est une position sur les traces, ce qui les rend compréhensibles sans encyclopédie.
| Faction | Sa position | Ce qu'elle veut de toi |
|---|---|---|
| Chronos Directorate | Aucune trace | Effacer les tiennes |
| Purists | Seules les traces d'époque sont permises | Surveiller tes outils |
| Ascendants | Le plus de traces possible | T'armer |
| Paradox Legion | Les traces sont un territoire | Te prendre tes époques |
| Temporal Traders | Une trace se vend | Ton savoir |
| Lost | Ils sont une trace oubliée | Rentrer |
| Continuum | Il *est* la somme des traces | Inconnu |

## 5. Les quatre époques — jouable
Une fiche par carte, 300 m de côté. Les positions exactes sont dans `src/layouts.mjs`, seule source de vérité. Mesures : voir [LEVEL_DESIGN.md](LEVEL_DESIGN.md).

### Permien, −280 Ma : le marais de l'AION
- **Émotion :** sidération. **Question :** où poser le pied ?
- **Repère :** la fumée de l'épave, visible dès l'arrivée.
- **Parcours :** caisse de survie, relais sur la crête ouest, puis bancs de terre jusqu'à l'épave.
- **Danger :** trois dimétrodons, lents à se décider. Nager les sème mais mouille et épuise l'air.
- **Ce qu'on apprend :** l'outil s'use, le danger s'annonce, le feu rassure.

### Jurassique, −165 Ma : la forêt du module
- **Émotion :** se sentir petit. **Question :** passer devant ou contourner ?
- **Repère :** l'arche de la grotte, sur la colline est.
- **Parcours :** coque enfouie, puis gué direct sous le nez du grand théropode, ou longue crête à l'est, gardée par un prédateur plus petit.
- **Danger :** le grand théropode, évitable. L'affronter laisse une trace.
- **Ce qu'on apprend :** la torche ouvre un lieu et écarte une gueule.

### Âge glaciaire, −40 000 ans : la steppe du clan
- **Émotion :** le froid, puis une lumière. **Question :** combien de bois j'emporte ?
- **Repère :** la falaise du glacier.
- **Parcours :** foyer du clan, steppe ouverte, montée au cristal, retour pour préparer le saut.
- **Danger :** le froid d'abord, trois loups ensuite (cinq si le trône est vide).
- **Ce qu'on apprend :** un feu est un trajet, et on ne tient pas seul.

### Néolithique, −7000 : la vallée des pierres
- **Émotion :** l'apaisement, puis le vertige. **Question :** à quoi sert ce que je construis ?
- **Repère :** le cercle sur la colline.
- **Parcours :** source du village, vallée, montée au cercle avec six pierres et deux habitants.
- **Danger :** loups à la lisière, sanglier près du passage.
- **Ce qu'on apprend :** le travail des autres continue sans toi.

## 6. Systèmes
| Système | Jouable | Prévu ensuite |
|---|---|---|
| Survie | Santé, faim, soif, chaleur, souffle, air, charge | Sommeil, blessures localisées, vêtements |
| Outils | Hache (double le bois), lance, torche ; tous s'usent | Arc, piège, outre |
| Feu | Chaleur, lumière, refuge, trois au plus | Cuisson, signal |
| Prédateurs | Signal, charge, morsure, repli ; cinq profils | Chasse en meute coordonnée, proies chassées |
| Compagnons | Nourrir, monter, suivre, attendre | Races et rôles, charge, reproduction bornée |
| Camp | Recrues, métiers, réserves, culture, troc | Bâtiments placés librement, relations |
| Temps | Jour et nuit de dix minutes | Météo, saisons |

Détail des règles : [SYSTEMS_DESIGN.md](SYSTEMS_DESIGN.md).

### Technologies — horizon
T0 survie ; T1 agriculture et poterie ; T2 métallurgie ; T3 ingénierie ; T4 vapeur ; T5 électricité ; T6 informatique, médecine, aviation ; T7 robotique ; T8 fusion et temps. Une technologie s'apprend une fois et se **reconstruit** dans chaque époque avec les matériaux du lieu.

## 7. Direction artistique et sonore
- **Image :** volumes simples à facettes, silhouettes reconnaissables à 20 m, une palette par époque (rouille, mousse, glace, ocre). Le photoréalisme n'est plus visé par cette version : la lisibilité passe avant.
- **Interface :** une carotte géologique. Chaque époque est une strate, chaque trace une inclusion.
- **Son :** entièrement synthétisé. Chaque danger a un grondement avant la charge, doublé d'un texte à l'écran.
- **Accessibilité :** touches AZERTY et QWERTY, mouvements de caméra réductibles, aucune information portée par la couleur ou le son seuls.

## 8. Exactitude
La fidélité historique reste le mode de référence, mais **aucune donnée scientifique du prototype n'est encore validée**. Espèces, plantes, climats et dates sont des *candidats*. Toute entrée devra porter une source, une fourchette de dates, une région, un statut et une licence. Les arthropodes géants du Carbonifère ne sont pas généralisés au Permien. Les personnages et rites néolithiques sont fictifs.

## 9. Horizon
Les [40 destinations](WORLD_DESIGN.md) restent la carte du long terme. **Règle d'entrée :** une époque n'est ajoutée que si elle apporte une question de jeu nouvelle, reçoit au moins une trace existante et en laisse au moins une. Ordre conseillé ensuite : Crétacé (optionnel), Bronze, Égypte.

Véhicules, factions, conquête, coopération, modes Historical et Paradox, grands nombres (500 espèces, 1000 technologies) : directions possibles, ni datées ni promises.

Inspirations : ARK, Far Cry Primal, Medieval Dynasty, Chrono Trigger, Outer Wilds pour le savoir comme progression.
