# Level design — v0.15

Méthode : [Level Design Master](https://github.com/darknigthmare/Skills-LevelDesignMaster), révision `027a641`. Données : `src/layouts.mjs`. Mesures : `npm test`.

## Ce qui a changé
| | v0.14 | v0.15 |
|---|---|---|
| Cartes | 4 fois la même implantation, 120 m | 4 implantations distinctes, 300 m |
| Permien le plus court | 4 récoltes, abri, saut, sans bouger | 326 m à parcourir |
| Objectifs obligatoires | Abri et quelques ressources | 9 lieux à atteindre, 2 ou 3 par époque |
| Dangers | Aucun | 12 prédateurs, 14 avec une trace, et le froid |

## Mesures
Un robot joue dans la vraie simulation (relief, arbres, eau, prédateurs). Il connaît le chemin, ne lit rien et n'hésite jamais : c'est un **plancher**, pas une durée de découverte.

| Époque | Plus court | Avec les traces paisibles | Morsures sans torche |
|---|---|---|---|
| Permien | 62 s, 326 m | 98 s, 491 m | 2 |
| Jurassique | 95 s, 476 m | 137 s, 688 m | 2 |
| Âge glaciaire | 151 s, 764 m | 179 s, 903 m | 5 |
| Néolithique | 94 s, 449 m | 93 s, 445 m | 2 |
| **Total** | **6 min 42** | **8 min 27** | **11** |

Avec la torche bien utilisée : 0 morsure. La durée visée en découverte est de 20 à 30 minutes ; c'est une **estimation, jamais mesurée avec une vraie personne**.

## Règles vérifiées automatiquement
- Chaque site, trace, refuge et ressource est joignable à pied sans nager.
- Aucun bois à moins de 12 m de l'arrivée ; aucun prédateur à moins de 45 m de l'arrivée ou du camp.
- Aucune ressource dans un arbre, un rocher ou l'eau profonde.
- Les quatre implantations sont différentes.
- Un prédateur gronde toujours avant de charger.

## Composer une nouvelle carte
1. Écrire la question que pose le lieu, puis le repère visible dès l'arrivée.
2. Placer arrivée, camp, relais, objectif. Viser deux trajets de natures différentes.
3. Tracer les chemins (`path`) et l'eau (`river`), puis les reliefs qui cachent et révèlent.
4. Poser le danger **entre** le relais et l'objectif, avec un contournement ou un refuge.
5. Placer les ressources là où elles servent : avant la dépense, jamais toutes au départ.
6. Ajouter une trace hors du chemin direct.
7. Lancer `npm test`, puis marcher la carte.

## À éprouver
Parties à l'aveugle avec de vraies personnes, lisibilité de nuit, plaisir du combat, durée réelle, orientation sans la flèche.
