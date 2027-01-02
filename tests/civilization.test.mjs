import test from "node:test";
import assert from "node:assert/strict";
import {createColony,recruit,assign,changeStock,advanceColony,addPlot,barter} from "../src/civilization.mjs";
import {newSession,gather,shelter,travel,serialize,restore,step} from "../src/session.mjs";
import {repairNext,foundColony,recruitResident,deposit,withdraw,setRole,plant,trade,eatDrink,ATLAS_IDS,useSite,nextSite} from "../src/progression.mjs";
function camp(s){return shelter(gather(s,"wood",4),"camp")}
function sites(s){s={...s,torch:"lit"};while(nextSite(s))s=useSite(s,nextSite(s).id);return {...s,torch:null}}
function ice(){let s=sites(camp(newSession()));s=travel(repairNext(s),"jurassic");s=sites(camp(s));s=gather(s,"stone",2);s=travel(repairNext(s),"ice-age");return sites(camp(s))}
function neo(){let s=foundColony(ice());s=recruitResident(gather(s,"food",4),"scout");s=travel(repairNext(s),"neolithic");return foundColony(camp(s))}
test("no humans in prehistory",()=>assert.throws(()=>createColony("jurassic")));
test("recruit unique, valid candidate",()=>{const c=recruit(createColony("ice-age"),"scout");assert.throws(()=>recruit(c,"scout"));assert.throws(()=>recruit(c,"unknown"))});
test("agriculture not allowed in ice age",()=>{const c=recruit(createColony("ice-age"),"scout");assert.throws(()=>assign(c,"scout","farmer"));assert.throws(()=>addPlot(c))});
test("workers produce and consume in deterministic cycles",()=>{let c=recruit(createColony("ice-age"),"scout");assert.equal(advanceColony(c,19).stocks.food,0);assert.equal(advanceColony(advanceColony(c,10),10).stocks.food,1);assert.deepEqual(advanceColony(c,40),advanceColony(advanceColony(c,20),20))});
test("starvation reduces morale without negative stock",()=>{let c=recruit(createColony("ice-age"),"keeper");c=advanceColony(c,20);assert.equal(c.stocks.food,0);assert.equal(c.residents[0].morale,62)});
test("crop requires farmer, plot and water",()=>{let c=recruit(createColony("neolithic"),"scout");c=assign(c,"scout","farmer");c=changeStock(changeStock(c,"wood",2),"fiber",2);c=addPlot(c);assert.equal(advanceColony(c,20).stocks.food,0);c=changeStock(c,"water",1);c=advanceColony(c,20);assert.equal(c.stocks.food,3);assert.equal(c.stocks.water,0)});
test("barter consumes stock and merchant supply",()=>{let c=changeStock(createColony("ice-age"),"wood",4);c=barter(c,"food",2);assert.equal(c.stocks.food,2);assert.equal(c.stocks.wood,0);assert.equal(c.trader.food,6);assert.throws(()=>barter(c,"food"))});
test("failed plot does not consume stock",()=>{let c=changeStock(createColony("neolithic"),"wood",2);assert.throws(()=>addPlot(c));assert.equal(c.stocks.wood,2)});
test("third era requires Jurassic materials",()=>{let s=travel(repairNext(sites(camp(newSession()))),"jurassic");s=sites(camp(s));assert.throws(()=>repairNext(s));assert.equal(s.temporal.unlocked.length,2)});
test("recruitment spends two food and persists across eras",()=>{let s=foundColony(ice());assert.throws(()=>recruitResident(s,"scout"));s=recruitResident(gather(s,"food",2),"scout");assert.equal(s.inventories["ice-age"].counts.food,0);s=travel(s,"permian");s=step(s,1);s=travel(s,"ice-age");assert.equal(s.colonies["ice-age"].residents.length,1)});
test("storage transfer is atomic; capacity enforced",()=>{let s=foundColony(ice());s=deposit(gather(s,"wood",4),"wood",4);assert.equal(s.colonies["ice-age"].stocks.wood,4);assert.equal(s.inventories["ice-age"].counts.wood,0);s=withdraw(s,"wood",2);assert.equal(s.inventories["ice-age"].counts.wood,2);s=gather(s,"wood",28);assert.throws(()=>withdraw(s,"wood",1));assert.equal(s.colonies["ice-age"].stocks.wood,2);assert.throws(()=>deposit(s,"wood",-1))});
test("neolithic progression and crop, storage, trade survive save",()=>{let s=neo();s=recruitResident(gather(s,"food",2),"keeper");s=setRole(s,"keeper","farmer");for(const [id,n] of [["wood",4],["fiber",2],["water",1]])s=deposit(gather(s,id,n),id,n);s=plant(s);s=trade(s,"food");for(let i=0;i<20;i++)s=step(s,1);assert.equal(s.colonies.neolithic.stocks.food,4);assert.deepEqual(restore(serialize(s)),s);assert.equal(ATLAS_IDS.neolithic,"era-06")});
test("eating depletes actual inventory; no free consumption",()=>{let s=newSession();assert.throws(()=>eatDrink(s,"food"));s=gather(s,"food");s={...s,survivor:{...s.survivor,hunger:30}};s=eatDrink(s,"food");assert.equal(s.survivor.hunger,60);assert.equal(s.inventories.permian.counts.food,0)});
