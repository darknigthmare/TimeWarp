# Prototype FPS navigateur — v0.14
Serve the repository root over HTTP, e.g. `python -m http.server 8000`, and open `http://localhost:8000` on a desktop browser with WebGL. Three.js 0.170.0 is loaded from a pinned CDN; internet required. Controls appear in-game; click to capture mouse, Escape to pause. No native engine chosen.

## Campaign path
- Permian: collect 4 wood, B near arrival site to build shelter, T to travel.
- Jurassic: build shelter and gather 2 stones; T repairs and unlocks ice age.
- Ice age: build shelter; V near arrival (within 8 units of camp at x=5,z=0). Found camp, recruit for 2 food. Gather two additional food and T to unlock Neolithic.
- Neolithic: found a separate settlement, recruit, assign farmers, deposit wood/fiber/water, plant crops and barter.
- R revisits the previous era. Unlocks, local stocks, buildings, creatures and colonies survive save/reload.
- E gathers closest available node within 4 units. Resource points near arrival include wood, food, stone, water and fibers. G/H consume actual food/water. 1/2/3 craft tools. F feeds a creature using fiber; M equips provisional saddle and mounts; C toggles follow/stay.

## Limits
Four small (120 m) procedural greyboxes, not full open worlds or historically validated regions. NPCs and creatures use simple procedural geometry; no skeletal animations. Recruitment candidates are fictional and represented by stationary proxies; labor and barter are simulated via camp UI. Agriculture begins only in Neolithic; there are no historical crop models. Colonies already founded progress on active play time in other eras, not offline. Food/fiber/water nodes are abstractions; hunting is a worker role, not an FPS combat mechanic. Mount physics and animal pathfinding are simplified. Existing localStorage saves are migrated by adding colony and resource fields; native save schema validation remains shallow. Browser CDN dependency, no deployment, no Earth Centralisation data integration, no intro cinematics, no full branch graph yet.
