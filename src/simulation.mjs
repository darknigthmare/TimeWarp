// The whole game without a renderer: the browser draws it, the headless playtest plays it.
import {layoutOf,WATER} from "./layouts.mjs";
import {heightAt,moveBody} from "./terrain.mjs";
import {scenery} from "./scenery.mjs";
import {advanceNodes,createAnimal,advanceAnimal} from "./ecosystem.mjs";
import {initializeResources,harvestLocal,RESOURCE_LABELS} from "./world-resources.mjs";
import {step,shelter,travel,fabricate} from "./session.mjs";
import {CAMPAIGN_ERAS,ERA_NAMES,repairNext,eatDrink,useSite,useDeed,nextSite,campaignComplete} from "./progression.mjs";
import {HUMAN_ERAS} from "./civilization.mjs";
import {spend,add,toolOf,wearTool,items} from "./crafting.mjs";
import {ambient,warmthRate,isNight} from "./climate.mjs";
import {createPredator,advancePredator,hurtPredator,PREDATORS} from "./threats.mjs";
import {companion,feed,equip,mount,dismount} from "./taming.mjs";
import {hasEcho,leaveTrace,jumpWound} from "./legacy.mjs";

export const CAMP_RADIUS=9,REACH=3.4,SITE_REACH=5,STRIKE_REACH=3.8,FIRE_RADIUS=5.5,FIRE_SECONDS=240,MAX_FIRES=3;
const SADDLE={slot:"saddle",tier:1,gaits:["quadruped"],minMass:200};
const TOOL_NAMES={axe:"Hache",spear:"Lance",torch:"Torche"};
export const eraOf=s=>s.temporal.active;
export const bag=s=>s.inventories[eraOf(s)];
export const hasShelter=(s,era=eraOf(s))=>!!s.temporal.worlds[era]?.buildings.length;
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const closest=(list,p,max)=>list.reduce((b,o)=>{const d=dist(o,p);return d<=max&&(!b||d<b.d)?{o,d}:b},null)?.o??null;
const withBag=(s,inv)=>({...s,inventories:{...s.inventories,[eraOf(s)]:inv}});
const withEco=(s,eco)=>({...s,ecosystems:{...s.ecosystems,[eraOf(s)]:{...s.ecosystems[eraOf(s)],...eco}}});

export function enterEra(s){
  const era=eraOf(s),l=layoutOf(era),old=s.ecosystems?.[era];
  const pets=(old?.animals??[]).filter(a=>a.pet);
  const wild=old?.animals?.filter(a=>!a.pet)??[];
  const herd=l.prey.spots.map(([x,z],i)=>wild.find(a=>a.id===`${era}:prey:${i}`)??
    (pets.some(a=>a.id===`${era}:prey:${i}`)?null:createAnimal(`${era}:prey:${i}`,l.prey.species,x,z))).filter(Boolean);
  const pack=[...l.predators,...(era==="ice-age"&&hasEcho(s,"apex-slain")?[["wolf",-8,-22],["wolf",24,-4]]:[])];
  const predators=pack.map(([kind,x,z],i)=>old?.predators?.find(p=>p.id===`${era}:pred:${i}`)??createPredator(`${era}:pred:${i}`,kind,x,z));
  return {...s,ecosystems:{...s.ecosystems,[era]:{nodes:initializeResources(era,old?.nodes,s.echoes),
    animals:[...pets.map(a=>a.pet.mounted?{...a,pet:dismount(a.pet)}:a),...herd],predators}}};
}
export function spawnBody(s,atCamp=false){
  const l=layoutOf(eraOf(s)),x=atCamp?l.camp.x-4:l.spawn.x,z=atCamp?l.camp.z+1:l.spawn.z;
  return {x,z,y:heightAt(x,z,eraOf(s))+1.7,vy:0,yaw:l.spawn.yaw,mountedId:null};
}
export function solids(s){
  const era=eraOf(s),l=layoutOf(era),list=scenery(era);
  return hasShelter(s)?[...list,{x:l.camp.x,z:l.camp.z,radius:1.9}]:list;
}
export const firesOf=s=>s.fires?.[eraOf(s)]??[];
export function refugesOf(s){
  const l=layoutOf(eraOf(s));
  return l.refuges.filter(r=>!r.echo||hasEcho(s,r.echo));
}
export function sheltered(s,p){
  const l=layoutOf(eraOf(s));
  return hasShelter(s)&&dist(l.camp,p)<6||firesOf(s).some(f=>dist(f,p)<FIRE_RADIUS)||refugesOf(s).some(r=>dist(r,p)<r.r);
}
export const atAnchor=(s,p)=>{
  const l=layoutOf(eraOf(s)),last=l.sites.at(-1);
  return dist(l.camp,p)<CAMP_RADIUS||dist(last,p)<8;
};
export function pointsOfInterest(s){
  const era=eraOf(s),l=layoutOf(era),site=nextSite(s);
  return {site,deeds:l.deeds.filter(d=>!hasEcho(s,d.id))};
}
export function temperature(s){return ambient(eraOf(s),s.clock)}

