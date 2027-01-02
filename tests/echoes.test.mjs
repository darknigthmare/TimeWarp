import test from "node:test";
import assert from "node:assert/strict";
import {newSession,restore,serialize,gather,travel,shelter} from "../src/session.mjs";
import {enterEra,spawnBody,act,advance,recover,focus,sheltered,bag} from "../src/simulation.mjs";
import {LAYOUTS} from "../src/layouts.mjs";
import {heightAt} from "../src/terrain.mjs";
import {route} from "./support/bot.mjs";
import {initializeResources} from "../src/world-resources.mjs";
import {createPredator,advancePredator,hurtPredator} from "../src/threats.mjs";
import {warmthRate,ambient} from "../src/climate.mjs";
import {leaveTrace,jumpWound} from "../src/legacy.mjs";
import {unlock} from "../src/temporal.mjs";
import {foundColony,recruitResident,useDeed} from "../src/progression.mjs";
import {companion} from "../src/taming.mjs";
const ERAS=Object.keys(LAYOUTS);
const at=(s,p)=>({...spawnBody(s),x:p.x,z:p.z,y:heightAt(p.x,p.z,s.temporal.active)+1.7});
const inEra=(era,echoes=[])=>{let s={...newSession(),temporal:unlock(newSession().temporal,era),echoes};return enterEra(era==="permian"?s:travel(s,era))};
const still={x:0,z:0};

