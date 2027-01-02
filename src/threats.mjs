// Predators: readable intent first (growl, stare), then a charge. Fire, shelter and torches are answers.
import {heightAt} from "./terrain.mjs";
import {WATER,HALF} from "./layouts.mjs";
export const PREDATORS=Object.freeze({
  dimetrodon:{name:"Dimétrodon",hp:70,sight:19,speed:5.4,bite:16,reach:2.2,telegraph:2.2,leash:46},
  theropod:{name:"Théropode",hp:70,sight:23,speed:6.3,bite:18,reach:2.3,telegraph:1.8,leash:52},
  apex:{name:"Grand théropode",hp:200,sight:27,speed:6.6,bite:34,reach:3,telegraph:2.6,leash:50,apex:true},
  wolf:{name:"Loup",hp:40,sight:24,speed:6.5,bite:10,reach:1.9,telegraph:1.6,leash:60},
  boar:{name:"Sanglier",hp:80,sight:14,speed:6.2,bite:15,reach:2,telegraph:1.6,leash:30}
});
export const TORCH_RANGE=7,RESPAWN=240;
export function createPredator(id,kind,x,z){
  return {id,kind,x,z,home:{x,z},hp:PREDATORS[kind].hp,mode:"patrol",timer:0,cooldown:0,heading:0};
}
function walk(p,era,heading,step){
  const x=Math.max(-HALF,Math.min(HALF,p.x+Math.cos(heading)*step)),z=Math.max(-HALF,Math.min(HALF,p.z+Math.sin(heading)*step));
  p.heading=heading;
  if(heightAt(x,z,era)<WATER-.5)return false;
  p.x=x;p.z=z;return true;
}
// ctx: {era, player:{x,z,crouched,sprinting,swimming}, safe, torch, night, dead}
export function advancePredator(a,dt,ctx){
  if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid timestep");
  const spec=PREDATORS[a.kind],p={...a,timer:Math.max(0,a.timer-dt),cooldown:Math.max(0,a.cooldown-dt)},events=[];
  if(p.mode==="dead"){
    if(p.timer<=0&&!spec.apex)return {predator:{...createPredator(p.id,p.kind,p.home.x,p.home.z)},events};
    return {predator:p,events};
  }
  const pl=ctx.player,dx=pl.x-p.x,dz=pl.z-p.z,d=Math.hypot(dx,dz),toward=Math.atan2(dz,dx);
  const homeDist=Math.hypot(p.home.x-p.x,p.home.z-p.z),toHome=Math.atan2(p.home.z-p.z,p.home.x-p.x);
  const notice=spec.sight*(pl.crouched?.5:pl.sprinting?1.35:1)*(ctx.night?1.2:1);
  const unreachable=ctx.safe||ctx.dead||pl.swimming;
  const go=(mode,timer=0,cooldown=p.cooldown)=>{p.mode=mode;p.timer=timer;p.cooldown=cooldown};
  if(p.mode==="patrol"){
    if(!unreachable&&p.cooldown<=0&&d<notice){go("stalk",spec.telegraph);events.push({type:"growl",id:p.id,kind:p.kind,x:p.x,z:p.z})}
    else if(homeDist>9)walk(p,ctx.era,toHome,1.6*dt);
    else if(!walk(p,ctx.era,p.heading+dt*.35,1.1*dt))p.heading+=2;
  }else if(p.mode==="stalk"){
    p.heading=toward;
    if(unreachable||d>notice*1.7)go("retreat",3,6);
    else if(ctx.torch){
      // Circles at the edge of the light, then gives up.
      if(d<TORCH_RANGE+1)walk(p,ctx.era,toward+Math.PI,3*dt);
      p.heading=toward;
      if(p.timer<=0&&(p.held=(p.held??0)+dt)>4){p.held=0;go("retreat",4,14)}
    }else if(d>9)walk(p,ctx.era,toward,2.4*dt);
    if(p.mode==="stalk"&&!ctx.torch&&p.timer<=0){go("charge",5);events.push({type:"charge",id:p.id,kind:p.kind,x:p.x,z:p.z})}
  }else if(p.mode==="charge"){
    if(unreachable||ctx.torch&&d<TORCH_RANGE)go("retreat",3,8);
    else if(d<spec.reach){events.push({type:"bite",id:p.id,kind:p.kind,damage:spec.bite,x:p.x,z:p.z});go("recover",2.6)}
    else if(p.timer<=0||homeDist>spec.leash)go("retreat",4,9);
    else if(!walk(p,ctx.era,toward,Math.min(spec.speed*dt,Math.max(0,d-spec.reach*.8))))go("retreat",3,6);
  }else if(p.mode==="recover"){
    if(d<6)walk(p,ctx.era,toward+Math.PI,1.5*dt);
    p.heading=toward;
    if(p.timer<=0)go("stalk",spec.telegraph*.7);
  }else if(p.mode==="retreat"){
    walk(p,ctx.era,homeDist>4?toHome:toward+Math.PI,4*dt);
    if(p.timer<=0)go("patrol",0);
  }
  return {predator:p,events};
}
export function hurtPredator(p,damage){
  if(p.mode==="dead")return p;
  const hp=p.hp-damage;
  return hp<=0?{...p,hp:0,mode:"dead",timer:RESPAWN}:{...p,hp,mode:"recover",timer:1.1};
}
