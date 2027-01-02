const clamp=v=>Math.max(0,Math.min(100,v));
export function createSurvivor(){return {health:100,hunger:100,thirst:100,stamina:100,oxygen:100,warmth:100}}
export function tick(s,dt,{sprinting=false,underwater=false,warmth=0}={}){
  if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid step");
  const n={...s};
  n.hunger=clamp(s.hunger-dt*.09);
  n.thirst=clamp(s.thirst-dt*(sprinting?.3:.14));
  n.stamina=clamp(s.stamina+dt*(sprinting?-12:8));
  n.oxygen=clamp(s.oxygen+dt*(underwater?-8:20));
  n.warmth=clamp((s.warmth??100)+dt*warmth);
  const harm=(n.hunger===0?1:0)+(n.thirst===0?2:0)+(n.oxygen===0?10:0)+(n.warmth===0?3:0);
  const rested=!harm&&n.hunger>35&&n.thirst>35&&n.warmth>35;
  n.health=clamp(s.health+dt*(harm?-harm:rested&&s.health>0?.7:0));
  return n;
}
export function consume(s,item){
  if(item==="water")return {...s,thirst:clamp(s.thirst+35)};
  if(item==="food")return {...s,hunger:clamp(s.hunger+30),health:clamp(s.health+6)};
  throw Error("Unknown consumable");
}
