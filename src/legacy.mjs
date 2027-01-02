// "Every era keeps the trace of your acts." A trace gives something later and destabilises every jump.
// Origin is the untouched reference; the campaign is played in an Altered branch.
export const ECHOES=Object.freeze({
  "seeded-marsh":{era:"permian",felt:"jurassic",divergence:10,title:"La berge semée",
    effect:"Un bosquet nourricier pousse près du camp jurassique."},
  cairn:{era:"permian",felt:"ice-age",divergence:15,title:"Le cairn",
    effect:"Le clan reconnaît tes pierres : la première recrue te suit sans vivres."},
  "cave-fire":{era:"jurassic",felt:"ice-age",divergence:15,title:"Le foyer de la grotte",
    effect:"Une grotte peinte, tiède et sûre, t'abrite au milieu de la steppe."},
  "apex-slain":{era:"jurassic",felt:"ice-age",divergence:25,title:"Le trône vide",
    effect:"Sans grand prédateur, une meute plus nombreuse a pris la steppe."},
  "seed-cache":{era:"ice-age",felt:"neolithic",divergence:20,title:"La réserve de graines",
    effect:"Le village néolithique cultive déjà une parcelle et garde des vivres."}
});
export const hasEcho=(s,id)=>(s.echoes??[]).includes(id);
export function leaveTrace(s,id){
  const e=ECHOES[id];
  if(!e)throw Error("Trace inconnue");
  if(hasEcho(s,id))return s;
  return {...s,echoes:[...(s.echoes??[]),id],divergence:Math.min(100,(s.divergence??0)+e.divergence)};
}
export const jumpWound=s=>Math.round((s.divergence??0)*.4);
export function stance(s){
  const n=(s.echoes??[]).length;
  return n<=1?{title:"Gardien",text:"Tu as traversé le temps presque sans le toucher. Le Chronos Directorate saura s'en souvenir."}
    :n<=3?{title:"Passeur",text:"Tu as laissé de quoi aider ceux qui viendraient. Certains t'ont attendu sans savoir pourquoi."}
    :{title:"Architecte",text:"Quatre mondes portent ta main. En 2784, quelqu'un a commencé à te chercher."};
}
