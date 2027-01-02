import {$} from "./hud.mjs";
import {foundColony,recruitResident,recruitCost,setRole,deposit,withdraw,plant,trade} from "./progression.mjs";
import {CANDIDATES,ROLES} from "./civilization.mjs";
import {RESOURCE_LABELS} from "./world-resources.mjs";
const ROLE_NAMES={idle:"Repos",hunter:"Chasse",woodcutter:"Bois",farmer:"Culture"};
export function renderColony(api,message=""){
  const panel=$("colony-content"),s=api.state,era=s.temporal.active,c=s.colonies?.[era],bag=s.inventories[era].counts;
  const focused=document.activeElement?.textContent;
  panel.replaceChildren();
  const section=title=>{const e=document.createElement("section"),h=document.createElement("h3");h.textContent=title;e.append(h);panel.append(e);return e};
  const line=(parent,text)=>{const p=document.createElement("p");p.textContent=text;parent.append(p)};
  const action=(parent,label,fn,disabled=false)=>{
    const b=document.createElement("button");b.type="button";b.textContent=label;b.disabled=disabled;
    b.onclick=()=>{let said="";try{api.set(fn(api.state))}catch(e){said=e.message}renderColony(api,said)};parent.append(b);
  };
  if(message)line(panel,message);
  if(!c){
    const built=s.temporal.worlds[era].buildings.length;
    line(panel,built?"Un camp garde tes vivres et accueille ceux qui veulent rester.":"Construis d'abord un abri ici (B, 4 bois).");
    action(panel,"Fonder le camp",foundColony,!built);return;
  }
  const people=section("Habitants"),cost=recruitCost(s);
  for(const p of CANDIDATES){
    const r=c.residents.find(r=>r.id===p.id);
    if(!r){action(people,cost?`Accueillir ${p.name} (${cost} nourriture)`:`Accueillir ${p.name} (ton cairn suffit)`,s=>recruitResident(s,p.id),(bag.food??0)<cost);continue}
    line(people,`${r.name}, moral ${r.morale} %`);
    for(const role of ROLES.filter(k=>k!=="farmer"||era==="neolithic"))action(people,ROLE_NAMES[role],s=>setRole(s,r.id,role),r.role===role);
  }
  const stocks=section("Réserves");
  for(const [id,name] of Object.entries(RESOURCE_LABELS)){
    line(stocks,`${name} : ${c.stocks[id]} au camp, ${bag[id]??0} dans ton sac`);
    action(stocks,`Déposer ${name.toLowerCase()}`,s=>deposit(s,id),!(bag[id]>0)||c.stocks[id]>=100);
    action(stocks,`Prendre ${name.toLowerCase()}`,s=>withdraw(s,id),!c.stocks[id]);
  }
  if(era==="neolithic"){
    const farms=section("Cultures");line(farms,`${c.plots} parcelle${c.plots>1?"s":""} sur 4. Chacune demande un cultivateur et 1 eau par cycle.`);
    action(farms,"Ouvrir une parcelle (2 bois, 2 fibres au camp)",plant,c.plots>=4||c.stocks.wood<2||c.stocks.fiber<2);
  }
  const market=section("Troc");line(market,`Le marchand garde ${c.trader.food} nourriture et ${c.trader.stone} pierre.`);
  action(market,"Échanger 2 bois contre 1 nourriture",s=>trade(s,"food"),c.stocks.wood<2||!c.trader.food);
  action(market,"Échanger 2 nourriture contre 1 pierre",s=>trade(s,"stone"),c.stocks.food<2||!c.trader.stone);
  line(panel,"Le camp produit et consomme toutes les 20 secondes de jeu, même quand tu es dans une autre époque.");
  [...panel.querySelectorAll("button")].find(b=>b.textContent===focused&&!b.disabled)?.focus();
}
