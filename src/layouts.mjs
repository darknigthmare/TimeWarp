// Source of truth for the four playable maps. Metres; north is -z; water surface is WATER.
// Species and plants are design candidates, not validated palaeontology (see docs/GAME_DESIGN.md).
export const WATER=-.7;
export const HALF=150;      // playable half-extent
export const LAYOUT_VERSION=2;

const at=(x,z)=>({x,z});
export const LAYOUTS=Object.freeze({
  permian:{
    title:"Le marais de l'AION",amp:.9,base:.5,phase:0,
    spawn:{x:0,z:122,yaw:.25},camp:at(12,106),
    landmark:{x:58,z:-96,label:"Colonne de fumée de l'AION"},
    climate:{day:24,night:12},
    terrain:[
      {type:"hill",x:-78,z:28,r:34,a:9},{type:"hill",x:110,z:40,r:40,a:7},{type:"hill",x:-110,z:-90,r:38,a:8},
      {type:"river",points:[[-150,78],[-60,70],[0,62],[70,74],[150,60]],r:17,y:-2.4},
      {type:"river",points:[[20,40],[40,-10],[90,-30],[150,-20]],r:24,y:-2.6},
      {type:"river",points:[[-60,-40],[-10,-55],[20,-110],[10,-150]],r:20,y:-2.3},
      {type:"flat",x:58,z:-96,r:30,y:-.95},
      {type:"path",points:[[0,122],[-28,92],[-46,60],[-66,36]],r:9,y:.35},
      {type:"path",points:[[-66,36],[-40,8],[-8,-28],[14,-62],[52,-90]],r:8,y:.1},
      {type:"path",points:[[-40,8],[-84,-18],[-100,-44]],r:7,y:.3},
      {type:"flat",x:4,z:116,r:28,y:.6},{type:"flat",x:-72,z:30,r:11,y:6}
    ],
    sites:[
      {id:"crate",label:"Caisse de survie",verb:"Ouvrir",x:-12,z:110,
        eva:"Caisse de survie intacte. La hache est usée : compte ses coups."},
      {id:"relay",label:"Relais d'urgence",verb:"Réactiver",x:-72,z:30,after:"crate",
        eva:"Signal rétabli. L'épave est au nord-est, sous la fumée. Reste sur les bancs de terre."},
      {id:"wreck",label:"Salle de balise de l'AION",verb:"Extraire la balise",x:58,z:-96,after:"relay",
        eva:"Balise récupérée. Le saut est possible ici ou à ton camp."}
    ],
    deeds:[
      {id:"seeded-marsh",label:"Source nue",verb:"Semer la berge",x:-100,z:-44,cost:{fiber:4}},
      {id:"cairn",label:"Tertre dégagé",verb:"Dresser un cairn",x:92,z:-112,cost:{stone:4}}
    ],
    refuges:[],
    resources:[
      ["wood",-16,92,13,6],["wood",-62,48,12,5],["wood",-20,-14,12,4],["wood",74,-84,10,3],
      ["stone",-70,20,10,5],["stone",80,-106,9,4],["fiber",18,118,12,5],["fiber",-88,-32,12,6],
      ["food",26,100,10,3],["food",-36,14,10,3],["water",-40,84,9,3],["water",6,-40,10,3]
    ],
    prey:{species:"diadecte",name:"Diadecte",spots:[[40,112],[-30,100],[-90,0],[-20,-10],[90,-100]]},
    predators:[["dimetrodon",-22,-6],["dimetrodon",20,-66],["dimetrodon",-96,-22]],
    // Solid footprints of landmark art: [x, z, radius].
    solids:[[46,-104,3.6],[51,-104,3.6],[56,-104,3.6],[61,-104,3.6],[66,-104,3.6],[71,-104,3.6]],
    trees:{kind:"lycopod",count:150},ground:"reed"
  },
  jurassic:{
    title:"La forêt du module",amp:1.5,base:1.4,phase:1.8,
    spawn:{x:-116,z:104,yaw:-.9},camp:at(-100,92),
    landmark:{x:100,z:-92,label:"Arche de la grotte"},
    climate:{day:28,night:18},
    terrain:[
      {type:"hill",x:-90,z:-80,r:50,a:13},{type:"hill",x:112,z:-104,r:34,a:15},{type:"hill",x:60,z:110,r:36,a:8},
      {type:"river",points:[[-150,10],[-60,16],[-10,-10],[50,0],[90,50],[150,70]],r:16,y:-2.5},
      {type:"path",points:[[-116,104],[-70,82],[-30,72],[14,58]],r:9,y:1},
      {type:"path",points:[[14,58],[30,22],[26,-6],[40,-40],[76,-66]],r:9,y:-.2},
      {type:"path",points:[[14,58],[62,62],[112,34],[126,-20],[118,-58],[100,-74]],r:8,y:2},
      {type:"flat",x:-106,z:98,r:26,y:1.2},{type:"flat",x:16,z:58,r:15,y:.6},
      {type:"path",points:[[76,-66],[90,-78]],r:9,y:1.4},{type:"flat",x:100,z:-92,r:17,y:1.8}
    ],
    sites:[
      {id:"hull",label:"Coque enfouie",verb:"Lire la mémoire",x:16,z:58,
        eva:"Même coque, cent quinze millions d'années plus tard. Le module a glissé dans la grotte à l'est."},
      {id:"cave",label:"Module temporel",verb:"Extraire le module",x:102,z:-95,after:"hull",lit:true,
        eva:"Module extrait. Il faut deux pierres pour le recaler avant le saut."}
    ],
    deeds:[
      {id:"cave-fire",label:"Foyer de la grotte",verb:"Laisser un foyer et des marques",x:95,z:-88,cost:{wood:4}}
    ],
    refuges:[],cave:{x:100,z:-92,r:10,open:2.45},
    resources:[
      ["wood",-88,76,13,6],["wood",-20,84,12,5],["wood",44,30,10,4],["wood",118,10,10,4],
      ["stone",-62,70,10,4],["stone",40,-34,10,5],["stone",122,-38,8,4],["fiber",-112,82,12,6],["fiber",70,-60,8,4],
      ["food",-74,98,11,4],["food",34,64,9,3],["water",-64,32,8,3],["water",36,14,6,3]
    ],
    prey:{species:"stegosaur",name:"Stégosaure",spots:[[-70,104],[-40,56],[0,84],[80,70],[60,-20]]},
    predators:[["theropod",36,-24],["theropod",96,48],["apex",64,-58]],
    solids:[[10,52,3.4],[15,52,3.8],[20,52,3.8],[25,52,3.4]],
    trees:{kind:"conifer",count:260},ground:"fern"
  },
  "ice-age":{
    title:"La steppe du clan",amp:1.1,base:1.1,phase:3.1,
    spawn:{x:114,z:112,yaw:.9},camp:at(98,102),
    landmark:{x:-98,z:-104,label:"Falaise du glacier"},
    climate:{day:-7,night:-22},
    terrain:[
      {type:"hill",x:-110,z:-122,r:40,a:24},{type:"hill",x:-60,z:96,r:42,a:10},{type:"hill",x:90,z:-60,r:46,a:12},
      {type:"river",points:[[-150,20],[-80,34],[-30,10],[30,-30],[60,-110],[80,-150]],r:14,y:-2.2},
      {type:"path",points:[[114,112],[70,92],[22,72]],r:10,y:1},
      {type:"path",points:[[22,72],[0,40],[-12,4],[-34,-32],[-62,-62]],r:10,y:.1},
      {type:"path",points:[[22,72],[-36,58]],r:8,y:1.2},
      {type:"flat",x:108,z:108,r:25,y:1},{type:"flat",x:20,z:72,r:14,y:1},{type:"flat",x:-94,z:-97,r:14,y:13}
    ],
    sites:[
      {id:"hearth",label:"Foyer du clan",verb:"Partager le feu",x:20,z:72,
        eva:"Nara, Tovan et Seli te laissent approcher. Fonde un camp : ils viendront si tu peux les nourrir."},
      {id:"glacier",label:"Cristal d'ancrage",verb:"Dégager le cristal",x:-94,z:-97,after:"hearth",
        eva:"Cristal stabilisé. Le prochain saut exige des vivres et quelqu'un pour garder ce camp."}
    ],
    deeds:[
      {id:"seed-cache",label:"Fosse sèche",verb:"Enterrer une réserve de graines",x:-38,z:58,cost:{food:4}}
    ],
    refuges:[{x:-20,z:-12,r:7,echo:"cave-fire",label:"Grotte peinte"}],
    resources:[
      ["wood",92,88,10,7],["wood",50,92,10,5],["wood",-4,30,11,5],["wood",-50,-48,10,5],
      ["stone",80,104,10,4],["stone",-74,-82,9,4],["fiber",106,92,10,5],["fiber",4,58,9,4],
      ["food",104,122,9,4],["food",36,80,9,5],["food",-34,44,9,4],["water",-24,22,8,3],["water",72,110,8,3]
    ],
    prey:{species:"mammoth",name:"Mammouth",spots:[[66,70],[40,40],[-60,-20],[-100,60],[10,104]]},
    predators:[["wolf",-16,-14],["wolf",-24,-22],["wolf",-70,-58]],
    solids:[[14,67,1.9],[23,64,2.3],[27,70,1.8]],
    trees:{kind:"bare",count:80},ground:"tuft"
  },
  neolithic:{
    title:"La vallée des pierres",amp:1.3,base:1.5,phase:4.2,
    spawn:{x:0,z:-124,yaw:3.14},camp:at(12,-108),
    landmark:{x:78,z:92,label:"Colline du cercle"},
    climate:{day:20,night:8},
    terrain:[
      {type:"hill",x:78,z:92,r:42,a:15},{type:"hill",x:-120,z:-30,r:36,a:12},{type:"hill",x:110,z:-70,r:40,a:9},
      {type:"river",points:[[-84,-18],[-50,6],[0,0],[50,22],[100,14],[150,30]],r:12,y:-2.3},
      {type:"path",points:[[0,-124],[-20,-80],[-56,-46],[-82,-30]],r:10,y:1},
      {type:"path",points:[[-20,-80],[6,-40],[10,2],[20,34],[32,50]],r:9,y:-.1},
      {type:"path",points:[[-82,-30],[-96,10],[-60,50],[0,62],[32,50]],r:8,y:1.6},
      {type:"flat",x:5,z:-116,r:28,y:1.1},{type:"flat",x:-84,z:-27,r:11,y:.5},{type:"flat",x:78,z:92,r:16,y:13}
    ],
    sites:[
      {id:"spring",label:"Source du village",verb:"Ouvrir la rigole",x:-84,z:-27,cost:{wood:2},
        eva:"L'eau redescend vers le village. Ils t'observent autrement."},
      {id:"circle",label:"Cercle de pierres",verb:"Dresser la dernière pierre",x:78,z:92,after:"spring",
        cost:{stone:6},residents:2,
        eva:"La balise est ancrée dans la pierre. Quelque chose, très loin devant, vient de répondre."}
    ],
    deeds:[],refuges:[],
    resources:[
      ["wood",-14,-98,12,6],["wood",-64,-58,11,5],["wood",-54,46,10,4],["stone",30,-100,10,6],["stone",-94,-4,9,5],
      ["stone",36,56,9,5],["fiber",22,-122,11,6],["fiber",0,-60,10,4],["food",-22,-112,10,5],["food",-76,-44,8,4],
      ["food",20,38,9,4],["water",-64,-14,8,4],["water",0,-16,6,4]
    ],
    prey:{species:"goat",name:"Chèvre",spots:[[30,-118],[-30,-100],[-50,-70],[20,-60],[-20,56]]},
    predators:[["wolf",8,30],["wolf",-62,44],["boar",34,52]],
    solids:[[26,-116,1.8],[32,-107,1.8],[27,-100,1.8],...Array.from({length:10},(_,i)=>[78+Math.cos(i/11*Math.PI*2+.3)*8,92+Math.sin(i/11*Math.PI*2+.3)*8,.8])],
    trees:{kind:"oak",count:170},ground:"grass"
  }
});
export const layoutOf=era=>LAYOUTS[era]??LAYOUTS.permian;
export function rng(seed){
  let a=seed>>>0;
  return ()=>{a=a+0x6D2B79F5>>>0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)/4294967296};
}
export const seedOf=text=>[...text].reduce((h,c)=>Math.imul(h^c.charCodeAt(0),16777619)>>>0,2166136261);
export function distToLine(points,x,z){
  let best=Infinity;
  for(let i=1;i<points.length;i++){
    const [ax,az]=points[i-1],[bx,bz]=points[i],dx=bx-ax,dz=bz-az;
    const t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz)));
    best=Math.min(best,Math.hypot(x-ax-dx*t,z-az-dz*t));
  }
  return best;
}
