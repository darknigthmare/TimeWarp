const clamp=(v)=>Math.max(0,Math.min(100,v));
export function createSurvivor(){return {health:100,hunger:100,thirst:100,stamina:100,oxygen:100}}
export function tick(s,dt,{sprinting=false,underwater=false}={}){if(!Number.isFinite(dt)||dt<0||dt>1)throw Error("Invalid step");const n={...s};n.hunger=clamp(s.hunger-dt*.06);n.thirst=clamp(s.thirst-dt*(sprinting?.3:.12));n.stamina=clamp(s.stamina+dt*(sprinting?-12:8));n.oxygen=clamp(s.oxygen+dt*(underwater?-8:20));n.health=clamp(s.health-dt*((n.hunger===0?1:0)+(n.thirst===0?2:0)+(n.oxygen===0?10:0)));return n}
export function consume(s,item){if(item==="water")return {...s,thirst:clamp(s.thirst+35)};if(item==="food")return {...s,hunger:clamp(s.hunger+30)};throw Error("Unknown consumable")}
