// Stylised silhouettes built for recognition at 20 m. Design candidates, not anatomical references.
import {THREE,merge,solid,ball,cone,tube,box} from "./geometry.mjs";
const PI=Math.PI;
// Bodies face +x. legs: [x,z,height,thickness]
const SHAPES={
  dimetrodon:{h:1.1,legs:[[.7,.42],[-.6,.42]],leg:[.5,.11,0x54452f],parts:()=>{
    const p=[[ball(.5),0x6d5a3a,[0,.62,0],[0,0,0],[1.9,.75,.8]],[ball(.34),0x7c6641,[1.15,.72,0],[0,0,0],[1.5,.8,.85]],[cone(.28,1.9),0x5f4e33,[-1.6,.5,0],[0,0,PI/2]],
      [box(.5,.05,.3),0xd9cfb0,[1.5,.56,0]]];
    for(let i=0;i<9;i++){const t=i/8,h=.5+1.25*Math.sin(t*PI);p.push([box(.17,h,.05),i%2?0xa84e2c:0x8c3c24,[.85-t*1.7,.95+h/2,0]])}
    return p}},
  theropod:{h:2.1,legs:[[0,.3]],leg:[1.2,.16,0x4d5334],parts:()=>[[ball(.55),0x5f6a3e,[0,1.45,0],[0,0,.1],[1.7,.9,.75]],[tube(.2,.34,.9),0x6a7546,[.95,1.85,0],[0,0,-.7]],
    [ball(.32),0x717d4b,[1.4,2.15,0],[0,0,-.1],[1.55,.8,.8]],[box(.55,.06,.24),0xe3dcc0,[1.6,1.98,0]],[cone(.36,2.3),0x545d37,[-1.75,1.5,0],[0,0,PI/2]],
    [box(.3,.08,.08),0x4d5334,[.75,1.25,.35]],[box(.3,.08,.08),0x4d5334,[.75,1.25,-.35]],[box(.9,.07,.3),0x3b4128,[0,1.95,0]]]},
  wolf:{h:.9,legs:[[.38,.15],[-.38,.15]],leg:[.5,.06,0x54565a],parts:()=>[[ball(.32),0x6d7076,[0,.68,0],[0,0,0],[1.7,.85,.75]],[ball(.24),0x7f838a,[.55,.86,0]],[cone(.12,.4),0x8f939a,[.86,.83,0],[0,0,-PI/2]],
    [cone(.07,.18),0x4b4d52,[.52,1.1,.1]],[cone(.07,.18),0x4b4d52,[.52,1.1,-.1]],[cone(.12,.7),0x5b5e63,[-.8,.66,0],[0,0,PI/2-.5]]]},
  boar:{h:.9,legs:[[.38,.18],[-.38,.18]],leg:[.38,.08,0x33261d],parts:()=>[[ball(.4),0x4a382b,[0,.66,0],[0,0,0],[1.6,1,.85]],[cone(.27,.7),0x5a4535,[.8,.6,0],[0,0,-PI/2]],[cone(.04,.2,4),0xe8e0cc,[1,.62,.13]],[cone(.04,.2,4),0xe8e0cc,[1,.62,-.13]],[box(.8,.12,.07),0x2b201a,[0,1.06,0]]]},
  diadecte:{h:1.1,legs:[[.6,.42],[-.6,.42]],leg:[.45,.14,0x6b5f48],parts:()=>[[ball(.6),0x8d7f5f,[0,.72,0],[0,0,0],[1.6,.8,.95]],[ball(.33),0x9a8c6a,[1.12,.72,0]],[cone(.24,1.1),0x7b6e52,[-1.25,.55,0],[0,0,PI/2]]]},
  stegosaur:{h:2,legs:[[.75,.42],[-.7,.48]],leg:[.95,.17,0x575f3f],parts:()=>{
    const p=[[ball(.85),0x737d52,[0,1.35,0],[0,0,.14],[1.6,.85,.75]],[tube(.16,.3,.9),0x7c865a,[1.5,1.05,0],[0,0,-1.9]],[ball(.22),0x868f62,[1.95,.85,0],[0,0,0],[1.5,.8,.8]],[cone(.36,2),0x69724a,[-2,1.35,0],[0,0,PI/2]]];
    for(let i=0;i<7;i++){const t=i/6;p.push([cone(.3,.5+.45*Math.sin(t*PI),4),0xb0714a,[1.1-t*2.3,2.05+.25*Math.sin(t*PI)-t*.25,i%2?.13:-.13],[0,0,0],[1,1,.25]])}
    for(const z of [.3,-.3])p.push([cone(.06,.6,5),0xe5dcc0,[-2.7,1.5,z],[z*3,0,.5]]);
    return p}},
  mammoth:{h:2.9,legs:[[.75,.5],[-.75,.5]],leg:[1.3,.24,0x4b3728],parts:()=>{
    const p=[[ball(1.05),0x6a4d37,[0,1.95,0],[0,0,0],[1.35,.95,.85]],[ball(.68),0x75563e,[1.35,2.45,0]],[ball(.4),0x5d4330,[1.3,3.05,0]],[tube(.1,.2,1.7),0x64493a,[1.95,1.45,0],[0,0,.15]],[cone(.1,.8),0x4b3728,[-1.5,1.9,0],[0,0,2.6]]];
    for(const z of [.3,-.3])p.push([tube(.07,.1,1),0xeee5cf,[1.95,1.9,z],[0,0,.75]],[tube(.02,.07,.8),0xeee5cf,[2.55,1.75,z],[0,0,1.95]],[ball(.3),0x5d4330,[1.15,2.5,z*2.3],[0,0,0],[.6,1,.25]]);
    return p}},
  goat:{h:1,legs:[[.3,.14],[-.3,.14]],leg:[.45,.05,0x8c7f6c],parts:()=>[[ball(.34),0xcabda4,[0,.68,0],[0,0,0],[1.35,.85,.75]],[ball(.18),0xd6cab3,[.52,1,0],[0,0,-.4],[1.4,.9,.8]],[tube(.1,.14,.4),0xcabda4,[.38,.86,0],[0,0,-.7]],[cone(.04,.35,5),0x6d6252,[.42,1.26,.07],[0,0,.6]],[cone(.04,.35,5),0x6d6252,[.42,1.26,-.07],[0,0,.6]]]}
};
SHAPES.apex={...SHAPES.theropod,scale:1.75,tint:0xc98a6a};
export function makeCreature(kind){
  const shape=SHAPES[kind]??SHAPES.goat,g=new THREE.Group(),inner=new THREE.Group(),mat=solid();
  if(shape.tint)mat.color.set(shape.tint);
  const body=new THREE.Mesh(merge(shape.parts()),mat);body.castShadow=true;inner.add(body);
  const [len,thick,color]=shape.leg,legs=[];
  for(const [x,z] of shape.legs)for(const side of [1,-1]){
    const pivot=new THREE.Group();pivot.position.set(x,len,z*side);
    const leg=new THREE.Mesh(merge([[tube(thick,thick*.8,len,5),color,[0,-len/2,0]],[box(thick*2.4,.08,thick*2),color,[thick*.5,-len+.04,0]]]),mat);
    leg.castShadow=true;pivot.add(leg);inner.add(pivot);legs.push(pivot);
  }
  const saddle=new THREE.Mesh(merge([[box(.7,.14,.8),0x6a3f28,[0,0,0]],[box(.14,.2,.7),0x8a5a38,[.3,.14,0]]]),mat);
  saddle.position.set(0,shape.h*.97,0);saddle.visible=false;inner.add(saddle);
  const collar=new THREE.Mesh(new THREE.SphereGeometry(.09,8,6),new THREE.MeshBasicMaterial({color:0x8fe3c0}));
  collar.position.set(0,shape.h+.45,0);collar.visible=false;inner.add(collar);
  inner.scale.setScalar(shape.scale??1);g.add(inner);
  g.userData={inner,legs,saddle,collar,mat,phase:Math.random()*6,x:null,z:null,speed:0};
  return g;
}
// Gait comes from real displacement, so feet only move when the simulation does.
export function poseCreature(g,x,y,z,heading,dt,{dead=false,alert=false,lunge=false}={}){
  const u=g.userData,cut=u.x===null||Math.hypot(x-u.x,z-u.z)>6;
  const speed=cut||dt<=0?0:Math.hypot(x-u.x,z-u.z)/dt;u.x=x;u.z=z;
  u.speed+=(speed-u.speed)*Math.min(1,dt*8);u.phase+=u.speed*dt*2.4;
  const turn=Math.atan2(Math.sin(-heading-g.rotation.y),Math.cos(-heading-g.rotation.y));
  g.rotation.y+=cut?turn:turn*Math.min(1,dt*7);
  g.position.set(x,y,z);
  const swing=Math.min(.75,u.speed*.17);
  u.legs.forEach((l,i)=>{l.rotation.z=dead?0:Math.sin(u.phase+(i%2)*PI+(i>1?PI:0))*swing});
  u.inner.rotation.x=dead?PI/2:0;
  u.inner.position.y=dead?.3:Math.abs(Math.sin(u.phase))*.05*Math.min(1,u.speed);
  u.inner.rotation.z+=((alert?.1:0)-(lunge?.16:0)-u.inner.rotation.z)*Math.min(1,dt*6);
}
export function makePerson(cloth,skin=0x9f775c){
  const m=new THREE.Mesh(merge([[cone(.38,1.15,7),cloth,[0,.72,0]],[tube(.1,.12,.7,5),skin,[.13,.3,0]],[tube(.1,.12,.7,5),skin,[-.13,.3,0]],[ball(.19),skin,[0,1.5,0]],
    [ball(.21),0x33261d,[0,1.57,-.05],[0,0,0],[1,.8,1]],[tube(.06,.07,.62,5),skin,[.3,1,.08],[0,0,.35]],[tube(.06,.07,.62,5),skin,[-.3,1,.08],[0,0,-.35]]]),solid());
  m.castShadow=true;return m;
}
