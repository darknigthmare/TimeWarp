import {inventory} from "./crafting.mjs";
import {LAYOUTS} from "./layouts.mjs";
import {START_CLOCK} from "./climate.mjs";
const ERAS=Object.keys(LAYOUTS),RESOURCES=["wood","stone","fiber","food","water"];
const fail=why=>{throw Error("Sauvegarde invalide : "+why)};
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const percent=(v,fallback)=>Number.isFinite(v)?Math.max(0,Math.min(100,v)):fallback;
export function serialize(s){return JSON.stringify(s)}
function checkInventory(inv,era){
  if(!object(inv)||!object(inv.counts)||!Array.isArray(inv.tools)||!(inv.capacity>0))fail("sac "+era);
  for(const [k,v] of Object.entries(inv.counts))if(!RESOURCES.includes(k)||!Number.isSafeInteger(v)||v<0)fail("quantité "+k);
  for(const t of inv.tools)if(!["axe","spear","torch"].includes(t?.kind)||typeof t.id!=="string"||!Number.isFinite(t.durability))fail("outil");
}
export function restore(raw){
  let s;
  try{s=JSON.parse(raw)}catch{fail("illisible")}
  if(!object(s)||![1,2].includes(s.version))fail("version inconnue");
  const t=s.temporal;
  if(!object(t)||t.version!==1||!Array.isArray(t.unlocked)||!t.unlocked.includes(t.active)||!object(t.worlds))fail("chronologie");
  if(t.unlocked.some(e=>!ERAS.includes(e)))fail("époque");
  if(!t.unlocked.every((e,i,all)=>all.indexOf(e)===i)||!Array.isArray(t.worlds[t.active]?.buildings))fail("monde");
  if(!object(s.inventories)||!s.inventories[t.active])fail("sac absent");
  for(const [era,inv] of Object.entries(s.inventories))checkInventory(inv,era);
  if(!object(s.survivor)||!Number.isFinite(s.survivor.health))fail("survivant");
  return s.version===1?migrate(s):normalise(s);
}
function normalise(s){
  const v=s.survivor;
  return {...s,survivor:{health:percent(v.health,100),hunger:percent(v.hunger,100),thirst:percent(v.thirst,100),
    stamina:percent(v.stamina,100),oxygen:percent(v.oxygen,100),warmth:percent(v.warmth,100)},
    colonies:object(s.colonies)?s.colonies:{},ecosystems:object(s.ecosystems)?s.ecosystems:{},
    sites:object(s.sites)?s.sites:{},echoes:Array.isArray(s.echoes)?s.echoes:[],divergence:percent(s.divergence,0),
    clock:Number.isFinite(s.clock)?s.clock:START_CLOCK,torch:s.torch??null,fires:object(s.fires)?s.fires:{},
    played:Number.isFinite(s.played)?s.played:0,deaths:Number.isFinite(s.deaths)?s.deaths:0};
}
// v1 -> v2: progress, bags, buildings, colonies and companions survive. Maps were redrawn, so old
// node stocks and wild animals are regenerated; companions wait at the new camp.
function migrate(old){
  const s=normalise({...old,version:2,torch:null,fires:{}}),last=Math.max(...s.temporal.unlocked.map(e=>ERAS.indexOf(e)));
  s.sites=Object.fromEntries(ERAS.slice(0,last).map(e=>[e,LAYOUTS[e].sites.map(x=>x.id)]));
  s.ecosystems=Object.fromEntries(Object.entries(s.ecosystems).filter(([e])=>ERAS.includes(e)).map(([era,eco])=>{
    const camp=LAYOUTS[era].camp;
    return [era,{animals:(eco.animals??[]).filter(a=>a.pet).map((a,i)=>({...a,species:LAYOUTS[era].prey.species,x:camp.x-4-i*2,z:camp.z+5,command:"stay",pet:{...a.pet,mounted:false}}))}];
  }));
  for(const era of s.temporal.unlocked)s.inventories[era]??=inventory();
  // A dead v1 survivor had no way back; v2 revives at camp.
  if(s.survivor.health<=0)s.survivor={...s.survivor,health:50,hunger:Math.max(40,s.survivor.hunger),thirst:Math.max(40,s.survivor.thirst)};
  return s;
}
