# Systèmes — règles v0.15

## Jouables
**Survie** (0 à 100). Faim −0,09/s, soif −0,14/s (−0,30 en courant), souffle −12/s en courant, +8/s sinon. À zéro : faim −1 santé/s, soif −2, froid −3, air −10. Santé +0,7/s si faim, soif et chaleur dépassent 35.

**Chaleur.** Température ressentie = climat de l'époque selon l'heure, −8 si mouillé, +6 avec une torche. Sous 5 °C, on perd `(5 − ressenti) × 0,035` par seconde. Près d'un feu, d'un abri ou d'un refuge : +8/s.

**Outils.** Hache : 2 bois au lieu de 1, usure 4. Lance : 34 dégâts, usure 8, portée 3,8 m devant soi. Torche : environ deux minutes. Un outil cassé quitte le sac. Le sac porte 30 kg ; ce qui n'entre pas reste sur place.

**Prédateurs.** Patrouille, puis observation (grondement, 1,6 à 2,6 s), charge (5 s au plus), morsure, repli. S'accroupir divise la détection par deux, courir l'augmente de 35 %, la nuit de 20 %. Réponses : torche, feu, abri, eau, lance, fuite hors du territoire. Ils reviennent après quatre minutes, sauf le grand théropode.

**Mort.** Retour au camp (ou à l'arrivée) à 60 de santé, moitié des matériaux perdue, outils conservés, divergence +3.

**Camp.** Cycle de 20 secondes, aussi dans les époques déjà visitées ; rien hors ligne. Recruter coûte 2 nourriture. Limites : 100 par ressource, 4 parcelles.

**Saut.** Abri construit, objectifs de l'époque accomplis, présence au camp ou au dernier objectif. En plus : 2 pierres au Jurassique ; une recrue et 2 nourriture à l'âge glaciaire. L'arrivée se fait les mains vides, et chaque époque garde son propre sac.

## Prévus
Recettes à poste de travail, construction libre avec validation de pente et de support, nourriture périssable, eau à traiter, blessures et soins, écosystème où les prédateurs chassent les proies, habitants avec logement et relations.

## Invariants
Aucune ressource négative ni dupliquée ; une action refusée ne change rien ; un habitant n'existe que dans une époque ; Origin n'est jamais modifiée ; une sauvegarde invalide n'est jamais chargée à moitié.
