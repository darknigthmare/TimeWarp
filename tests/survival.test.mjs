import test from "node:test";import assert from "node:assert/strict";import {createSurvivor,tick,consume} from "../src/survival.mjs";
test("underwater oxygen decreases",()=>assert.equal(tick(createSurvivor(),1,{underwater:true}).oxygen,92));
test("sprinting consumes stamina",()=>assert.equal(tick(createSurvivor(),1,{sprinting:true}).stamina,88));
test("consumption clamps",()=>assert.equal(consume(createSurvivor(),"water").thirst,100));
test("invalid timestep rejected",()=>assert.throws(()=>tick(createSurvivor(),-1)));
test("suffocation damages health",()=>assert.equal(tick({...createSurvivor(),oxygen:0},1,{underwater:true}).health,90));
