import {harvest} from "./ecosystem.mjs";
import {add,mass,items,wearTool,toolOf} from "./crafting.mjs";
import {layoutOf,rng,seedOf,WATER,LAYOUT_VERSION} from "./layouts.mjs";
import {heightAt} from "./terrain.mjs";
import {scenery} from "./scenery.mjs";
export const RESOURCE_LABELS=Object.freeze({wood:"Bois",stone:"Pierre",fiber:"Fibres",food:"Nourriture",water:"Eau"});
// Echoes add nodes: a berge sown in the Permian feeds a grove near the Jurassic camp.
const GROVE=[["food",-86,104],["food",-82,100],["fiber",-88,110],["food",-90,114],["fiber",-80,106]];
function place(era){
  const l=layoutOf(era),r=rng(seedOf(era+":nodes")),out=[],solid=scenery(era);
  const avoid=[...l.sites,...l.deeds,l.camp,l.spawn];
  for(const [kind,cx,cz,radius,count] of l.resources)for(let i=0;i<count;i++){
    let best=null;
    for(let t=0;t<60&&!best;t++){
      const a=r()*6.283,d=Math.sqrt(r())*radius*(1+t/60),x=cx+Math.cos(a)*d,z=cz+Math.sin(a)*d,h=heightAt(x,z,era);
      if(h<(kind==="water"?WATER-.5:WATER+.05)||kind==="water"&&t<40&&h>WATER+1)continue;
      if(avoid.some(p=>Math.hypot(p.x-x,p.z-z)<5.5)||out.some(n=>Math.hypot(n.x-x,n.z-z)<2.4))continue;
      if(solid.some(o=>Math.hypot(o.x-x,o.z-z)<o.radius+1))continue;
      best={x:Math.round(x*10)/10,z:Math.round(z*10)/10};
    }
    if(best)out.push({id:`${era}:${LAYOUT_VERSION}:${kind}:${out.length}`,...best,stock:8,max:8,regrow:0,kind});
  }
  return out;
}
const placed=new Map();
export function initializeResources(era,previous,echoes=[]){
  if(!placed.has(era))placed.set(era,place(era));
  const extra=era==="jurassic"&&echoes.includes("seeded-marsh")
    ?GROVE.map(([kind,x,z],i)=>({id:`${era}:echo:${i}`,x,z,stock:8,max:8,regrow:0,kind})):[];
  const old=new Map((previous??[]).map(n=>[n.id,n]));
  return [...placed.get(era),...extra].map(n=>({...n,...(old.has(n.id)?{stock:old.get(n.id).stock,regrow:old.get(n.id).regrow}:{})}));
}
export function harvestLocal(s,id){
  const era=s.temporal.active,eco=s.ecosystems?.[era],node=eco?.nodes.find(n=>n.id===id);
  if(!node)throw Error("Ressource inconnue");
  let inv=s.inventories[era],axe=node.kind==="wood"?toolOf(inv,"axe"):null;
  const count=axe&&node.stock>1&&mass(inv)+2*items.wood.mass<=inv.capacity?2:1;
  inv=add(inv,node.kind,count);
  let nodes=eco.nodes;
  for(let i=0;i<count;i++)nodes=harvest(nodes,id);
  if(count===2)inv=wearTool(inv,axe.id,4);
  return {...s,inventories:{...s.inventories,[era]:inv},ecosystems:{...s.ecosystems,[era]:{...eco,nodes}}};
}
