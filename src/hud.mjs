import {ERA_NAMES,CAMPAIGN_ERAS} from "./progression.mjs";
import {ECHOES} from "./legacy.mjs";
import {RESOURCE_LABELS} from "./world-resources.mjs";
import {mass} from "./crafting.mjs";
export const $=id=>document.getElementById(id);
const set=(el,text)=>{if(el.textContent!==text)el.textContent=text};
const VITALS={health:"Santé",hunger:"Faim",thirst:"Soif",warmth:"Chaleur",stamina:"Souffle",oxygen:"Air"};
const KEYS=[["ZQSD ou WASD","Se déplacer"],["Maj, Espace","Courir, sauter"],["C","S'accroupir ou se relever"],["Clic gauche","Frapper à la lance"],["E","Agir, récolter"],["1, 2, 3","Fabriquer hache, lance, torche"],["L","Allumer la torche"],["X","Faire un feu (3 bois)"],
  ["B, V","Bâtir l'abri, gérer le camp"],["G, H","Manger, boire"],["F, M, O","Nourrir, monter, ordonner"],["P","Poser une charge"],["T, R","Époque suivante, précédente"],["Échap","Pause"]];
const el=(tag,text,parent)=>{const e=document.createElement(tag);if(text)e.textContent=text;parent?.append(e);return e};
const bars={};
for(const [id,name] of Object.entries(VITALS)){const dt=el("dt",name,$("vitals")),dd=el("dd","",$("vitals"));bars[id]={dt,dd,i:el("i","",dd)}}
for(const [k,t] of KEYS){el("dt",k,$("keys"));el("dd",t,$("keys"))}
function core(host,s,names){
  host.replaceChildren();
  for(const era of CAMPAIGN_ERAS){
    const d=el("div",names?ERA_NAMES[era]:"",host);d.style.setProperty("--c",`var(--${era})`);
    d.classList.toggle("seen",s.temporal.unlocked.includes(era));d.classList.toggle("here",era===s.temporal.active);
    s.echoes.filter(id=>ECHOES[id].era===era).forEach((id,i)=>{el("i","",d).style.top=14+i*26+"%"});
  }
}
export function traceList(host,s){
  host.replaceChildren();
  for(const id of s.echoes){const e=ECHOES[id],li=el("li",e.title+". ",host);li.style.setProperty("--c",`var(--${e.era})`);el("span",e.effect,li)}
}
export function renderMenu(s,started){
  core($("core-menu"),s,true);core($("core"),s,false);document.documentElement.style.setProperty("--accent",`var(--${s.temporal.active})`);
  set($("start"),started?`Reprendre, ${ERA_NAMES[s.temporal.active]}`:"Entrer dans le marais");traceList($("traces"),s);
  set($("divergence"),s.echoes.length?`Divergence ${s.divergence} %. Plus elle monte, plus chaque saut te blesse.`:"Aucune pour l'instant. Cherche les lueurs dorées : elles marquent les lieux où un geste peut traverser le temps.");
}
const timers={};
export function flash(id,text,seconds){const e=$(id);set(e,text);e.classList.add("on");clearTimeout(timers[id]);timers[id]=setTimeout(()=>e.classList.remove("on"),seconds*1000)}
export function renderHud(s,view){
  for(const [id,b] of Object.entries(bars)){
    const v=s.survivor[id],low=v<30,hide=id==="oxygen"&&v>=100||id==="stamina"&&v>=100;
    b.i.style.transform=`scaleX(${v/100})`;b.dt.classList.toggle("low",low);b.dd.classList.toggle("low",low);b.dt.hidden=b.dd.hidden=hide;
  }
  const inv=s.inventories[s.temporal.active],names={axe:"hache",spear:"lance",torch:"torche"};
  const things=Object.keys(RESOURCE_LABELS).filter(k=>inv.counts[k]).map(k=>`${RESOURCE_LABELS[k]} ${inv.counts[k]}`);
  const tools=inv.tools.map(t=>`${names[t.kind]} ${Math.ceil(t.durability)} %`);
  set($("bag"),[...tools,things.join("   "),`${mass(inv).toFixed(1)} sur ${inv.capacity} kg`].filter(Boolean).join("\n"));
  set($("goal-text"),view.goal);set($("goal-distance"),view.distance);$("needle").style.transform=`rotate(${view.bearing}rad)`;$("needle").style.visibility=view.distance?"visible":"hidden";
  set($("prompt"),view.prompt);$("threat").hidden=!view.threat;set($("threat"),view.threat??"");
  $("cold").style.opacity=Math.max(0,(35-s.survivor.warmth)/35);
}
