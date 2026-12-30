import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import {companion,feed,equip,mount,dismount} from "./taming.mjs";
import {advanceNodes,createAnimal,advanceAnimal} from "./ecosystem.mjs";
import {heightAt,terrainGrid,moveBody} from "./terrain.mjs";
import {newSession,step,shelter,travel,serialize,restore,fabricate} from "./session.mjs";
import {initializeResources,harvestLocal,RESOURCE_LABELS} from "./world-resources.mjs";
import {CAMPAIGN_ERAS,ERA_NAMES,repairNext,foundColony,recruitResident,setRole,deposit,withdraw,plant,trade,eatDrink} from "./progression.mjs";
import {CANDIDATES,HUMAN_ERAS,ROLES} from "./civilization.mjs";
import {mass} from "./crafting.mjs";

const storageKey="timewarp-v1";
let state=newSession(),notice="",resetting=false;
try {
  const raw=localStorage.getItem(storageKey);
  if(raw)state=restore(raw);
} catch {notice="Sauvegarde illisible : nouvelle partie";}
state.ecosystems??={};
state.colonies??={};
for(const eco of Object.values(state.ecosystems)){
  for(const a of eco.animals??[])if(a.pet)a.pet=dismount(a.pet);
}
const hud=document.querySelector("#hud"),start=document.querySelector("#start"),
  dialog=document.querySelector("#colony"),panel=document.querySelector("#colony-content");
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(70,innerWidth/innerHeight,.1,180);
const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setSize(innerWidth,innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
document.body.append(renderer.domElement);
scene.add(new THREE.HemisphereLight(0xcceeff,0x443322,2));
const sun=new THREE.DirectionalLight(0xffe6bc,2);sun.position.set(20,30,10);scene.add(sun);
const world=new THREE.Group();scene.add(world);
let animalMeshes=[],resourceMeshes=new Map(),obstacles=[],body={x:0,y:1.7,z:5,vy:0},mountedId=null;
const keys=new Set();let yaw=0,pitch=0;
camera.rotation.order="YXZ";
const era=()=>state.temporal.active,eco=()=>state.ecosystems[era()],inv=()=>state.inventories[era()];
const col=()=>state.colonies[era()];
const human=()=>HUMAN_ERAS.includes(era());
const campDist=()=>Math.hypot(body.x-5,body.z);
const locked=()=>document.pointerLockElement===renderer.domElement;
const ground=(x,z)=>heightAt(x,z,era());
const mesh=(g,c,x,y,z,parent=world)=>{
  const m=new THREE.Mesh(g,new THREE.MeshStandardMaterial({color:c}));
  m.position.set(x,y,z);parent.add(m);return m;
};
function clearWorld(){
  world.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
  world.clear();animalMeshes=[];resourceMeshes.clear();obstacles=[];
}
function makeAnimal(a){
  // Readable modular silhouettes, intentionally simple and not species references.
  const g=new THREE.Group();world.add(g);
  const color=era()==="ice-age"?0x806858:0x9a8050;
  const torso=mesh(new THREE.SphereGeometry(.65,12,8),color,0,.8,0,g);
  torso.scale.set(1.45,.8,.65);
  mesh(new THREE.SphereGeometry(.36,10,8),color,.85,1.05,0,g);
  mesh(new THREE.ConeGeometry(.18,.8,8),color,-1.05,.72,0,g).rotation.z=Math.PI/2;
  for(const x of [-.5,.5])for(const z of [-.3,.3])mesh(new THREE.CylinderGeometry(.13,.16,.66,6),color,x,.35,z,g);
  const badge=mesh(new THREE.BoxGeometry(.8,.12,.65),0x6a4830,0,1.3,0,g);
  badge.visible=!!a.pet?.equipment?.some(e=>e.slot==="saddle");
  g.userData.badge=badge;g.userData.torso=torso;
  return g;
}
function makeResource(n,terrainColor){
  const y=ground(n.x,n.z);let m;
  if(n.kind==="wood"){
    m=mesh(new THREE.CylinderGeometry(.18,.32,3.8,7),0x554331,n.x,y+1.9,n.z);
    const top=mesh(new THREE.ConeGeometry(1.7,3.8,7),terrainColor,n.x,y+4,n.z);
    m.userData.top=top;
    obstacles.push({x:n.x,z:n.z,radius:.32});
  }else{
    const colors={fiber:0x83a55d,food:0xc9a94c,stone:0x999faa,water:0x48a9c5};
    m=mesh(new THREE.DodecahedronGeometry(.42,0),colors[n.kind],n.x,y+.43,n.z);
    m.scale.y=n.kind==="stone"?.7:.9;
  }
  resourceMeshes.set(n.id,m);
}
function makeSettlement(){
  if(!human())return;
  CANDIDATES.forEach((p,i)=>{
    const recruited=col()?.residents.some(r=>r.id===p.id);
    const x=7+i*2,z=recruited?2:-3,y=ground(x,z);
    mesh(new THREE.CapsuleGeometry(.25,.85,4,8),recruited?0x72999e:0xb89c79,x,y+.9,z);
    mesh(new THREE.SphereGeometry(.22,8,6),0x9f775c,x,y+1.6,z);
  });
  for(let i=0;i<(col()?.plots??0);i++){
    const x=7+i*3,z=6,y=ground(x,z);
    mesh(new THREE.BoxGeometry(2,.12,2),0x5e4030,x,y+.08,z);
    for(let j=0;j<4;j++)mesh(new THREE.ConeGeometry(.13,.5,5),0x7f9d49,x-.7+j*.45,y+.38,z);
  }
  if(col())mesh(new THREE.BoxGeometry(1,.8,1),0x83684f,4,ground(4,2)+.4,2);
}
function rebuild(resetPosition=true){
  clearWorld();
  const palette={
    permian:[0x859b9a,0x4c5140,0x4d6240],
    jurassic:[0x9db8a1,0x435f32,0x385b28],
    "ice-age":[0xb6c4d2,0xa9b8bf,0x687a80],
    neolithic:[0xb4c9d0,0x79824a,0x537444]
  }[era()]??[0x859b9a,0x4c5140,0x4d6240];
  scene.background=new THREE.Color(palette[0]);scene.fog=new THREE.FogExp2(palette[0],.025);
  const grid=terrainGrid(120,120,era()),geo=new THREE.BufferGeometry();
  geo.setAttribute("position",new THREE.Float32BufferAttribute(grid.vertices,3));
  geo.setIndex(grid.indices);geo.computeVertexNormals();
  mesh(geo,palette[1],0,0,0);
  const water=mesh(new THREE.PlaneGeometry(120,120),0x426e83,0,-.7,0);
  water.rotation.x=-Math.PI/2;water.material.transparent=true;water.material.opacity=.65;
  const e=state.ecosystems[era()]??={animals:Array.from({length:6},(_,i)=>createAnimal(era()+":animal:"+i,era()+"-placeholder",Math.sin(i*3)*18,Math.cos(i*3)*18))};
  e.nodes=initializeResources(era(),e.nodes);
  for(const n of e.nodes)makeResource(n,palette[2]);
  for(const a of e.animals)animalMeshes.push(makeAnimal(a));
  for(const b of state.temporal.worlds[era()].buildings){
    mesh(new THREE.BoxGeometry(3,2,2),0x795b3c,5,ground(5,0)+1,0);
    obstacles.push({x:5,z:0,radius:1.6});
  }
  makeSettlement();
  if(resetPosition)body={x:0,y:ground(0,5)+1.7,z:5,vy:0};
  camera.position.set(body.x,body.y,body.z);updateMeshes();
}
function save(){if(resetting)return;try{localStorage.setItem(storageKey,serialize(state))}catch{notice="Sauvegarde indisponible"}}
function closest(list,max=4){
  return list.map(a=>[a,Math.hypot(a.x-body.x,a.z-body.z)]).filter(a=>a[1]<=max).sort((a,b)=>a[1]-b[1])[0]?.[0];
}
function nearby(){return closest(eco().animals)}
function updateMeshes(){
  for(const n of eco().nodes){
    const m=resourceMeshes.get(n.id);if(!m)continue;
    if(m.userData.top)m.userData.top.scale.setScalar(.45+.55*n.stock/n.max);
    else m.visible=n.stock>0;
  }
  eco().animals.forEach((a,i)=>{
    const g=animalMeshes[i];
    g.position.set(a.x,ground(a.x,a.z),a.z);g.rotation.y=-a.heading;
    g.visible=a.id!==mountedId;
    g.userData.badge.visible=!!a.pet?.equipment?.some(e=>e.slot==="saddle");
    g.userData.torso.material.color.setHex(a.pet?.tamed?0x78966b:era()==="ice-age"?0x806858:0x9a8050);
  });
}
function warp(direction){
  if(mountedId)throw Error("Descendez de votre monture avant le voyage");
  const i=CAMPAIGN_ERAS.indexOf(era()),next=CAMPAIGN_ERAS[i+direction];
  if(!next)throw Error("Aucune destination dans cette direction");
  const prepared=direction>0?repairNext(state):state;
  state=travel(prepared,next);rebuild();notice="Arrivée : "+ERA_NAMES[next];
}
const saddle={slot:"saddle",tier:1,gaits:["quadruped"],minMass:200};
function interact(key){
  if(state.survivor.health<=0)throw Error("Vous avez succombé. Échap puis Nouvelle partie.");
  if(key==="KeyE"){
    const node=closest(eco().nodes.filter(n=>n.stock>0),4);
    if(!node)throw Error("Approchez une ressource disponible");
    state=harvestLocal(state,node.id);notice=RESOURCE_LABELS[node.kind]+" +1";
  }else if(key==="KeyB"){
    if(mountedId)throw Error("Descendez avant de construire");
    if(campDist()>8)throw Error("Rejoignez le site de campement près de l'arrivée");
    state=shelter(state,"first-shelter");rebuild(false);notice="Abri construit";
  }else if(key==="KeyT")warp(1);
  else if(key==="KeyR")warp(-1);
  else if(key==="KeyG"){state=eatDrink(state,"food");notice="Nourriture consommée"}
  else if(key==="KeyH"){state=eatDrink(state,"water");notice="Eau consommée"}
  else if(key==="Digit1"||key==="Digit2"||key==="Digit3"){
    const kind={Digit1:"axe",Digit2:"spear",Digit3:"torch"}[key];
    state=fabricate(state,kind,kind+"-"+crypto.randomUUID());notice="Outil fabriqué : "+kind;
  }else if(key==="KeyF"){
    const a=nearby();if(!a)throw Error("Approchez une créature");
    if((inv().counts.fiber??0)<1)throw Error("Fabriquez une ration : récoltez des fibres (E)");
    a.pet=feed(a.pet??companion(a.id,{diet:"herbivore",gait:"quadruped"},1000),"herbivore",1);
    inv().counts.fiber--;notice="Confiance "+a.pet.trust+" / 100";
  }else if(key==="KeyM"){
    if(mountedId){
      const a=eco().animals.find(a=>a.id===mountedId);if(a?.pet)a.pet=dismount(a.pet);
      mountedId=null;notice="À pied";
    }else{
      const a=nearby();if(!a?.pet?.tamed)throw Error("Créature non domestiquée");
      if(!a.pet.equipment.some(e=>e.slot==="saddle")){
        if((inv().counts.fiber??0)<4)throw Error("Selle : quatre fibres");
        a.pet=equip(a.pet,saddle,1);inv().counts.fiber-=4;
      }
      a.pet=mount(a.pet,80);mountedId=a.id;notice="Monture équipée";
    }
  }else if(key==="KeyC"){
    const a=nearby();if(!a?.pet?.tamed||mountedId)throw Error("Approchez un compagnon à pied");
    a.command=a.command==="follow"?"stay":"follow";notice=a.command==="follow"?"Compagnon : suivre":"Compagnon : attendre";
  }else if(key==="KeyV"){
    if(!human()||campDist()>8)throw Error("Rejoignez le camp humain près de l'arrivée");
    if(mountedId)throw Error("Descendez avant de gérer le camp");
    renderColony();dialog.showModal();document.exitPointerLock();
  }
  else return;
  save();
}
function section(title){
  const e=document.createElement("section"),h=document.createElement("h3");h.textContent=title;e.append(h);panel.append(e);return e;
}
function line(parent,content){const p=document.createElement("p");p.textContent=content;parent.append(p)}
function action(parent,label,fn,disabled=false){
  const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;
  b.onclick=()=>{try{state=fn(state);notice="Action effectuée";save();rebuild(false)}catch(e){notice=e.message}renderColony()};
  parent.append(b);
}
function renderColony(){
  panel.replaceChildren();
  const c=col();line(panel,notice);
  if(!c){
    line(panel,"Fondez une colonie après avoir construit un abri.");
    action(panel,"Fonder le camp",foundColony,!state.temporal.worlds[era()].buildings.length);return;
  }
  const people=section("Habitants");
  for(const p of CANDIDATES){
    const r=c.residents.find(r=>r.id===p.id);
    if(!r){action(people,"Recruter "+p.name+" · 2 nourriture",s=>recruitResident(s,p.id),(inv().counts.food??0)<2);continue}
    line(people,r.name+" · "+r.role+" · moral "+r.morale+"%");
    for(const role of ROLES.filter(k=>k!=="farmer"||era()==="neolithic"))
      action(people,{idle:"Repos",hunter:"Chasse",woodcutter:"Bois",farmer:"Culture"}[role],s=>setRole(s,r.id,role),r.role===role);
  }
  const stocks=section("Stocks du camp");
  for(const id of Object.keys(RESOURCE_LABELS)){
    line(stocks,RESOURCE_LABELS[id]+" · camp "+c.stocks[id]+" / 100 · sac "+(inv().counts[id]??0));
    action(stocks,"Déposer "+RESOURCE_LABELS[id],s=>deposit(s,id),!(inv().counts[id]>0)||c.stocks[id]>=100);
    action(stocks,"Retirer "+RESOURCE_LABELS[id],s=>withdraw(s,id),!c.stocks[id]);
  }
  const farms=section("Exploitation");
  if(era()==="neolithic"){
    line(farms,"Parcelles : "+c.plots+"/4 · 1 eau et 1 cultivateur par parcelle et cycle.");
    action(farms,"Créer une parcelle · 2 bois + 2 fibres",plant,c.plots>=4||c.stocks.wood<2||c.stocks.fiber<2);
  }else line(farms,"L'agriculture sera disponible au Néolithique.");
  const market=section("Troc");
  line(market,"Marchand : "+c.trader.food+" nourriture · "+c.trader.stone+" pierre");
  action(market,"2 bois → 1 nourriture",s=>trade(s,"food"),c.stocks.wood<2||!c.trader.food);
  action(market,"2 nourriture → 1 pierre",s=>trade(s,"stone"),c.stocks.food<2||!c.trader.stone);
  line(panel,"Production et consommation toutes les 20 secondes en jeu, y compris dans les colonies déjà visitées.");
}
start.onclick=()=>{try{const p=renderer.domElement.requestPointerLock();p?.catch?.(()=>{notice="Verrouillage souris indisponible"});}catch{notice="Verrouillage souris indisponible"}};
document.querySelector("#close-colony").onclick=()=>dialog.close();
document.querySelector("#reset").onclick=()=>{if(confirm("Effacer la sauvegarde locale et recommencer ?")){resetting=true;try{localStorage.removeItem(storageKey)}catch{}location.reload()}};
document.addEventListener("pointerlockchange",()=>{
  start.hidden=locked();document.querySelector("#reset").hidden=locked();keys.clear();if(!locked())save();
});
document.addEventListener("mousemove",e=>{if(locked()){yaw-=e.movementX*.002;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.002));camera.rotation.set(pitch,yaw,0)}});
document.addEventListener("keydown",e=>{
  if(!locked()||dialog.open)return;keys.add(e.code);if(e.repeat)return;
  try{interact(e.code)}catch(err){notice=err.message}
});
document.addEventListener("keyup",e=>keys.delete(e.code));window.addEventListener("blur",()=>keys.clear());
window.addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
window.addEventListener("pagehide",save);
rebuild();
let last=performance.now(),saveElapsed=0,hudElapsed=0;
function frame(now){
  requestAnimationFrame(frame);const dt=Math.min(.05,Math.max(0,(now-last)/1000));last=now;
  if(locked()&&!dialog.open&&state.survivor.health>0){
    const forward=Number(keys.has("KeyW")||keys.has("KeyZ"))-Number(keys.has("KeyS")),side=Number(keys.has("KeyD"))-Number(keys.has("KeyA")||keys.has("KeyQ"));
    const sprint=keys.has("ShiftLeft")&&state.survivor.stamina>0,norm=Math.max(1,Math.hypot(forward,side));
    body=moveBody(body,{x:(-Math.sin(yaw)*forward+Math.cos(yaw)*side)/norm,z:(-Math.cos(yaw)*forward-Math.sin(yaw)*side)/norm,sprint,crouch:keys.has("ControlLeft"),jump:keys.has("Space"),mounted:!!mountedId},dt,{era:era(),obstacles});
    camera.position.set(body.x,body.y+(mountedId ? .6 : 0),body.z);
    state=step(state,dt,{sprinting:sprint&&!!(forward||side),underwater:body.underwater});
    eco().nodes=advanceNodes(eco().nodes,dt);
    eco().animals=eco().animals.map(a=>{
      if(a.id===mountedId)return {...a,x:body.x,z:body.z,heading:-yaw};
      if(!a.pet?.tamed)return advanceAnimal(a,dt,body);
      const dx=body.x-a.x,dz=body.z-a.z,d=Math.hypot(dx,dz);
      if(a.command!=="follow"||d<2.8)return a;
      const speed=Math.min(d-2.8,3*dt);
      return {...a,x:a.x+dx/d*speed,z:a.z+dz/d*speed,heading:Math.atan2(dz,dx)};
    });
    updateMeshes();
    if((saveElapsed+=dt)>5){save();saveElapsed=0}
  }
  hudElapsed+=dt;
  if(hudElapsed>.1||!locked()){
    hudElapsed=0;
    const s=state.survivor,n=closest(eco().nodes,4),p=nearby();
    const counts=Object.entries(RESOURCE_LABELS).map(([id,name])=>name+" "+(inv().counts[id]??0)).join(" · ");
    const goal=!state.temporal.worlds[era()].buildings.length?"Construire un abri (4 bois, site de campement)":era()==="jurassic"&&!state.temporal.unlocked.includes("ice-age")?"Réparer le module : 2 pierres (T)":era()==="ice-age"&&!state.temporal.unlocked.includes("neolithic")?"Fonder le camp, recruter, obtenir 2 nourriture (V puis T)":"Explorer ou voyager";
    hud.textContent="AION / EVA — "+ERA_NAMES[era()]+"\n"+goal+"\nSanté "+Math.round(s.health)+" · Faim "+Math.round(s.hunger)+" · Soif "+Math.round(s.thirst)+" · O₂ "+Math.round(s.oxygen)+"\n"+counts+"\nCharge "+mass(inv()).toFixed(1)+"/"+inv().capacity+" kg"+(col()?" · Camp : "+col().residents.length+" habitants":"")+"\n"+(n?RESOURCE_LABELS[n.kind]+" : "+n.stock+"/"+n.max+" [E]":"")+(p?" · Créature : "+(p.pet?.tamed?"apprivoisée":p.pet?.trust??0)+" [F]":"")+"\n"+(state.survivor.health<=0?"Vous avez succombé. Échap puis Nouvelle partie.":notice);
  }
  renderer.render(scene,camera);
}
requestAnimationFrame(frame);
