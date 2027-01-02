import {heightAt} from "./terrain.mjs";
import {HALF,WATER} from "./layouts.mjs";
export function createNodes(era,count=36){return Array.from({length:count},(_,i)=>({id:era+":tree:"+i,x:Math.sin(i*17.1)*25,z:Math.cos(i*11.3)*25,stock:8,max:8,regrow:0}))}
export function harvest(nodes,id){const n=structuredClone(nodes),node=n.find(x=>x.id===id);if(!node||node.stock<=0)throw Error("Ressource épuisée");node.stock--;node.regrow=0;return n}
export function advanceNodes(nodes,dt){if(!Number.isFinite(dt)||dt<0)throw Error("Invalid time");return nodes.map(n=>{if(n.stock>=n.max)return n;const elapsed=n.regrow+dt,units=Math.min(n.max-n.stock,Math.floor(elapsed/60));return {...n,stock:n.stock+units,regrow:n.stock+units===n.max?0:elapsed-units*60}})}
export function createAnimal(id,species,x,z){return {id,species,x,z,hunger:20,energy:100,health:100,mode:"wander",heading:0}}
export function advanceAnimal(a,dt,player,era,crouched=false){if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid timestep");const n={...a};const dx=a.x-player.x,dz=a.z-player.z,d=Math.hypot(dx,dz);n.hunger=Math.min(100,a.hunger+dt*.1);n.mode=d<(crouched?1.5:5)?"flee":n.energy<15?"rest":"wander";if(n.mode==="flee"){n.heading=Math.atan2(dz,dx);n.energy=Math.max(0,n.energy-dt*3)}else if(n.mode==="rest"){n.energy=Math.min(100,n.energy+dt*5);return n}else{n.heading+=dt*.15;n.energy=Math.max(0,n.energy-dt*.2)}const speed=n.mode==="flee"?3:1;
  const x=Math.max(-HALF,Math.min(HALF,n.x+Math.cos(n.heading)*speed*dt)),z=Math.max(-HALF,Math.min(HALF,n.z+Math.sin(n.heading)*speed*dt));
  // Keep to dry ground when an era is given; turn along the bank instead of walking in.
  if(era&&heightAt(x,z,era)<WATER){n.heading+=1.3;return n}
  n.x=x;n.z=z;return n}
