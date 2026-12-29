import test from "node:test";import assert from "node:assert/strict";import {createState,unlock,jump,collect,build} from "../src/temporal.mjs";
test("locked destinations rejected",()=>assert.throws(()=>jump(createState(),"jurassic")));
test("resources and buildings remain local",()=>{let s=collect(createState(),"wood",10);s=build(s,"shelter",{wood:4});s=jump(unlock(s,"jurassic"),"jurassic");assert.deepEqual(s.worlds.jurassic.resources,{});s=jump(s,"permian");assert.equal(s.worlds.permian.resources.wood,6);assert.equal(s.worlds.permian.buildings.length,1)});
test("failed construction does not mutate",()=>{const s=collect(createState(),"wood",2);assert.throws(()=>build(s,"hut",{wood:3}));assert.equal(s.worlds.permian.resources.wood,2)});
test("negative collection rejected",()=>assert.throws(()=>collect(createState(),"wood",-1)));
test("duplicate building rejected",()=>{const s=build(collect(createState(),"wood",4),"hut",{wood:1});assert.throws(()=>build(s,"hut",{wood:1}))});
