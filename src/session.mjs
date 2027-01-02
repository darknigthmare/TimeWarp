import {tickColonies} from "./progression.mjs";
import {createState,unlock,jump,collect,build} from "./temporal.mjs";
import {createSurvivor,tick} from "./survival.mjs";
import {inventory,add,craft,useTool} from "./crafting.mjs";
import {START_CLOCK} from "./climate.mjs";
export {serialize,restore} from "./save.mjs";
export const SAVE_VERSION=2;
export function newSession(){
  return {version:SAVE_VERSION,temporal:createState(),survivor:createSurvivor(),inventories:{permian:inventory()},objective:"gather",
    colonies:{},ecosystems:{},sites:{},echoes:[],divergence:0,clock:START_CLOCK,torch:null,fires:{},played:0,deaths:0};
}
export function step(s,dt,conditions){return tickColonies({...s,survivor:tick(s.survivor,dt,conditions)},dt)}
export function gather(s,id,count=1){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:add(s.inventories[era],id,count)}}}
export function fabricate(s,id,uid){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:craft(s.inventories[era],id,uid)}}}
export function wear(s,uid,amount){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:useTool(s.inventories[era],uid,amount)}}}
export function shelter(s,id){const era=s.temporal.active,inv=structuredClone(s.inventories[era]);if((inv.counts.wood??0)<4)throw Error("Il faut quatre bois");inv.counts.wood-=4;const temporal=build(collect(s.temporal,"wood",4),id,{wood:4});return {...s,temporal,inventories:{...s.inventories,[era]:inv},objective:"beacon"}}
export function activateBeacon(s){if(s.objective!=="beacon")throw Error("Construis d'abord un abri");return {...s,temporal:unlock(s.temporal,"jurassic"),objective:"jump"}}
export function travel(s,era){const temporal=jump(s.temporal,era);return {...s,temporal,inventories:{...s.inventories,[era]:s.inventories[era]??inventory()},objective:era==="permian"?s.objective:"explore"}}