test("every site, trace and resource is reachable on foot without swimming",()=>{
  for(const era of ERAS){const l=LAYOUTS[era];
    for(const p of [...l.sites,...l.deeds,...l.refuges,l.camp])assert.ok(route(era,l.spawn,p,4),era+" "+(p.id??"camp"));
    for(const n of initializeResources(era))assert.ok(route(era,l.spawn,n,3.3),n.id)}
});
test("the four maps differ and none can be played from the arrival point",()=>{
  const prints=ERAS.map(e=>initializeResources(e).map(n=>n.x+","+n.z).join());
  assert.equal(new Set(prints).size,4);
  for(const era of ERAS){const l=LAYOUTS[era];
    assert.ok(initializeResources(era).every(n=>n.kind!=="wood"||Math.hypot(n.x-l.spawn.x,n.z-l.spawn.z)>12));
    for(const [,x,z] of l.predators)for(const p of [l.spawn,l.camp])assert.ok(Math.hypot(x-p.x,z-p.z)>45,era+" prédateur à l'arrivée");
    assert.ok(l.predators.every(([,x,z])=>heightAt(x,z,era)>-.6))}
});
test("predators warn before they charge, and bite an idle target",()=>{
  let p=createPredator("p","dimetrodon",-72,30);const ctx={era:"permian",player:{x:-62,z:30},night:false},seen=[];
  for(let i=0;i<200&&!seen.includes("bite");i++){const r=advancePredator(p,.05,ctx);p=r.predator;for(const e of r.events)seen.push(e.type,e.type==="growl"?i:"")}
  const order=seen.filter(x=>typeof x==="string"&&x);
  assert.deepEqual(order,["growl","charge","bite"]);
});
test("torch, shelter and water each prevent a bite",()=>{
  for(const shield of [{torch:true},{safe:true},{player:{x:-62,z:30,swimming:true}}]){
    let p=createPredator("p","wolf",-72,30);
    for(let i=0;i<600;i++){const r=advancePredator(p,.05,{era:"permian",player:{x:-62,z:30},...shield});p=r.predator;assert.ok(!r.events.some(e=>e.type==="bite"),JSON.stringify(shield))}
  }
});
test("ordinary predators return, the apex does not",()=>{
  let w=hurtPredator(createPredator("w","wolf",-72,30),99),a=hurtPredator(createPredator("a","apex",-72,30),999);
  for(let i=0;i<241;i++){w=advancePredator(w,1,{era:"permian",player:{x:140,z:140}}).predator;a=advancePredator(a,1,{era:"permian",player:{x:140,z:140}}).predator}
  assert.notEqual(w.mode,"dead");assert.equal(a.mode,"dead");
});
test("cold kills in the steppe unless a fire is lit",()=>{
  let s=inEra("ice-age");s={...s,clock:0,survivor:{...s.survivor,warmth:20}};
  const body=at(s,{x:70,z:92});
  let cold=s;for(let i=0;i<600;i++)cold=advance(cold,body,still,.1).state;
  assert.equal(cold.survivor.warmth,0);assert.ok(cold.survivor.health<100);
  let warm=act(gather(s,"wood",3),body,"fire").state;for(let i=0;i<300;i++)warm=advance(warm,body,still,.1).state;
  assert.equal(warm.survivor.warmth,100);
  assert.ok(warmthRate(ambient("jurassic",0))>0);
});
test("each trace has a tangible later effect",()=>{
  assert.equal(inEra("jurassic",["seeded-marsh"]).ecosystems.jurassic.nodes.length,inEra("jurassic").ecosystems.jurassic.nodes.length+5);
  for(const n of inEra("jurassic",["seeded-marsh"]).ecosystems.jurassic.nodes)assert.ok(route("jurassic",LAYOUTS.jurassic.spawn,n,3.3));
  assert.ok(sheltered(inEra("ice-age",["cave-fire"]),{x:-20,z:-12}));assert.ok(!sheltered(inEra("ice-age"),{x:-20,z:-12}));
  assert.equal(inEra("ice-age",["apex-slain"]).ecosystems["ice-age"].predators.length,5);
});
test("divergence makes jumps hurt but never kills",()=>{
  let s=newSession();for(const id of ["seeded-marsh","cairn","cave-fire","apex-slain","seed-cache"])s=leaveTrace(s,id);
  assert.equal(s.divergence,85);assert.equal(jumpWound(s),34);assert.equal(leaveTrace(s,"cairn"),s);
  s=enterEra({...s,temporal:unlock(s.temporal,"jurassic"),survivor:{...s.survivor,health:25}});
  s={...s,sites:{permian:["crate","relay","wreck"]}};s=shelter(gather(s,"wood",4),"first-shelter");
  assert.equal(act(s,at(s,LAYOUTS.permian.camp),"forward").state.survivor.health,20);
  s={...s,survivor:{...s.survivor,health:10}};assert.equal(act(s,at(s,LAYOUTS.permian.camp),"forward").state.survivor.health,20);
});
test("the jump needs an anchor, and the cave needs a lit torch",()=>{
  const s=inEra("jurassic");assert.throws(()=>act(s,at(s,{x:0,z:70}),"back"),/camp/);
  const t={...s,sites:{jurassic:["hull"]}},cave=LAYOUTS.jurassic.sites[1];
  assert.throws(()=>act(t,at(t,cave),"use"),/torche/);
});
test("a full bag loses and duplicates nothing",()=>{
  let s=gather(inEra("permian"),"wood",30);const node=s.ecosystems.permian.nodes.find(n=>n.kind==="stone"),body=at(s,node);
  assert.equal(focus(s,body).type,"node");assert.throws(()=>act(s,body,"use"),/lourd/);assert.equal(node.stock,8);
  const open=act(s,at(s,LAYOUTS.permian.sites[0]),"use").state;
  assert.equal(bag(open).counts.wood,30);assert.ok(bag(open).tools.some(t=>t.kind==="axe"));
});
test("the salvaged axe doubles wood then breaks",()=>{
  let s=act(inEra("permian"),at(inEra("permian"),LAYOUTS.permian.sites[0]),"use").state;
  const woods=s.ecosystems.permian.nodes.filter(n=>n.kind==="wood").slice(0,2);let n=0;
  for(const w of woods)for(let i=0;i<3;i++){s=act(s,at(s,w),"use").state;n+=2}
  assert.equal(bag(s).counts.wood,n);assert.ok(!bag(s).tools.some(t=>t.kind==="axe"));
});
test("dying returns to camp on foot with half the materials",()=>{
  let s=gather(inEra("permian"),"wood",9);
  const pet={...companion("permian:prey:0",{diet:"herbivore",gait:"quadruped"},1000),tamed:true,trust:100,mounted:true,equipment:[{slot:"saddle"}]};
  s.ecosystems.permian.animals[0].pet=pet;s={...s,survivor:{...s.survivor,health:0}};
  const r=recover(s);
  assert.equal(r.body.mountedId,null);assert.equal(bag(r.state).counts.wood,5);assert.equal(r.state.survivor.health,60);
  assert.equal(r.state.ecosystems.permian.animals.find(a=>a.id==="permian:prey:0").pet.mounted,false);
});
test("a version 1 save keeps its progress and companions",()=>{
  const pet={id:"jurassic:animal:2",species:{diet:"herbivore",gait:"quadruped"},mass:1000,trust:100,loyalty:50,hunger:0,tamed:true,equipment:[],mounted:true};
  const v1={version:1,objective:"explore",colonies:{},survivor:{health:80,hunger:50,thirst:50,stamina:100,oxygen:100},
    temporal:{version:1,active:"jurassic",unlocked:["permian","jurassic"],knowledge:[],equipment:[],worlds:{permian:{resources:{},buildings:[{id:"first-shelter"}],entities:[]},jurassic:{resources:{},buildings:[],entities:[]}}},
    inventories:{permian:{capacity:30,counts:{wood:3},tools:[]},jurassic:{capacity:30,counts:{stone:2},tools:[{id:"a",kind:"axe",durability:100}]}},
    ecosystems:{jurassic:{nodes:[{id:"jurassic:tree:0",x:0,z:0,stock:1,max:8,regrow:0}],animals:[{id:"jurassic:animal:2",x:55,z:55,pet,hunger:0,energy:100,health:100,mode:"wander",heading:0},{id:"jurassic:animal:3",x:0,z:0}]}}};
  const s=enterEra(restore(JSON.stringify(v1)));
  assert.equal(s.version,2);assert.deepEqual(s.inventories,v1.inventories);assert.equal(s.sites.permian.length,3);assert.equal(s.sites.jurassic,undefined);
  const kept=s.ecosystems.jurassic.animals.filter(a=>a.pet);
  assert.equal(kept.length,1);assert.equal(kept[0].pet.mounted,false);assert.ok(Math.hypot(kept[0].x+100,kept[0].z-92)<12);
  assert.deepEqual(restore(serialize(s)),JSON.parse(serialize(s)));
});
test("damaged saves are refused, never half-loaded",()=>{
  const good=JSON.parse(serialize(newSession()));
  for(const edit of [s=>{s.version=9},s=>{s.inventories.permian.counts.wood=-1},s=>{s.inventories.permian.counts.__x=1},s=>{s.temporal.active="lune"},s=>{s.survivor=null},s=>{s.inventories.permian.tools=[{}]}]){
    const s=structuredClone(good);edit(s);assert.throws(()=>restore(JSON.stringify(s)),/invalide/)}
  for(const raw of ["","{","null","[]"])assert.throws(()=>restore(raw),/invalide/);
});
test("a bag full of stone can be emptied",()=>{
  let s=gather(inEra("permian"),"stone",15);const body=spawnBody(s);assert.throws(()=>gather(s,"wood",1));
  s=act(s,body,"drop").state;assert.equal(bag(s).counts.stone,10);gather(s,"wood",4);
  assert.throws(()=>act(inEra("permian"),body,"drop"),/vide/);
});
test("crouching lets you approach a herbivore",()=>{
  const s=inEra("permian"),a=s.ecosystems.permian.animals[0],body=at(s,{x:a.x+3,z:a.z});
  const near=crouch=>{let t=s;for(let i=0;i<5;i++)t=advance(t,body,{...still,crouch},.05).state;return t.ecosystems.permian.animals[0].mode};
  assert.equal(near(true),"wander");assert.equal(near(false),"flee");
});
test("traces left late still pay off, once",()=>{
  const colony=s=>foundColony(shelter(gather(s,"wood",4),"first-shelter"));
  let s=colony(inEra("neolithic"));
  s=enterEra(travel({...s,temporal:unlock(s.temporal,"ice-age")},"ice-age"));
  s=useDeed(gather(s,"food",4),"seed-cache");assert.equal(s.colonies.neolithic.plots,1);assert.equal(s.colonies.neolithic.stocks.food,6);
  let i=colony(inEra("ice-age"));i={...i,sites:{"ice-age":["hearth"]}};i=recruitResident(gather(i,"food",2),"scout");
  i=recruitResident({...i,echoes:["cairn"]},"keeper");assert.equal(i.colonies["ice-age"].residents.length,2);
  assert.throws(()=>recruitResident(i,"builder"));
});
