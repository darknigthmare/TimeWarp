export const items=Object.freeze({wood:{mass:1},stone:{mass:2},fiber:{mass:.1},axe:{mass:2},spear:{mass:1.5},torch:{mass:.5},water:{mass:1},food:{mass:.5}});
export const recipes=Object.freeze({axe:{wood:2,stone:2,fiber:1},spear:{wood:2,stone:1},torch:{wood:1,fiber:2}});
export const TOOLS=Object.freeze(["axe","spear","torch"]);
export function inventory(capacity=30){
  if(!Number.isFinite(capacity)||capacity<=0)throw Error("Capacité invalide");
  return {capacity,counts:{},tools:[]};
}
export function mass(s){
  return Object.entries(s.counts).reduce((a,[k,v])=>a+items[k].mass*v,0)+s.tools.reduce((a,t)=>a+items[t.kind].mass,0);
}
export function add(s,id,count=1){
  if(!Object.hasOwn(items,id)||!Number.isSafeInteger(count)||count<=0||TOOLS.includes(id))throw Error("Objet invalide");
  const n=structuredClone(s);n.counts[id]=(n.counts[id]??0)+count;
  if(mass(n)>n.capacity)throw Error("Sac trop lourd");
  return n;
}
export function spend(s,cost){
  const n=structuredClone(s);
  for(const [k,v] of Object.entries(cost)){
    if((n.counts[k]??0)<v)throw Error("Il manque : "+Object.entries(cost).map(([id,c])=>`${c} ${{wood:"bois",stone:"pierre",fiber:"fibres",food:"nourriture",water:"eau"}[id]}`).join(", "));
    n.counts[k]-=v;
  }
  return n;
}
export function craft(s,id,uid){
  if(!Object.hasOwn(recipes,id)||typeof uid!=="string"||!uid||s.tools.some(t=>t.id===uid))throw Error("Recette ou identifiant invalide");
  const n=spend(s,recipes[id]);
  n.tools.push({id:uid,kind:id,durability:100});
  if(mass(n)>n.capacity)throw Error("Sac trop lourd");
  return n;
}
export function useTool(s,uid,wear=10){
  if(!Number.isFinite(wear)||wear<=0)throw Error("Usure invalide");
  const n=structuredClone(s),t=n.tools.find(t=>t.id===uid);
  if(!t||t.durability<=0)throw Error("Outil cassé ou absent");
  t.durability=Math.max(0,t.durability-wear);
  return n;
}
export const toolOf=(s,kind)=>s.tools.find(t=>t.kind===kind&&t.durability>0)??null;
// Gameplay wear: a broken tool leaves the bag so it no longer weighs anything.
export function wearTool(s,uid,wear){
  const n=useTool(s,uid,wear);
  return {...n,tools:n.tools.filter(t=>t.durability>0)};
}
