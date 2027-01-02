import {THREE,merge,solid,ball,cone,tube,box} from "./geometry.mjs";
import {makePerson} from "./creatures.mjs";
import {layoutOf} from "../layouts.mjs";
import {CANDIDATES} from "../civilization.mjs";
import {hasEcho} from "../legacy.mjs";
import {hasShelter} from "../simulation.mjs";
const PI=Math.PI,STEEL=0x8e9a9c,DARK=0x3c474b,ORANGE=0xd2703a;
function glow(color,r=.16){return new THREE.Mesh(new THREE.SphereGeometry(r,10,8),new THREE.MeshBasicMaterial({color}))}
// Every landmark is placed from layout data, so art can never drift away from the playable site.
export function buildLandmarks(era,s,ground,root){
  const l=layoutOf(era),pulses=[],site=id=>l.sites.find(x=>x.id===id),done=id=>s.sites?.[era]?.includes(id);
  const put=(parts,x,z,{y=0,ry=0,lit=null}={})=>{
    const m=new THREE.Mesh(merge(parts),solid(lit?{emissive:lit,emissiveIntensity:.25}:{}));
    m.position.set(x,ground(x,z)+y,z);m.rotation.y=ry;m.castShadow=m.receiveShadow=true;root.add(m);return m;
  };
  const lamp=(color,x,y,z,r)=>{const g=glow(color,r);g.position.set(x,y,z);root.add(g);pulses.push(g);return g};
  const cairn=(x,z,age=0)=>put([[ball(.75),0x8b8d86],[ball(.55),0x9a9c94,[.1,.75,0]],[ball(.4),0x84867f,[-.05,1.35,.05]],[ball(.24),age?0x6d8050:0xa5a79e,[0,1.8,0]]],x,z,{y:.3});
  const hut=(x,z,c=0x8a6b46,s=1)=>put([[tube(1.5*s,1.6*s,1.3*s,9),0xa58a63,[0,.65*s,0]],[cone(2.2*s,1.7*s,9),c,[0,2.1*s,0]],[box(.8*s,1*s,.15),0x3a2b1e,[0,.5*s,1.55*s]]],x,z);
  if(era==="permian"){
    const c=site("crate"),r=site("relay"),w=site("wreck");
    put([[box(1.5,.8,.9),ORANGE,[0,.4,0]],[box(1.55,.12,.95),DARK,done("crate")?[-.1,.95,-.5]:[0,.84,0],done("crate")?[-1,0,0]:[0,0,0]],[box(.3,.2,.06),STEEL,[0,.5,.47]]],c.x,c.z,{ry:.5});
    put([[tube(.07,.14,9),STEEL,[0,4.5,0]],[box(.9,.5,.5),DARK,[0,.4,0]],[box(2.6,.07,.07),STEEL,[0,7.2,0]],[box(1.8,.07,.07),STEEL,[0,8,0]],[tube(.05,.05,5,4),STEEL,[1.2,2.3,0],[0,0,.5]],[tube(.05,.05,5,4),STEEL,[-1.2,2.3,0],[0,0,-.5]]],r.x+1.6,r.z-1.6);
    lamp(done("relay")?0x7df0c0:0xff6a4a,r.x+1.6,ground(r.x+1.6,r.z-1.6)+9.1,r.z-1.6,.22);
    put([[new THREE.CylinderGeometry(4,4.6,26,12),STEEL,[2,3,-6],[0,0,PI/2-.16]],[new THREE.ConeGeometry(4,7,12),0x788487,[-14.2,.9,-6],[0,0,PI/2-.16]],[box(13,.6,9),DARK,[9,5,-11],[.5,0,-.16]],[box(5,7,.5),0x78868a,[14,9.5,-6],[0,0,-.3]],
      [box(3.2,3,2),DARK,[0,1.2,-1.6]],[box(2.4,2.4,.3),0x14191b,[0,1.3,-.55]],[box(26,.35,.3),ORANGE,[2,3.9,-1.75],[0,0,-.16]]],w.x,w.z-1);
    lamp(0xff6a4a,w.x+14,ground(w.x,w.z)+14,w.z-7,.35);
    if(!done("wreck"))lamp(0x7df0c0,w.x,ground(w.x,w.z)+1.5,w.z-1.4,.24);
    if(hasEcho(s,"cairn")){const d=l.deeds[1];cairn(d.x,d.z)}
    if(hasEcho(s,"seeded-marsh")){const d=l.deeds[0];for(let i=0;i<14;i++)put([[cone(.1,.5,4),0x86b04e,[0,.25,0]],[cone(.08,.4,4),0x9cc35c,[.15,.2,.1],[0,0,.3]]],d.x+Math.sin(i*2.4)*(.6+i*.17),d.z+Math.cos(i*2.4)*(.6+i*.17))}
  }else if(era==="jurassic"){
    const h=site("hull"),c=l.cave,m=site("cave");
    put([[new THREE.SphereGeometry(5,14,7,0,PI*2,0,PI/2),0x6d705c,[0,-1.2,0],[0,0,0],[2.1,.85,1]],[box(.4,2.4,1.8),0x1b2022,[-4,1,3.9],[0,-.9,0]],[box(8,.3,.3),ORANGE,[1,2.4,3.2]],[ball(1.5),0x5c6b3b,[5,1.8,2]],[ball(1.1),0x54642f,[-7,1,1]]],h.x+2,h.z-6);
    if(!done("hull"))lamp(0x7df0c0,h.x-.5,ground(h.x,h.z)+1.4,h.z-1.6);
    // Arch and roof leave the south-west mouth open; interior darkness is handled by the renderer.
    put([[new THREE.CylinderGeometry(c.r+2.2,c.r+3.4,2.6,11),0x6c6a5d,[0,7.4,0]],[ball(5),0x716f61,[3,9.5,-3],[0,0,0],[1.5,.8,1.4]],[ball(3.4),0x5f6a42,[-5,9.3,3],[0,0,0],[1.6,.6,1.3]],[ball(2.6),0x6c6a5d,[-9.2,5.7,2],[0,.8,0],[1,1.3,1]],[ball(2.6),0x6c6a5d,[-2,5.7,9.2],[0,.8,0],[1,1.3,1]]],c.x,c.z);
    put([[box(1.2,.5,1.2),DARK,[0,.25,0]],[tube(.3,.4,.9,8),STEEL,[0,.9,0]]],m.x+1,m.z-1);
    if(!done("cave"))lamp(0xb79bff,m.x+1,ground(m.x,m.z)+1.6,m.z-1,.3);
    if(hasEcho(s,"cave-fire")){const d=l.deeds[0];put([[ball(.3),0x5d5b52,[.5,.1,0]],[ball(.3),0x5d5b52,[-.5,.1,0]],[ball(.3),0x5d5b52,[0,.1,.5]],[cone(.3,.7,5),0xff9a3d,[0,.35,0]]],d.x,d.z,{lit:0xff7a20})}
  }else if(era==="ice-age"){
    const h=site("hearth"),g=site("glacier");
    for(const [dx,dz,k] of [[-6,-5,1.1],[3,-8,1.3],[7,-2,1]])put([[cone(2*k,3.4*k,7),0x8c735a,[0,1.7*k,0]],[box(.9,1.5,.2),0x2b211a,[0,.7,1.55*k],[-.45,0,0]],[tube(.04,.04,1.2,4),0x54402d,[.1,3.6*k,0],[0,0,.3]],[tube(.04,.04,1.2,4),0x54402d,[-.1,3.6*k,0],[0,0,-.3]]],h.x+dx,h.z+dz,{ry:-dx*.1});
    put([[ball(.3),0x77746c,[.6,.1,0]],[ball(.3),0x77746c,[-.6,.1,0]],[ball(.3),0x77746c,[0,.1,.6]],[ball(.3),0x77746c,[0,.1,-.6]],[cone(.32,.9,5),0xffa146,[0,.45,0]]],h.x-2,h.z-2,{lit:0xff7a20});
    for(let i=0;i<15;i++)put([[cone(3+i%4,14+(i*7)%15,5),i%3?0xa9d3e2:0xd5ecf2,[0,4,0],[.1*Math.sin(i),i,.12*Math.cos(i*3)]]],g.x-28+i*3.6,g.z-17+Math.sin(i*2)*5,{lit:0x1a4a63});
    put([[new THREE.OctahedronGeometry(.9),done("glacier")?0x6f8a96:0x86f0ff,[0,1.1,0],[0,0,0],[.7,1.6,.7]],[ball(.7),0xcfe6ee,[.7,.1,.2]],[ball(.6),0xcfe6ee,[-.7,.1,0]]],g.x-.8,g.z-1.6,{lit:done("glacier")?0x000000:0x3ad0f0});
    if(hasEcho(s,"cave-fire")){const r=l.refuges[0];
      put([[ball(3),0x77746c,[0,1.4,-5.2],[0,0,0],[1.9,1.2,.8]],[ball(2.2),0x6c6960,[-5.4,1,-2]],[ball(2.2),0x6c6960,[5.4,1,-2]],[box(10,.9,6),0x77746c,[0,4.5,-3],[.12,0,0]],[box(.5,.5,.05),0xb5482a,[-1,1.9,-2.75]],[box(1.1,.4,.05),0xb5482a,[.7,1.7,-2.7]],[box(.1,.5,.05),0x3a2b1e,[1.6,2.1,-2.72]],[cone(.3,.8,5),0xffa146,[0,.3,-.6]]],r.x,r.z,{lit:0x402008})}
    if(hasEcho(s,"cairn"))cairn(h.x-9,h.z+5,1);
    if(hasEcho(s,"seed-cache")){const d=l.deeds[0];put([[new THREE.CylinderGeometry(1,1.2,.35,9),0x6e5b41,[0,.15,0]],[ball(.3),0x8d8b82,[.9,.2,0]],[ball(.3),0x8d8b82,[-.8,.2,.4]]],d.x,d.z)}
  }else if(era==="neolithic"){
    const c=site("circle"),p=site("spring");
    for(let i=0;i<11;i++){const a=i/11*PI*2+.3,last=i===10,x=c.x+Math.cos(a)*8,z=c.z+Math.sin(a)*8;
      put([[box(1.5,3.8+(i%3)*.5,.85),i%2?0x9c9c93:0x8b8c84,last&&!done("circle")?[0,.4,0]:[0,1.9,0],last&&!done("circle")?[0,0,PI/2]:[0,0,.04*Math.sin(i*5)]]],x,z,{ry:-a+PI/2})}
    if(done("circle"))lamp(0x7df0c0,c.x,ground(c.x,c.z)+2.4,c.z,.5);
    put([[ball(.8),0x8b8c84,[1.6,.1,0]],[ball(.9),0x9c9c93,[-1.5,.1,.5]],[ball(.7),0x8b8c84,[0,.1,-1.6]],[new THREE.CylinderGeometry(1.3,1.3,.14,12),0x5ab0c4,[0,.2,0]]],p.x+1.5,p.z-1.5);
    for(const [dx,dz] of [[14,-8],[20,1],[15,8]])hut(l.camp.x+dx,l.camp.z+dz);
  }
  const k=l.camp,y=ground(k.x,k.z);
  if(hasShelter(s,era))put([[box(.14,2.3,.14),0x5d452f,[-1.5,1.1,1.1]],[box(.14,2.3,.14),0x5d452f,[1.5,1.1,1.1]],[box(3.6,.14,2.9),era==="ice-age"?0x9c8467:0x5f7440,[0,1.75,-.2],[.55,0,0]],[box(3.6,.1,1),0x6d5236,[0,.08,0]],[box(.12,1.5,2),0x6d5236,[-1.6,.6,-.3]],[box(.12,1.5,2),0x6d5236,[1.6,.6,-.3]]],k.x,k.z);
  else{const ring=new THREE.Mesh(new THREE.TorusGeometry(2.2,.07,6,32),new THREE.MeshBasicMaterial({color:0x8fe3c0,transparent:true,opacity:.7}));ring.rotation.x=PI/2;ring.position.set(k.x,y+.15,k.z);root.add(ring)}
  const colony=s.colonies?.[era];
  if(era==="ice-age"||era==="neolithic"){
    CANDIDATES.forEach((c,i)=>{
      const joined=colony?.residents.some(r=>r.id===c.id),home=era==="ice-age"?site("hearth"):{x:k.x+17,z:k.z-2};
      const x=joined?k.x-5+i*1.7:home.x-3.6+i*1.6,z=joined?k.z-4:home.z-3.8+i*.3,m=makePerson([0xa27b52,0x7d6a58,0x93705d][i]);
      m.position.set(x,ground(x,z),z);m.rotation.y=i*.6-.5;root.add(m);
    });
    if(colony)put([[box(1.2,.9,1),0x83684f,[0,.45,0]],[box(1.3,.12,1.1),0x5d452f,[0,.95,0]]],k.x+3.8,k.z+2.4);
    for(let i=0;i<(colony?.plots??0);i++){
      const parts=[[box(3,.16,3),0x5e4030,[0,.06,0]]];
      for(let a=0;a<4;a++)for(let b=0;b<4;b++)parts.push([cone(.11,.7,4),0xb9a84e,[-1.1+a*.73,.45,-1.1+b*.73]]);
      put(parts,k.x-9-(i%2)*3.6,k.z+1+Math.floor(i/2)*3.6);
    }
  }
  for(const d of l.deeds)if(!hasEcho(s,d.id)){const m=lamp(0xe8c66a,d.x,ground(d.x,d.z)+1.1,d.z,.13);m.userData.deed=true}
  return {pulses};
}
