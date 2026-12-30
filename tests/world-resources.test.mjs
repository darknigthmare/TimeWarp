import test from "node:test";
import assert from "node:assert/strict";
import {initializeResources,harvestLocal} from "../src/world-resources.mjs";
import {newSession,gather} from "../src/session.mjs";
function world(){return {...newSession(),ecosystems:{permian:{nodes:initializeResources("permian"),animals:[]}}}}
test("resource migration is idempotent and preserves depletion",()=>{const nodes=initializeResources("permian");nodes[0].stock=1;assert.deepEqual(initializeResources("permian",nodes),nodes);assert.equal(new Set(nodes.map(n=>n.id)).size,nodes.length)});
test("typed local resources enter inventory",()=>{let s=world();const id=s.ecosystems.permian.nodes.find(n=>n.kind==="stone").id;s=harvestLocal(s,id);assert.equal(s.inventories.permian.counts.stone,1);assert.equal(s.ecosystems.permian.nodes.find(n=>n.id===id).stock,7)});
test("overweight harvest preserves node",()=>{let s=gather(world(),"wood",30);const node=s.ecosystems.permian.nodes[0];assert.throws(()=>harvestLocal(s,node.id));assert.equal(node.stock,8)});