// What E would do here; also drives the on-screen prompt.
export function focus(s,body){
  const {site,deeds}=pointsOfInterest(s),eco=s.ecosystems[eraOf(s)];
  if(site&&dist(site,body)<SITE_REACH)return {type:"site",target:site};
  const deed=closest(deeds,body,SITE_REACH);
  if(deed)return {type:"deed",target:deed};
  const node=closest(eco.nodes.filter(n=>n.stock>0),body,REACH);
  return node?{type:"node",target:node}:null;
}
export const nearbyAnimal=(s,body)=>closest(s.ecosystems[eraOf(s)].animals.filter(a=>a.id!==body.mountedId),body,4.5);

// input: {x,z,sprint,crouch,jump} with x/z a world-space direction.
export function advance(s,body,input,dt){
  const era=eraOf(s),events=[],moving=Math.hypot(input.x,input.z)>.01;
  if(s.survivor.health<=0)return {state:s,body,events};
  const sprinting=!!input.sprint&&moving&&s.survivor.stamina>0;
  let b=moveBody(body,{...input,sprint:sprinting,mounted:!!body.mountedId},dt,{era,obstacles:solids(s)});
  const safe=sheltered(s,b);
  let n={...s,clock:s.clock+dt,played:s.played+dt};
  if(n.torch){
    const t=bag(n).tools.find(t=>t.id===n.torch);
    if(!t||b.swimming)n.torch=null;
    else{
      n=withBag(n,wearTool(bag(n),t.id,dt*.8));
      if(!bag(n).tools.some(x=>x.id===t.id)){n.torch=null;events.push({type:"notice",text:"La torche s'éteint"})}
    }
  }
  const fires=firesOf(n).map(f=>({...f,fuel:f.fuel-dt})).filter(f=>f.fuel>0);
  if(fires.length||firesOf(n).length)n.fires={...n.fires,[era]:fires};
  const wasCold=n.survivor.warmth;
  n=step(n,dt,{sprinting:sprinting&&!b.mountedId,underwater:b.underwater,
    warmth:warmthRate(ambient(era,n.clock),{wet:b.wet,heated:safe&&!b.wet,torch:!!n.torch})});
  if(wasCold>=30&&n.survivor.warmth<30)events.push({type:"notice",text:"Tu gèles : feu (X), abri ou torche"});

  const eco=n.ecosystems[era],predators=[];
  const ctx={era,player:{x:b.x,z:b.z,crouched:!!input.crouch,sprinting,swimming:b.swimming},safe,torch:!!n.torch,night:isNight(n.clock)};
  for(const p of eco.predators){
    const r=advancePredator(p,dt,ctx);
    predators.push(r.predator);
    for(const e of r.events){
      events.push(e);
      if(e.type==="bite")n={...n,survivor:{...n.survivor,health:Math.max(0,n.survivor.health-e.damage*(b.mountedId?.5:1))}};
    }
  }
  const animals=eco.animals.map(a=>{
    if(a.id===b.mountedId)return {...a,x:b.x,z:b.z,heading:-(b.yaw??0)+Math.PI*1.5};
    if(!a.pet?.tamed)return advanceAnimal(a,dt,b,era,!!input.crouch&&!b.mountedId);
    const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
    if(a.command!=="follow"||d<3.2)return a;
    const go=Math.min(d-3.2,5.5*dt);
    return {...a,x:a.x+dx/d*go,z:a.z+dz/d*go,heading:Math.atan2(dz,dx)};
  });
  n=withEco(n,{predators,animals,nodes:advanceNodes(eco.nodes,dt)});
  if(n.survivor.health<=0)events.push({type:"death"});
  return {state:n,body:b,events};
}
// EVA brings the survivor back to camp: half the loose materials stay behind, tools are kept.
export function recover(s){
  const inv=structuredClone(bag(s));
  for(const k of Object.keys(inv.counts))inv.counts[k]=Math.ceil(inv.counts[k]/2);
  let n=withBag(s,inv);
  const eco=n.ecosystems[eraOf(n)];
  n=withEco(n,{animals:eco.animals.map(a=>a.pet?.mounted?{...a,pet:dismount(a.pet)}:a),
    predators:eco.predators.map(p=>p.mode==="dead"?p:{...p,x:p.home.x,z:p.home.z,mode:"patrol",timer:0,cooldown:10})});
  n={...n,torch:null,deaths:(n.deaths??0)+1,divergence:Math.min(100,n.divergence+3),
    survivor:{health:60,hunger:Math.max(45,n.survivor.hunger),thirst:Math.max(45,n.survivor.thirst),stamina:100,oxygen:100,warmth:80}};
  return {state:n,body:spawnBody(n,hasShelter(n))};
}
function strike(s,body){
  const spear=toolOf(bag(s),"spear");
  if(!spear)throw Error("Il te faut une lance (2)");
  const eco=s.ecosystems[eraOf(s)],fx=-Math.sin(body.yaw??0),fz=-Math.cos(body.yaw??0);
  const ahead=o=>{const d=dist(o,body);return d<STRIKE_REACH&&(d<1||((o.x-body.x)*fx+(o.z-body.z)*fz)/d>.55)};
  const p=closest(eco.predators.filter(p=>p.mode!=="dead"&&ahead(p)),body,STRIKE_REACH);
  const a=p?null:closest(eco.animals.filter(a=>!a.pet&&ahead(a)),body,STRIKE_REACH);
  if(!p&&!a)return {state:s,body,events:[{type:"swing"}]};
  let n=withBag(s,wearTool(bag(s),spear.id,8));
  const events=[{type:"hit",x:(p??a).x,z:(p??a).z}];
  const loot=food=>{
    let got=0;
    for(let i=0;i<food;i++)try{n=withBag(n,add(bag(n),"food",1));got++}catch{break}
    return got<food?`Nourriture +${got} (sac plein)`:`Nourriture +${got}`;
  };
  if(p){
    const hurt=hurtPredator(p,34);
    n=withEco(n,{predators:eco.predators.map(q=>q.id===p.id?hurt:q)});
    if(hurt.mode==="dead"){
      events.push({type:"kill",kind:p.kind},{type:"notice",text:PREDATORS[p.kind].name+" abattu · "+loot(3)});
      if(PREDATORS[p.kind].apex&&!hasEcho(n,"apex-slain")){n=leaveTrace(n,"apex-slain");events.push({type:"echo",id:"apex-slain"})}
    }
  }else{
    const health=a.health-50;
    n=withEco(n,{animals:health>0?eco.animals.map(x=>x.id===a.id?{...a,health}:x):eco.animals.filter(x=>x.id!==a.id)});
    if(health<=0)events.push({type:"notice",text:"Chasse réussie · "+loot(4)});
  }
  return {state:n,body,events};
}
function warp(s,body,direction){
  if(body.mountedId)throw Error("Descends de ta monture avant le saut");
  const next=CAMPAIGN_ERAS[CAMPAIGN_ERAS.indexOf(eraOf(s))+direction];
  if(!next)throw Error(direction>0?"Aucun saut au-delà dans cette version":"Aucune époque plus ancienne");
  if(!atAnchor(s,body))throw Error("Le saut s'ouvre au camp ou au lieu de l'objectif");
  const ready=direction>0?repairNext(s):s;
  if(!ready.temporal.unlocked.includes(next))throw Error("Destination verrouillée");
  const wound=jumpWound(ready);
  let n=travel({...ready,torch:null},next);
  n={...n,survivor:{...n.survivor,health:Math.max(20,Math.min(n.survivor.health,n.survivor.health-wound))}};
  n=enterEra(n);
  return {state:n,body:spawnBody(n),events:[{type:"travel",era:next},
    {type:"notice",text:"Arrivée : "+ERA_NAMES[next]+(wound?` · saut instable, −${wound} santé`:"")}]};
}
const uid=kind=>kind+"-"+globalThis.crypto.randomUUID();
export function act(s,body,action){
  if(s.survivor.health<=0)throw Error("EVA te cherche encore…");
  const era=eraOf(s),l=layoutOf(era),say=(state,text,...events)=>({state,body,events:[...(text?[{type:"notice",text}]:[]),...events]});
  const atCamp=dist(l.camp,body)<CAMP_RADIUS;
  switch(action){
    case "use":{
      const f=focus(s,body);
      if(!f)throw Error("Rien à portée");
      if(f.type==="node"){
        const before=bag(s),n=harvestLocal(s,f.target.id),kind=f.target.kind;
        const broke=before.tools.some(t=>t.kind==="axe")&&!bag(n).tools.some(t=>t.kind==="axe");
        return say(n,`${RESOURCE_LABELS[kind]} +${bag(n).counts[kind]-(before.counts[kind]??0)}${broke?" · la hache casse":""}`,{type:"gather",kind,id:f.target.id});
      }
      if(body.mountedId)throw Error("Descends d'abord de ta monture");
      if(f.type==="deed")return say(useDeed(s,f.target.id),null,{type:"echo",id:f.target.id});
      let n=useSite(s,f.target.id);
      if(f.target.id==="crate"){
        let inv=bag(n);
        // Supplies never overflow: whatever does not fit is simply left in the crate.
        for(const [k,c] of [["food",2],["water",2],["fiber",3]])try{inv=add(inv,k,c)}catch{/* bag full */}
        if(!inv.tools.some(t=>t.id==="aion-axe"))inv={...inv,tools:[...inv.tools,{id:"aion-axe",kind:"axe",durability:24},{id:"aion-torch",kind:"torch",durability:60}]};
        n=withBag(n,inv);
      }
      return say(n,null,{type:"site",id:f.target.id,eva:f.target.eva},...(campaignComplete(n)?[{type:"finale"}]:[]));
    }
    case "build":
      if(body.mountedId)throw Error("Descends avant de construire");
      if(!atCamp)throw Error("Construis l'abri sur l'emplacement du camp");
      return say(shelter(s,"first-shelter"),"Abri construit",{type:"build"});
    case "fire":{
      if(inWater(body,era))throw Error("Trop humide pour un feu");
      if(firesOf(s).length>=MAX_FIRES)throw Error(`${MAX_FIRES} feux au plus`);
      const x=body.x-Math.sin(body.yaw??0)*2,z=body.z-Math.cos(body.yaw??0)*2;
      return say({...withBag(s,spend(bag(s),{wood:3})),fires:{...s.fires,[era]:[...firesOf(s),{x,z,fuel:FIRE_SECONDS}]}},"Feu allumé",{type:"fire"});
    }
    case "torch":{
      if(s.torch)return say({...s,torch:null},"Torche éteinte");
      if(body.swimming)throw Error("Impossible dans l'eau");
      const t=toolOf(bag(s),"torch");
      if(!t)throw Error("Fabrique une torche (3)");
      return say({...s,torch:t.id},"Torche allumée",{type:"fire"});
    }
    case "axe":case "spear":
      return say(fabricate(s,action,uid(action)),TOOL_NAMES[action]+" fabriquée",{type:"craft"});
    case "make-torch":return say(fabricate(s,"torch",uid("torch")),"Torche fabriquée",{type:"craft"});
    case "strike":return strike(s,body);
    case "drop":{
      // Sets down the heaviest load so that a full bag is never a dead end.
      const c=bag(s).counts,kind=Object.keys(c).filter(k=>c[k]>0).sort((a,b)=>c[b]*items[b].mass-c[a]*items[a].mass)[0];
      if(!kind)throw Error("Le sac est vide");
      const n=Math.min(5,c[kind]);
      return say(withBag(s,spend(bag(s),{[kind]:n})),`${RESOURCE_LABELS[kind]} −${n}, laissé sur place`);
    }
    case "eat":return say(eatDrink(s,"food"),"Tu manges",{type:"consume"});
    case "drink":return say(eatDrink(s,"water"),"Tu bois",{type:"consume"});
    case "forward":return warp(s,body,1);
    case "back":return warp(s,body,-1);
    case "feed":{
      const a=nearbyAnimal(s,body);
      if(!a)throw Error("Approche-toi accroupi d'un herbivore (C)");
      const inv=spend(bag(s),{fiber:1}),pet=feed(a.pet??companion(a.id,{diet:"herbivore",gait:"quadruped"},1000),"herbivore",2);
      return say(withEco(withBag(s,inv),{animals:s.ecosystems[era].animals.map(x=>x.id===a.id?{...a,pet}:x)}),
        pet.tamed?"Il te suit désormais (O : ordre, M : monter)":`Confiance ${pet.trust} / 80`);
    }
    case "mount":{
      const animals=s.ecosystems[era].animals;
      if(body.mountedId)return {state:withEco(s,{animals:animals.map(a=>a.id===body.mountedId?{...a,pet:dismount(a.pet)}:a)}),
        body:{...body,mountedId:null},events:[{type:"notice",text:"À pied"}]};
      const a=nearbyAnimal(s,body);
      if(!a?.pet?.tamed)throw Error("Créature non apprivoisée");
      let n=s,pet=a.pet;
      if(!pet.equipment.some(e=>e.slot==="saddle")){n=withBag(s,spend(bag(s),{fiber:4}));pet=equip(pet,SADDLE,1)}
      pet=mount(pet,80);
      return {state:withEco(n,{animals:animals.map(x=>x.id===a.id?{...a,pet}:x)}),body:{...body,x:a.x,z:a.z,mountedId:a.id},events:[{type:"notice",text:"En selle"}]};
    }
    case "order":{
      const a=nearbyAnimal(s,body);
      if(!a?.pet?.tamed)throw Error("Approche un compagnon");
      const command=a.command==="follow"?"stay":"follow";
      return say(withEco(s,{animals:s.ecosystems[era].animals.map(x=>x.id===a.id?{...a,command}:x)}),command==="follow"?"Compagnon : suis-moi":"Compagnon : attends");
    }
    case "camp":
      if(!HUMAN_ERAS.includes(era)||!atCamp)throw Error("Rejoins le camp d'une époque humaine");
      if(body.mountedId)throw Error("Descends avant de gérer le camp");
      return say(s,null,{type:"camp"});
    default:throw Error("Action inconnue");
  }
}
const inWater=(body,era)=>body.swimming||heightAt(body.x,body.z,era)<WATER+.1;
export function objective(s){
  const era=eraOf(s),l=layoutOf(era),site=nextSite(s),camp={x:l.camp.x,z:l.camp.z,label:"Camp"};
  if(campaignComplete(s))return {text:"La balise est ancrée. Le monde t'appartient : explore ou reviens en arrière (R).",target:null};
  if(era==="permian"&&site?.id==="crate")return {text:"Ouvre la caisse de survie",target:site};
  if(!hasShelter(s))return {text:"Construis un abri : 4 bois, puis B à l'emplacement du camp",target:camp};
  if(era==="neolithic"&&site?.id==="circle"&&(s.colonies?.neolithic?.residents.length??0)<2)
    return {text:"Fonde le village et accueille 2 habitants (V au camp)",target:camp};
  if(site)return {text:`${site.verb} : ${site.label}`+(site.cost?" · "+Object.entries(site.cost).map(([k,v])=>`${v} ${RESOURCE_LABELS[k].toLowerCase()}`).join(", "):"")+(site.lit?" · torche allumée":""),target:site};
  if(CAMPAIGN_ERAS.some(e=>s.temporal.unlocked.includes(e)&&CAMPAIGN_ERAS.indexOf(e)>CAMPAIGN_ERAS.indexOf(era)))return {text:"Époque revisitée : reviens quand tu veux (T)",target:camp};
  if(era==="ice-age"&&!(s.colonies?.["ice-age"]?.residents.length))return {text:"Fonde un camp et recrute quelqu'un (V)",target:camp};
  const need=era==="jurassic"?" avec 2 pierres":era==="ice-age"?" avec 2 nourriture":"";
  return {text:`Saute vers l'époque suivante (T)${need}, ici ou au camp`,target:camp};
}
