import test from "node:test";import assert from "node:assert/strict";import {createNodes,harvest,advanceNodes,createAnimal,advanceAnimal} from "../src/ecosystem.mjs";
test("finite resources",()=>{let n=createNodes("permian",1);for(let i=0;i<8;i++)n=harvest(n,n[0].id);assert.equal(n[0].stock,0);assert.throws(()=>harvest(n,n[0].id))});
test("regeneration bounded",()=>{let n=createNodes("permian",1);n=harvest(n,n[0].id);assert.equal(advanceNodes(n,600)[0].stock,8)});
test("animals flee nearby player",()=>{const a=createAnimal("a","candidate",2,0);const b=advanceAnimal(a,1,{x:0,z:0});assert.equal(b.mode,"flee");assert.ok(b.x>a.x)});
