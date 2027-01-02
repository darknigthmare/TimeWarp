import { unlock } from "./temporal.mjs";
import { add,spend } from "./crafting.mjs";
import { layoutOf } from "./layouts.mjs";
import { ECHOES,hasEcho,leaveTrace } from "./legacy.mjs";
import { consume } from "./survival.mjs";
import { createColony,recruit,assign,changeStock,addPlot,barter,advanceColony,HUMAN_ERAS,STOCK_LIMIT } from "./civilization.mjs";
export const CAMPAIGN_ERAS=Object.freeze(["permian","jurassic","ice-age","neolithic"]);
export const ATLAS_IDS=Object.freeze({permian:"era-01",jurassic:"era-03","ice-age":"era-05",neolithic:"era-06"});
export const ERA_NAMES=Object.freeze({permian:"Permien",jurassic:"Jurassique","ice-age":"Ère glaciaire",neolithic:"Néolithique"});
const current=s=>s.temporal.active;
const hasShelter=s=>s.temporal.worlds[current(s)]?.buildings?.length>0;
const SEED_PLOTS=1,SEED_FOOD=6,SEED_WATER=4;
const stockSeeds=c=>({...c,plots:Math.min(4,c.plots+SEED_PLOTS),stocks:{...c.stocks,food:Math.min(STOCK_LIMIT,c.stocks.food+SEED_FOOD),water:Math.min(STOCK_LIMIT,c.stocks.water+SEED_WATER)}});
const colony=s=>{const c=s.colonies?.[current(s)];if(!c)throw Error("Fondez un camp humain (V)");return c};
const done=(s,era=current(s))=>s.sites?.[era]??[];
export const nextSite=(s,era=current(s))=>layoutOf(era).sites.find(x=>!done(s,era).includes(x.id))??null;
export const campaignComplete=s=>done(s,"neolithic").includes("circle");
function pay(s,cost) {
  if(!cost)return s;
  const era=current(s);
  return {...s,inventories:{...s.inventories,[era]:spend(s.inventories[era],cost)}};
}
export function useSite(s,id) {
  const era=current(s),site=layoutOf(era).sites.find(x=>x.id===id);
  if(!site)throw Error("Site inconnu");
  if(done(s).includes(id))throw Error("Déjà accompli");
  if(site.after&&!done(s).includes(site.after))throw Error("Rejoins d'abord : "+layoutOf(era).sites.find(x=>x.id===site.after).label);
  if(site.lit&&!s.torch)throw Error("Trop sombre : allume une torche (3 pour fabriquer, L pour allumer)");
  if(site.residents&&(s.colonies?.[era]?.residents.length??0)<site.residents)throw Error(`Il faut ${site.residents} habitants pour lever la pierre (V au camp)`);
  return {...pay(s,site.cost),sites:{...s.sites,[era]:[...done(s),id]}};
}
export function useDeed(s,id) {
  const era=current(s),deed=layoutOf(era).deeds.find(x=>x.id===id);
  if(!deed)throw Error("Lieu inconnu");
  if(hasEcho(s,id))throw Error("Trace déjà laissée");
  const n=leaveTrace(pay(s,deed.cost),id),village=n.colonies?.neolithic;
  // A village founded before the seeds were buried receives them now.
  return id==="seed-cache"&&village?saveColony(n,stockSeeds(village)):n;
}
export const deedPromise=id=>`Se ressentira plus tard : ${ERA_NAMES[ECHOES[id].felt]}`;
const saveColony=(s,c)=>({...s,colonies:{...s.colonies,[c.era]:c}});
function take(s,id,count) {
  const era=current(s), inv=s.inventories[era];
  if(!Number.isSafeInteger(count)||count<=0||!Object.hasOwn(inv.counts,id)||inv.counts[id]<count)throw Error("Ressources insuffisantes : "+id);
  return {...s,inventories:{...s.inventories,[era]:{...inv,counts:{...inv.counts,[id]:inv.counts[id]-count}}}};
}
export function foundColony(s) {
  const era=current(s);
  if(!HUMAN_ERAS.includes(era)||!hasShelter(s))throw Error("Un abri en époque humaine est requis");
  if(s.colonies?.[era])throw Error("Colonie déjà fondée");
  let c=createColony(era);
  if(era==="neolithic"&&hasEcho(s,"seed-cache"))c=stockSeeds(c);
  return saveColony(s,c);
}
export const recruitCost=s=>current(s)==="ice-age"&&hasEcho(s,"cairn")&&!s.cairnHonoured?0:2;
export function recruitResident(s,id) {
  const c=recruit(colony(s),id);
  if(current(s)==="ice-age"&&!done(s).includes("hearth"))throw Error("Rencontre d'abord le clan à son foyer");
  const cost=recruitCost(s);
  return saveColony(cost?take(s,"food",cost):{...s,cairnHonoured:true},c);
}
export function setRole(s,id,role) {return saveColony(s,assign(colony(s),id,role))}
export function deposit(s,id,count=1) {return saveColony(take(s,id,count),changeStock(colony(s),id,count))}
export function withdraw(s,id,count=1) {
  if(!Number.isSafeInteger(count)||count<=0)throw Error("Quantité invalide");
  const c=changeStock(colony(s),id,-count),era=current(s);
  const inv=add(s.inventories[era],id,count);
  return saveColony({...s,inventories:{...s.inventories,[era]:inv}},c);
}
export function plant(s) {return saveColony(s,addPlot(colony(s)))}
export function trade(s,item,units=1) {return saveColony(s,barter(colony(s),item,units))}
export function tickColonies(s,dt) {
  return {...s,colonies:Object.fromEntries(Object.entries(s.colonies??{}).map(([k,c])=>[k,advanceColony(c,dt)]))};
}
export function eatDrink(s,item) {return {...take(s,item,1),survivor:consume(s.survivor,item)}}
export function repairNext(s) {
  const era=current(s),idx=CAMPAIGN_ERAS.indexOf(era),next=CAMPAIGN_ERAS[idx+1];
  if(idx<0||!next)throw Error("Aucun saut suivant dans ce prototype");
  if(s.temporal.unlocked.includes(next))return s;
  if(!hasShelter(s))throw Error("Construis un abri dans cette époque (B, au camp)");
  const site=nextSite(s);
  if(site)throw Error("Objectif restant : "+site.label);
  let n=s;
  if(era==="jurassic")n=take(n,"stone",2);
  if(era==="ice-age"){
    if(!colony(n).residents.length)throw Error("Recrutez un habitant");
    n=take(n,"food",2);
  }
  return {...n,temporal:unlock(n.temporal,next),objective:"jump"};
}
