# Architecture

## Aujourd'hui
```
layouts.mjs            données des cartes (source de vérité)
  terrain, scenery, world-resources    sol, obstacles, ressources
  climate, survival, threats, taming, civilization, crafting    règles isolées
  legacy, progression, save    traces, campagne, sauvegarde
simulation.mjs         advance(état, corps, entrées, dt) et act(état, corps, action)
  ├─ tests/support/bot.mjs    joue sans écran
  └─ browser.mjs + render/ + audio + hud    dessine et écoute
```
Tout ce qui est sous `simulation.mjs` ignore le navigateur. Une règle ne s'écrit jamais dans `browser.mjs`.

**Rendu.** Three.js 0.170.0 embarqué dans `vendor/` (licence MIT jointe). Géométries fusionnées à couleurs par sommet, végétation instanciée par cellules, une lumière d'ombre de 2048 px qui suit le joueur, nombre de lumières fixe pour éviter les recompilations. Relevés dans le navigateur de test : 15 à 150 appels de dessin et 325 000 triangles au plus sur dix vues. **Aucune mesure sur une vraie carte graphique.**

**Sauvegarde.** Version 2, clé `timewarp-save-v2`. La v1 (`timewarp-v1`) est convertie à la première ouverture et jamais réécrite. Une sauvegarde illisible est copiée sous un nom `-illisible` avant toute nouvelle partie.

**Tests.** `npm test` : règles et campagne complète, environ une seconde. `npm run test:browser` : trois scénarios au clavier dans Chromium.

## Choix du moteur
Le web reste le banc d'essai du concept. Unreal ou Unity se décident quand deux conditions sont réunies : des joueurs finissent le prologue et veulent la suite ; une contrainte mesurée bloque le web. Les données de `layouts.mjs` et les règles pures sont transposables.

## Ensuite
1. Parties à l'aveugle, puis réglage des durées et du combat.
2. Mesure sur machines réelles, puis niveaux de détail si nécessaire.
3. Manette et remappage des touches.
4. Cinquième époque, selon la règle d'entrée de la bible.
5. Audit d'[Earth Centralisation](https://github.com/darknigthmare/earth-centralisations) : couches datées, sources, licences. Une carte moderne ne prouve rien sur le passé.

Horizon : branches multiples explorables, streaming de grandes régions, coopération.
