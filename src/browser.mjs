// Browser adapter: input, camera, rendering and sound. All rules live in simulation.mjs.
import {THREE,merge,solid,ball,cone,tube,box} from "./render/geometry.mjs";
import {World} from "./render/world.mjs";
import {makeCreature,poseCreature} from "./render/creatures.mjs";
import {Sound} from "./audio.mjs";
import {$,renderHud,renderMenu,flash,traceList} from "./hud.mjs";
import {newSession,serialize,restore} from "./session.mjs";
import {enterEra,spawnBody,advance,act,recover,focus,objective,nearbyAnimal,eraOf,bag,temperature,sheltered} from "./simulation.mjs";
import {layoutOf,WATER} from "./layouts.mjs";
import {heightAt} from "./terrain.mjs";
import {toolOf} from "./crafting.mjs";
import {PREDATORS} from "./threats.mjs";
import {ECHOES,stance} from "./legacy.mjs";
import {deedPromise,campaignComplete} from "./progression.mjs";
import {RESOURCE_LABELS} from "./world-resources.mjs";
import {isNight} from "./climate.mjs";
import {renderColony} from "./colony-panel.mjs";

const KEY="timewarp-save-v2",LEGACY="timewarp-v1",SETTINGS="timewarp-settings";
const storage={get(k){try{return localStorage.getItem(k)}catch{return null}},set(k,v){try{localStorage.setItem(k,v);return true}catch{return false}}};
const settings={sensitivity:1,volume:.7,quality:"high",motion:matchMedia("(prefers-reduced-motion: reduce)").matches};
try{const o=JSON.parse(storage.get(SETTINGS)??"{}");
  if(o.sensitivity>=.3&&o.sensitivity<=2.5)settings.sensitivity=o.sensitivity;if(o.volume>=0&&o.volume<=1)settings.volume=o.volume;
  if(["high","low"].includes(o.quality))settings.quality=o.quality;if(typeof o.motion==="boolean")settings.motion=o.motion}catch{/* defaults */}

let state,started=false,status="";
{ // The v1 key is never written again, so the original save stays available as a backup.
  const key=storage.get(KEY)!==null?KEY:LEGACY,raw=storage.get(key);
  if(raw!==null)try{state=restore(raw);started=true;if(key===LEGACY)status="Ta partie v0.14 a été convertie. Les cartes ont changé : tu reprends à l'arrivée."}
    catch(e){storage.set(key+"-illisible",raw);status=e.message+". Une copie est conservée ; une nouvelle partie est prête."}
  state=enterEra(state??newSession());
}
let body=spawnBody(state,started&&!!state.temporal.worlds[eraOf(state)].buildings.length),yaw=body.yaw,pitch=0,crouch=false,dying=0,saveFailed=false,finaleTimer=0;
// The page was closed during the death fade: finish the rescue, penalty included.
if(state.survivor.health<=0){const r=recover(state);state=r.state;body=r.body;yaw=body.yaw}
const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(72,innerWidth/innerHeight,.08,700);camera.rotation.order="YXZ";scene.add(camera);
let renderer;
try{renderer=new THREE.WebGLRenderer({antialias:true,powerPreference:"high-performance"})}
catch{$("status").textContent="La 3D (WebGL) est indisponible dans ce navigateur. Active l'accélération matérielle puis recharge.";$("start").disabled=true;throw Error("WebGL indisponible")}
renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
$("world").append(renderer.domElement);
const world=new World(scene),sound=new Sound(),creatures=new Map(),beasts=new THREE.Group();scene.add(beasts);sound.volume=settings.volume;
const torchLight=new THREE.PointLight(0xffa04a,0,26,1.5);torchLight.position.set(.4,.1,-.6);camera.add(torchLight);
const hand={};
for(const [kind,parts] of Object.entries({
  spear:[[tube(.018,.022,1.7,6),0x6d4f33,[0,0,-.3],[Math.PI/2,0,0]],[cone(.045,.24,4),0xb9bfc2,[0,0,-1.26],[-Math.PI/2,0,0]]],
  torch:[[tube(.022,.03,.6,6),0x6d4f33,[0,0,0]],[ball(.055),0x3a2a1e,[0,.32,0]]],
  axe:[[tube(.018,.024,.6,6),0x6d4f33,[0,0,0]],[box(.05,.13,.2),0xaab0b5,[0,.24,-.07]]]})){
  const m=new THREE.Mesh(merge(parts),solid());m.visible=false;camera.add(m);hand[kind]=m;
}
const flame=new THREE.Mesh(new THREE.ConeGeometry(.06,.22,7),new THREE.MeshBasicMaterial({color:0xffd98c,toneMapped:false}));flame.position.y=.42;hand.torch.add(flame);

