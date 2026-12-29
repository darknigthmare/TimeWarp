import test from "node:test";import assert from "node:assert/strict";import {inventory,add,craft,useTool} from "../src/crafting.mjs";
const stock=()=>add(add(add(inventory(),"wood",2),"stone",2),"fiber",1);
test("craft consumes inputs",()=>{const s=craft(stock(),"axe","a");assert.equal(s.counts.wood,0);assert.equal(s.tools[0].durability,100)});
test("missing inputs rejected",()=>assert.throws(()=>craft(inventory(),"axe","a")));
test("capacity enforced",()=>assert.throws(()=>add(inventory(1),"stone")));
test("broken tools rejected",()=>{const s=useTool(craft(stock(),"axe","a"),"a",100);assert.throws(()=>useTool(s,"a"))});
test("duplicate ID rejected",()=>assert.throws(()=>craft(craft(stock(),"axe","a"),"axe","a")));
