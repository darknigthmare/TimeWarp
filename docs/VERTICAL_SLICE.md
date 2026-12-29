# Vertical slice P1
Target: first-person playable Permian to Jurassic loop. Not yet implemented.
1. AION interior, emergency lighting, scripted crash and underwater escape.
2. Shore, survival crate, breakable axe, wood and stone collection, fire, shelter.
3. Hunger/thirst, contextual interaction, inventory, crafting and save.
4. EVA beacon, unlock Jurassic, transition, local resource reset and return to preserved shelter.
5. First animal AI: idle, forage, flee, pursue, sleep; no claim of historical accuracy before source validation.
6. QA: input, collision, underwater oxygen, save/reload, resource conservation, performance.
Current implementation: pure JS temporal state kernel only; tests authored but not executed here. Era identifiers are provisional and must be reconciled with data/eras.json before integration. No renderer, branch graph, disk saves, or FPS controls yet.