function resize(){camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,settings.quality==="low"?1:1.75));renderer.setSize(innerWidth,innerHeight)}
function applySettings(){
  renderer.shadowMap.enabled=world.sun.castShadow=settings.quality==="high";sound.setVolume(settings.volume);
  $("set-sensitivity").value=settings.sensitivity;$("set-volume").value=settings.volume;$("set-quality").value=settings.quality;$("set-motion").checked=settings.motion;resize();
}
function rebuild(){
  world.build(eraOf(state),state,settings.quality);
  for(const g of creatures.values())g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
  beasts.clear();creatures.clear();
}
function save(){
  const ok=storage.set(KEY,serialize(state));
  if(!ok&&!saveFailed)flash("toast","Ce navigateur refuse la sauvegarde : la partie sera perdue à la fermeture",6);
  saveFailed=!ok;
}
const locked=()=>document.pointerLockElement===renderer.domElement;
const playing=()=>locked()&&!$("colony").open&&!$("finale").open;
let shake=0,swing=0,cut=true;
function handle(events){
  for(const e of events){
    const d=e.x===undefined?0:Math.hypot(e.x-body.x,e.z-body.z);sound.play(e,d);
    if(e.type==="notice")flash("toast",e.text,3);
    else if(e.type==="bite"){shake=1;flash("toast",`${PREDATORS[e.kind].name} : −${body.mountedId?e.damage/2:e.damage} santé`,2.5);if(!settings.motion)$("hurt").animate([{opacity:.9},{opacity:0}],700);else $("hurt").animate([{opacity:.4},{opacity:0}],900)}
    else if(e.type==="site"){flash("eva","EVA : "+e.eva,9);rebuild();save()}
    else if(e.type==="echo"){flash("eva",`${ECHOES[e.id].title}. ${ECHOES[e.id].effect}`,9);rebuild();renderMenu(state,true);save()}
    else if(e.type==="build"){rebuild();save()}
    else if(e.type==="travel"){yaw=body.yaw;pitch=0;cut=true;crouch=false;$("fade").animate([{opacity:1,background:"#f4f7ee"},{opacity:1,background:"#f4f7ee",offset:.25},{opacity:0,background:"#f4f7ee"}],1400);
      rebuild();renderMenu(state,true);flash("eva","EVA : "+ARRIVAL[e.era],9);save()}
    else if(e.type==="camp"){renderColony(panelApi);$("colony").showModal();document.exitPointerLock()}
    else if(e.type==="finale"){clearTimeout(finaleTimer);finaleTimer=setTimeout(finale,2600)}
    else if(e.type==="death"){dying=2.6;$("fade").querySelector("p").textContent="EVA te ramène au camp. La moitié des matériaux est restée derrière.";$("fade").classList.add("on")}
  }
}
const ARRIVAL={permian:"Retour au marais. Rien n'a bougé sans toi.",jurassic:"Jurassique. Tout ce que tu portais est resté derrière : la matière ne suit pas, le savoir si.",
  "ice-age":"Âge glaciaire. Le froid tue plus vite que les loups : garde du bois pour un feu.",neolithic:"Néolithique. Des gens vivent ici. Ils n'ont pas besoin de nous, mais ils peuvent nous aider."};
