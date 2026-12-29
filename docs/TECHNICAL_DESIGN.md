# Architecture et feuille de route
## Architecture
Séparer simulation, rendu, entrées FPS, contenu, persistance, IA, audio, interface, streaming. Moteur définitif à choisir après benchmark; prototype web éventuel distinct de la cible AAA.
## Données temporelles
Identifiants stables eraId, branchId, regionId, entityId, techId. Snapshot versionné par branche/époque, journal de mutations, inventaire local, connaissances globales. Transition atomique: vérifier destination, capacité, liste autorisée, enregistrer source, charger destination, appliquer transfert, valider; rollback si échec. Pas de duplication d'objets. Les branches Origin sont immuables par rapport aux autres branches; mutations locales de survie permises sans injection anachronique. Temporal Legacy: événements causaux explicites et prévisualisation avant création de branche future.
## Earth Centralisation
https://github.com/darknigthmare/earth-centralisations : intégration à auditer. Couches Modern Earth, Historical Earth, Paleogeography, Paleo Climate, Historical Architecture, Temporal Ecosystem, Alternate Earth, Temporal Persistence. Ne pas utiliser OSM moderne comme preuve historique; sources datées, licences et provenance par couche; incertitude paléogéographique explicite. Remonter les composants génériques au socle commun.
## Rendu et simulation
Streaming par cellules, frustum/occlusion culling, LOD/HLOD, impostors, instancing GPU, PBR/HDR, éclairage global, eau et météo volumétrique, végétation interactive, IK, animation procédurale, dégâts structurels, audio spatial. Simulation distante agrégée, budgets par frame, déterminisme des événements critiques. Profilage CPU/GPU/mémoire avant promesses de performance.
## Roadmap
P0 documentation et catalogue; P1 prototype FPS crash + Permien; P2 survie/crafting/abri; P3 Jurassique et écosystème; P4 snapshots et retour modifié; P5 recrutement/colonies; P6 pipeline historique; P7 industrialisation et véhicules; P8 futur et fins; P9 optimisation et QA; P10 coopération si architecture validée.
## Critères vertical slice
Déplacement FPS, nage et sortie de l'eau; caisse et hache cassable; collecte, faim/soif, fabrication et abri; signal EVA; saut; camp jurassique; retour au Permien sans perte de base; impossibilité de dupliquer les ressources; sauvegarde/rechargement; test de branche alternative. Aucun de ces critères n'est déclaré implémenté.
