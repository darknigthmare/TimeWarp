import { unlock } from "./temporal.mjs";
import { add } from "./crafting.mjs";
import { consume } from "./survival.mjs";
import { createColony,recruit,assign,changeStock,addPlot,barter,advanceColony,HUMAN_ERAS } from "./civilization.mjs";
export const CAMPAIGN_ERAS=Object.freeze(["permian","jurassic","ice-age","neolithic"]);
export const ATLAS_IDS=Object.freeze({permian:"era-01",jurassic:"era-03","ice-age":"era-05",neolithic:"era-06"});
export const ERA_NAMES=Object.freeze({permian:"Permien",jurassic:"Jurassique","ice-age":"Ère glaciaire",neolithic:"Néolithique"});
const current=s=>s.temporal.active;
const hasShelter=s=>s.temporal.worlds[current(s)]?.buildings?.length>0;
const colony=s=>{const c=s.colonies?.[current(s)];if(!c)throw Error("Fondez un camp humain");return c};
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
  return saveColony(s,createColony(era));
}
export function recruitResident(s,id) {
  const c=recruit(colony(s),id);
  return saveColony(take(s,"food",2),c);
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
  if(!hasShelter(s))throw Error("Construisez un abri dans cette époque");
  let n=s;
  if(era==="jurassic")n=take(n,"stone",2);
  if(era==="ice-age"){
    if(!colony(n).residents.length)throw Error("Recrutez un habitant");
    n=take(n,"food",2);
  }
  return {...n,temporal:unlock(n.temporal,next),objective:"jump"};
}