function finale(){
  if(!locked()||state.finaleSeen)return;
  state={...state,finaleSeen:true};save();
  const st=stance(state);$("finale-title").textContent=st.title;$("finale-text").textContent=st.text;traceList($("finale-traces"),state);
  const m=Math.round(state.played/60);$("finale-stats").textContent=`${m} minute${m>1?"s":""} de jeu, ${state.deaths} retour${state.deaths>1?"s":""} au camp, divergence ${state.divergence} %.`;
  $("finale").showModal();document.exitPointerLock();
}
const panelApi={get state(){return state},set(next){state=next;save();rebuild()}};
function doAction(action){
  try{const r=act(state,body,action);state=r.state;body=r.body;if(["use","strike"].includes(action))swing=1;handle(r.events)}
  catch(e){flash("toast",e.message,3.2)}
}
// Letters use the printed key (AZERTY or QWERTY); movement and digits use physical position.
const LETTERS={e:"use",b:"build",x:"fire",l:"torch",g:"eat",h:"drink",t:"forward",r:"back",f:"feed",m:"mount",o:"order",p:"drop",v:"camp"},DIGITS={Digit1:"axe",Digit2:"spear",Digit3:"make-torch"};
const keys=new Set();
document.addEventListener("keydown",e=>{
  if(!playing()||e.ctrlKey||e.metaKey||e.altKey)return;
  if(["Space","Tab"].includes(e.code)||e.key==="/"||e.key==="'")e.preventDefault();
  keys.add(e.code);if(e.repeat||dying>0)return;
  const k=e.key.toLowerCase();
  if(k==="c")crouch=!crouch;else if(DIGITS[e.code])doAction(DIGITS[e.code]);else if(LETTERS[k])doAction(LETTERS[k]);
});
document.addEventListener("keyup",e=>keys.delete(e.code));addEventListener("blur",()=>keys.clear());
document.addEventListener("mousedown",e=>{if(playing()&&e.button===0&&!dying)doAction("strike")});
document.addEventListener("mousemove",e=>{if(!locked())return;yaw-=e.movementX*.002*settings.sensitivity;pitch=Math.max(-1.5,Math.min(1.5,pitch-e.movementY*.002*settings.sensitivity))});
document.addEventListener("pointerlockchange",()=>{
  keys.clear();$("menu").hidden=locked()||$("colony").open||$("finale").open;$("hud").hidden=!locked();
  if(locked()){started=true;$("status").textContent="";sound.start();if(campaignComplete(state)&&!state.finaleSeen)finaleTimer=setTimeout(finale,1500)}else{renderMenu(state,true);save();sound.pause()}
});
function enter(){
  const refuse=()=>{$("menu").hidden=false;$("status").textContent="Le navigateur n'a pas capturé la souris. Attends une seconde puis réessaie."};
  try{renderer.domElement.requestPointerLock()?.catch?.(refuse)}catch{refuse()}
}
$("start").onclick=enter;document.addEventListener("pointerlockerror",()=>{$("menu").hidden=false});
$("close-colony").onclick=()=>$("colony").close();$("finale-close").onclick=()=>$("finale").close();
for(const id of ["colony","finale"])$(id).addEventListener("close",()=>{if(!locked()){$("menu").hidden=false;enter()}});
$("reset").onclick=()=>{
  if(!confirm("Recommencer depuis le crash ? La partie en cours sera remplacée."))return;
  clearTimeout(finaleTimer);state=enterEra(newSession());body=spawnBody(state);yaw=body.yaw;pitch=0;cut=true;dying=0;crouch=false;$("fade").classList.remove("on");rebuild();save();renderMenu(state,false);
};
for(const [id,key,read] of [["set-sensitivity","sensitivity",e=>+e.value],["set-volume","volume",e=>+e.value],["set-quality","quality",e=>e.value],["set-motion","motion",e=>e.checked]])
  $(id).onchange=e=>{const q=settings.quality;settings[key]=read(e.target);storage.set(SETTINGS,JSON.stringify(settings));applySettings();if(q!==settings.quality)rebuild()};
