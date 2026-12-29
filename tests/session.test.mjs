import test from "node:test";import assert from "node:assert/strict";import {newSession,gather,shelter,activateBeacon,travel,serialize,restore} from "../src/session.mjs";
test("integrated loop preserves shelter and inventory",()=>{let s=gather(newSession(),"wood",6);s=shelter(s,"first");s=travel(activateBeacon(s),"jurassic");assert.deepEqual(s.inventories.jurassic.counts,{});s=travel(s,"permian");assert.equal(s.inventories.permian.counts.wood,2);assert.equal(s.temporal.worlds.permian.buildings.length,1)});
test("beacon gated by shelter",()=>assert.throws(()=>activateBeacon(newSession())));
test("save roundtrip",()=>{const s=gather(newSession(),"wood",2);assert.deepEqual(restore(serialize(s)),s)});
test("invalid save rejected",()=>assert.throws(()=>restore("{}")));
