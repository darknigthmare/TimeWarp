import {createNodes,harvest} from "./ecosystem.mjs";
import {gather} from "./session.mjs";
export const RESOURCE_LABELS=Object.freeze({wood:"Bois",stone:"Pierre",fiber:"Fibres",food:"Nourriture",water:"Eau"});
// Stable locations around the arrival sector; not claims of historical flora.
export function initializeResources(era,previous) {
  const base=(previous??createNodes(era)).map(n=>({...n,kind:n.kind??"wood"}));
  const result=[...base];
  for(const [kind,x,z] of [["wood",0,8],["stone",-4,5],["fiber",3,6],["food",3,10],["water",-3,10],["wood",-5,10],["food",11,4],["stone",-10,0]]) {
    const id=era+":local:"+kind+":"+x+":"+z;
    if(!result.some(n=>n.id===id))result.push({id,kind,x,z,stock:8,max:8,regrow:0});
  }
  return result;
}
export function harvestLocal(s,id) {
  const era=s.temporal.active,eco=s.ecosystems?.[era],node=eco?.nodes.find(n=>n.id===id);
  if(!node)throw Error("Ressource inconnue");
  const nodes=harvest(eco.nodes,id);
  const next=gather(s,node.kind??"wood");
  return {...next,ecosystems:{...s.ecosystems,[era]:{...eco,nodes}}};
}
