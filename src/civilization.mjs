// Independent, deterministic settlement simulation; no wall-clock or DOM dependencies.
export const HUMAN_ERAS = Object.freeze(["ice-age", "neolithic"]);
export const ROLES = Object.freeze(["idle", "hunter", "woodcutter", "farmer"]);
export const STOCK_LIMIT = 100;
export const CYCLE_SECONDS = 20;
export const CANDIDATES = Object.freeze([
  Object.freeze({id:"scout",name:"Nara",role:"hunter"}),
  Object.freeze({id:"builder",name:"Tovan",role:"woodcutter"}),
  Object.freeze({id:"keeper",name:"Seli",role:"idle"})
]);
const validItem = k => ["wood","stone","fiber","food","water"].includes(k);
const quantity = n => Number.isSafeInteger(n) && n > 0;
const cap = n => Math.min(STOCK_LIMIT,n);
export function createColony(era) {
  if (!HUMAN_ERAS.includes(era)) throw Error("Aucune population humaine locale");
  return {era, residents:[], stocks:{wood:0,stone:0,fiber:0,food:0,water:0},
    plots:0, seconds:0, cycles:0, trader:{food:8,stone:5,wood:0}};
}
export function recruit(c,id) {
  const candidate=CANDIDATES.find(p=>p.id===id);
  if(!candidate || c.residents.some(p=>p.id===id)) throw Error("Recrue indisponible");
  return {...c,residents:[...c.residents,{...candidate,morale:70}]};
}
export function assign(c,id,role) {
  if(!ROLES.includes(role) || role==="farmer" && c.era!=="neolithic") throw Error("Métier indisponible");
  if(!c.residents.some(p=>p.id===id)) throw Error("Habitant inconnu");
  return {...c,residents:c.residents.map(p=>p.id===id?{...p,role}:p)};
}
export function changeStock(c,id,delta) {
  if(!validItem(id)||!Number.isSafeInteger(delta)||delta===0) throw Error("Mouvement invalide");
  const total=c.stocks[id]+delta;
  if(total<0||total>STOCK_LIMIT) throw Error("Stock insuffisant ou plein");
  return {...c,stocks:{...c.stocks,[id]:total}};
}
export function addPlot(c) {
  if(c.era!=="neolithic") throw Error("Agriculture déverrouillée au Néolithique");
  if(c.plots>=4) throw Error("Limite de cultures atteinte");
  let n=changeStock(c,"wood",-2);
  n=changeStock(n,"fiber",-2);
  return {...n,plots:n.plots+1};
}
export function barter(c,offer,units=1) {
  if(!quantity(units)||units>10) throw Error("Quantité invalide");
  const deals={food:{pay:"wood",rate:2},stone:{pay:"food",rate:2}};
  if(!Object.hasOwn(deals,offer)||c.trader[offer]<units) throw Error("Offre indisponible");
  const {pay,rate}=deals[offer];
  let n=changeStock(c,pay,-rate*units);
  n=changeStock(n,offer,units);
  const trader={...n.trader,[offer]:n.trader[offer]-units};
  // Merchant receivables are counted when the merchant sells that same item.
  if(Object.hasOwn(trader,pay)) trader[pay]=cap(trader[pay]+rate*units);
  return {...n,trader};
}
export function advanceColony(c,dt) {
  if(!Number.isFinite(dt)||dt<0||dt>3600) throw Error("Temps de simulation invalide");
  const n=structuredClone(c);
  n.seconds+=dt;
  const cycles=Math.floor((n.seconds+1e-8)/CYCLE_SECONDS);
  n.seconds=Math.max(0,n.seconds-cycles*CYCLE_SECONDS);
  const farmers=n.residents.filter(p=>p.role==="farmer").length;
  const hunters=n.residents.filter(p=>p.role==="hunter").length;
  const lumber=n.residents.filter(p=>p.role==="woodcutter").length;
  for(let i=0;i<cycles;i++){
    n.cycles++;
    n.stocks.food=cap(n.stocks.food+2*hunters);
    n.stocks.wood=cap(n.stocks.wood+lumber);
    const plots=Math.min(farmers,n.plots,n.stocks.water);
    n.stocks.water-=plots;
    n.stocks.food=cap(n.stocks.food+plots*4);
    // Feed the entire settlement. If supplies are insufficient everyone loses morale.
    const fed=n.stocks.food>=n.residents.length;
    n.stocks.food=Math.max(0,n.stocks.food-n.residents.length);
    n.residents=n.residents.map(p=>({...p,morale:Math.max(0,Math.min(100,p.morale+(fed?2:-8)))}));
  }
  return n;
}
