# Traces (v0.15) Implementation Plan

> Exécution native dans la session, tâche par tâche.

**Goal:** rendre les quatre époques distinctes, dangereuses et reliées par les actes du joueur.
**Architecture:** données de niveau → noyaux purs → `simulation.mjs` → adaptateurs navigateur (rendu, audio, interface).
**Tech Stack:** modules ES, Three.js 0.170.0 embarqué, `node --test`, Playwright.
**Spec:** `docs/superpowers/specs/2027-01-02-echoes-slice-design.md`

## Global Constraints
- Node >= 20, aucune dépendance d'exécution à installer, aucun accès réseau en jeu.
- Une sauvegarde v1 garde sacs, bâtiments, colonies, compagnons et époques débloquées.
- Textes du jeu en français ; faune et flore marquées « candidates » tant qu'elles ne sont pas sourcées.

## Review Focus
- Sauvegarde corrompue ou partielle : copie conservée, nouvelle partie proposée.
- Sac plein pendant une récolte ou un butin : rien n'est perdu ni dupliqué.
- Mort sur une monture ou pendant une charge : retour au camp, à pied.
- Clavier AZERTY : les lettres affichées sont celles à presser.
- Stockage du navigateur indisponible : le jeu reste jouable et le dit.

## Tasks
- [ ] 1. `layouts.mjs`, `terrain.mjs`, `scenery.mjs`, `world-resources.mjs` — cartes distinctes ; chaque site joignable à pied sec ; rien de terminable depuis l'arrivée.
- [ ] 2. `climate.mjs`, `survival.mjs`, `threats.mjs` — froid, prédateurs avec signal avant charge, torche et feu dissuasifs.
- [ ] 3. `legacy.mjs`, `progression.mjs`, `save.mjs` — sites, traces, divergence, migration v1 → v2.
- [ ] 4. `simulation.mjs` — `advance(state, body, input, dt)`, `act(state, body, action)` ; robot qui termine la campagne et mesure les durées.
- [ ] 5. Rendu, audio, interface, Three.js embarqué, serveur local.
- [ ] 6. Test navigateur et CI.
- [ ] 7. Bible, documentation, revue finale.