addEventListener("resize",resize);addEventListener("pagehide",()=>{if(started)save()});

const V=new THREE.Vector3();let eyeY=0,stride=0,bob=0;
function drawCreatures(dt){
  const era=eraOf(state),eco=state.ecosystems[era],alive=new Set();
  for(const a of [...eco.animals,...eco.predators]){
    alive.add(a.id);let g=creatures.get(a.id);if(!g){g=makeCreature(a.kind??a.species);creatures.set(a.id,g);beasts.add(g)}
    const y=heightAt(a.x,a.z,era),far=Math.hypot(a.x-body.x,a.z-body.z)>130;
    g.visible=!far&&a.id!==body.mountedId&&!(a.mode==="dead"&&a.timer<215);
    if(!g.visible)continue;
    poseCreature(g,a.x,a.kind?Math.max(y,WATER-.4):y,a.z,a.heading,dt,{dead:a.mode==="dead",alert:a.mode==="stalk",lunge:a.mode==="charge"});
    if(a.pet){g.userData.collar.visible=!!a.pet.tamed;g.userData.saddle.visible=a.pet.equipment.some(e=>e.slot==="saddle")}
  }
  for(const [id,g] of creatures)if(!alive.has(id)){beasts.remove(g);g.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});creatures.delete(id)}
}
function prompt(){
  const f=focus(state,body),a=nearbyAnimal(state,body);
  if(f?.type==="site"){const need=f.target.cost?" ("+Object.entries(f.target.cost).map(([k,v])=>`${v} ${RESOURCE_LABELS[k].toLowerCase()}`).join(", ")+")":"";return `E  ${f.target.verb}${need}`}
  if(f?.type==="deed")return `E  ${f.target.verb} (${Object.entries(f.target.cost).map(([k,v])=>`${v} ${RESOURCE_LABELS[k].toLowerCase()}`).join(", ")}). ${deedPromise(f.target.id)}`;
  if(a)return a.pet?.tamed?(a.pet.mounted?"":"M  Monter    O  Ordre"):`F  Nourrir (1 fibre)   confiance ${a.pet?.trust??0} / 80`;
  if(f)return `E  ${RESOURCE_LABELS[f.target.kind]}, reste ${f.target.stock}`;
  return "";
}
function hud(){
  const o=objective(state),eco=state.ecosystems[eraOf(state)];let bearing=0,distance="";
  if(o.target){const dx=o.target.x-body.x,dz=o.target.z-body.z,d=Math.hypot(dx,dz);bearing=Math.atan2(dx,-dz)+yaw;distance=`${Math.round(d)} m`}
  const threat=eco.predators.filter(p=>["stalk","charge"].includes(p.mode)).map(p=>({p,d:Math.hypot(p.x-body.x,p.z-body.z)})).sort((a,b)=>a.d-b.d)[0];
  let warn=null;
  if(threat){const rel=Math.atan2(threat.p.x-body.x,-(threat.p.z-body.z))+yaw,side=Math.cos(rel)>.5?"devant toi":Math.cos(rel)<-.5?"derrière toi":Math.sin(rel)>0?"à droite":"à gauche";
    warn=threat.p.mode==="charge"?`${PREDATORS[threat.p.kind].name} charge, ${side}`:`${PREDATORS[threat.p.kind].name} t'observe, ${side}`}
  const t=Math.round(temperature(state));
  renderHud(state,{goal:o.text,distance:[distance,`${t} °C`,isNight(state.clock)?"nuit":""].filter(Boolean).join(", "),bearing,prompt:prompt(),threat:warn});
  $("needle").style.visibility=o.target?"visible":"hidden";world.setTarget(o.target);
}
let last=performance.now(),saveIn=5,hudIn=0,ambIn=0;
function frame(now){
  requestAnimationFrame(frame);
  // Simulation time is capped per frame; the death fade is not, or it would drag on slow machines.
  const elapsed=Math.max(0,(now-last)/1000),real=Math.min(.25,elapsed);last=now;
  const era=eraOf(state);let moved=0;
  if(playing()){
    if(dying>0){dying-=elapsed;if(dying<=0){dying=0;const r=recover(state);state=r.state;body=r.body;yaw=body.yaw;pitch=0;cut=true;crouch=false;$("fade").classList.remove("on");save()}}
    else{
      const f=Number(keys.has("KeyW"))-Number(keys.has("KeyS")),r=Number(keys.has("KeyD"))-Number(keys.has("KeyA"));
      const input={x:-Math.sin(yaw)*f+Math.cos(yaw)*r,z:-Math.cos(yaw)*f-Math.sin(yaw)*r,sprint:keys.has("ShiftLeft")||keys.has("ShiftRight"),crouch,jump:keys.has("Space")};
      const before=body;body={...body,yaw};
      // Sub-steps keep physics stable when the frame rate drops.
      for(let left=real;left>1e-6&&!dying;left-=.05){const q=advance(state,body,input,Math.min(.05,left));state=q.state;body=q.body;handle(q.events)}
      moved=Math.hypot(body.x-before.x,body.z-before.z);
      stride+=moved;if(stride>(body.mountedId?3:2)&&!body.swimming){stride=0;sound.footstep(body.wet)}
      if((saveIn-=real)<0){save();saveIn=5}
    }
    if((ambIn-=real)<0){ambIn=.25;const g=heightAt(body.x,body.z,era);sound.ambience({era,night:isNight(state.clock),water:Math.max(0,Math.min(1,1-(g-WATER)/1.6)),fire:sheltered(state,body)?1:0})}
  }
  const eye=body.y+(body.mountedId?1.1:0);eyeY=cut?eye:eyeY+(eye-eyeY)*(1-Math.exp(-16*real));cut=false;
  bob+=moved*2.1;shake=Math.max(0,shake-real*2.4);swing=Math.max(0,swing-real*3.4);
  const k=settings.motion?0:1;
  camera.position.set(body.x,eyeY+Math.sin(bob)*.03*k,body.z);
  camera.rotation.set(pitch+Math.sin(shake*21)*shake*.035*k,yaw,Math.sin(shake*17)*shake*.03*k);
  const inv=bag(state),show=state.torch?"torch":toolOf(inv,"spear")?"spear":toolOf(inv,"axe")?"axe":null;
  for(const [kind,m] of Object.entries(hand)){
    m.visible=kind===show&&!body.swimming;if(!m.visible)continue;
    const s=Math.sin(swing*Math.PI),y=Math.sin(bob)*.012*k;
    if(kind==="spear"){m.position.set(.34,-.3+y,-.45-s*.75);m.rotation.set(.06,.06,0)}else{m.position.set(.46,-.56+y,-.8-s*.15);m.rotation.set(-.2-s*.9,-.2,.08)}
  }
  flame.scale.y=1+.2*Math.sin(now*.02);torchLight.intensity=state.torch?15+2*Math.sin(now*.017):0;
  const c=layoutOf(era).cave;
  drawCreatures(playing()?real:0);world.update(state,V.copy(camera.position),real,!!c&&Math.hypot(body.x-c.x,body.z-c.z)<c.r-1);
  if((hudIn-=real)<0){hudIn=.08;hud()}
  renderer.render(scene,camera);
}
applySettings();rebuild();renderMenu(state,started);$("status").textContent=status;
// Read-only view plus a teleport for the automated browser check; absent from normal play.
if(new URLSearchParams(location.search).has("test"))window.timewarp={
  get state(){return state},get body(){return body},info:()=>renderer.info.render,act:doAction,
  set(next){state=enterEra(next);rebuild()},place(x,z,y=yaw){body={...body,x,z,y:heightAt(x,z,eraOf(state))+1.7,vy:0};yaw=y;cut=true},look(y,p=0){yaw=y;pitch=p}};
requestAnimationFrame(frame);
