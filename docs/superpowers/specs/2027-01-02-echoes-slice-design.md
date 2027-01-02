# v0.15 « Traces » — design approuvé

**Pourquoi.** Passer d'une grande vision écrite à un jeu qui donne envie d'y jouer. Le concept (modifier le passé change le futur) n'était pas jouable, les quatre cartes étaient identiques et le Permien se terminait sans bouger.

**Pilier.** Chaque époque garde la trace de tes actes.

## Objectifs
1. Bible recentrée : pilier, boucle, règles de paradoxe, EVA, factions, fiche par époque jouable. Les 40 destinations restent un horizon.
2. Quatre cartes distinctes, chacune avec arrivée, repère lointain, refuge, zone de danger et objectif.
3. Prédateurs, lance et torche utiles, hache qui s'use, température, et actes visibles dans une époque suivante.
4. Jeu hors ligne, sauvegardes migrées, ombres, jour/nuit, végétation, sons, interface lisible, tests dans un vrai navigateur.

## Non-objectifs
Nouvelles époques, moteur natif, photoréalisme, multijoueur, exactitude scientifique certifiée, modèles générés par service payant.

## Ce qui serait un échec
Perdre une partie existante ; une époque finissable depuis le point d'arrivée ; une trace sans effet visible ; annoncer comme validé ce qui ne l'est pas.

## Approches
- **A, choisie : approfondir les 4 époques.** Moins de contenu, mais prouve le concept.
- B, ajouter des époques : multiplie des niveaux vides.
- C, Unreal/Unity : tout refaire, rendu non testable ici.

## Décisions laissées au réalisateur, prises ainsi
- La simulation est séparée du rendu : un robot joue la campagne entière sous Node.
- La partie se déroule dans une branche *Altered* ; *Origin* reste la référence et n'est jamais réécrite.
- Une trace a un bénéfice et un coût : la divergence blesse à chaque saut.
- Mourir ramène au camp avec la moitié des matériaux, au lieu d'effacer la partie.
- S'accroupir passe de Ctrl à C (Ctrl+W ferme l'onglet) ; l'ordre au compagnon passe de C à O.
