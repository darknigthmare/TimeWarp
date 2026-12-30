import {tickColonies} from "./progression.mjs";
import {createState,unlock,jump,collect,build} from "./temporal.mjs";
import {createSurvivor,tick} from "./survival.mjs";
import {inventory,add,craft,useTool} from "./crafting.mjs";
export function newSession(){return {version:1,temporal:createState(),survivor:createSurvivor(),inventories:{permian:inventory()},objective:"gather",colonies:{}}}
export function step(s,dt,conditions){return tickColonies({...s,survivor:tick(s.survivor,dt,conditions)},dt)}
export function gather(s,id,count=1){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:add(s.inventories[era],id,count)}}}
export function fabricate(s,id,uid){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:craft(s.inventories[era],id,uid)}}}
export function wear(s,uid,amount){const era=s.temporal.active;return {...s,inventories:{...s.inventories,[era]:useTool(s.inventories[era],uid,amount)}}}
export function shelter(s,id){const era=s.temporal.active,inv=structuredClone(s.inventories[era]);if((inv.counts.wood??0)<4)throw Error("Need four wood");inv.counts.wood-=4;const temporal=build(collect(s.temporal,"wood",4),id,{wood:4});return {...s,temporal,inventories:{...s.inventories,[era]:inv},objective:"beacon"}}
export function activateBeacon(s){if(s.objective!=="beacon")throw Error("Build shelter first");return {...s,temporal:unlock(s.temporal,"jurassic"),objective:"jump"}}
export function travel(s,era){const temporal=jump(s.temporal,era);return {...s,temporal,inventories:{...s.inventories,[era]:s.inventories[era]??inventory()},objective:era==="permian"?s.objective:"explore"}}
export function serialize(s){return JSON.stringify(s)}
export function restore(raw){const s=JSON.parse(raw);if(s?.version!==1||s.temporal?.version!==1||!s.temporal.unlocked?.includes(s.temporal.active)||!s.inventories?.[s.temporal.active]||!s.survivor)throw Error("Invalid save");return s}
