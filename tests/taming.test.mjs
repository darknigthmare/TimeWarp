import test from "node:test";import assert from "node:assert/strict";import {companion,feed,equip,mount} from "../src/taming.mjs";
const wild=()=>companion("a",{diet:"herbivore",gait:"quadruped"},1000);
const tame=()=>[5,5,5,1].reduce((a,q)=>feed(a,"herbivore",q),wild());
const saddle={slot:"saddle",tier:1,gaits:["quadruped"],minMass:200};
test("trust unlocks taming",()=>assert.equal(tame().tamed,true));
test("wrong diet rejected",()=>assert.throws(()=>feed(wild(),"carnivore",1)));
test("mount requires saddle",()=>assert.throws(()=>mount(tame(),80)));
test("compatible saddle permits mounting",()=>assert.equal(mount(equip(tame(),saddle,1),80).mounted,true));
test("technology gate enforced",()=>assert.throws(()=>equip(tame(),saddle,0)));
