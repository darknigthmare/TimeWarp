// Headless player: walks the real terrain through advance()/act(), so it meets the same slopes, trees and predators.
import {layoutOf,HALF,WATER} from "../../src/layouts.mjs";
import {heightAt} from "../../src/terrain.mjs";
import {scenery} from "../../src/scenery.mjs";
import {advance,act,eraOf,bag,recover} from "../../src/simulation.mjs";
import {toolOf} from "../../src/crafting.mjs";
const CELL=2.5,N=Math.floor(HALF*2/CELL),key=(i,j)=>j*N+i,pos=i=>-HALF+(i+.5)*CELL,cell=v=>Math.max(0,Math.min(N-1,Math.floor((v+HALF)/CELL)));
const grids=new Map();
function grid(era){
  if(grids.has(era))return grids.get(era);
  const h=new Float32Array(N*N),blocked=new Uint8Array(N*N),camp=layoutOf(era).camp;
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const y=heightAt(pos(i),pos(j),era);h[key(i,j)]=y;if(y<WATER-.5)blocked[key(i,j)]=1}
  for(const o of [...scenery(era),{...camp,radius:1.9}])
    for(let j=cell(o.z-o.radius-2);j<=cell(o.z+o.radius+2);j++)for(let i=cell(o.x-o.radius-2);i<=cell(o.x+o.radius+2);i++)
      if(Math.hypot(pos(i)-o.x,pos(j)-o.z)<o.radius+.7)blocked[key(i,j)]=1;
  const g={h,blocked};grids.set(era,g);return g;
}
// Dry route (wading allowed, swimming not). Returns null when a place cannot be reached on foot.
export function route(era,from,to,reach=3){
  const {h,blocked}=grid(era),start=key(cell(from.x),cell(from.z)),cost=new Map([[start,0]]),prev=new Map(),buckets=[[start]],closed=new Set();
  for(let b=0;b<buckets.length;b++)for(const k of buckets[b]??[]){
    if(closed.has(k))continue;closed.add(k);
    const i=k%N,j=(k-i)/N;
    if(Math.hypot(pos(i)-to.x,pos(j)-to.z)<=reach){
      const path=[];for(let c=k;c!==undefined;c=prev.get(c))path.unshift({x:pos(c%N),z:pos(Math.floor(c/N))});
      return {path,length:cost.get(k)};
    }
    for(let dj=-1;dj<=1;dj++)for(let di=-1;di<=1;di++){
      const a=i+di,c=j+dj,q=key(a,c);
      if(!di&&!dj||a<0||c<0||a>=N||c>=N||blocked[q]||closed.has(q))continue;
      if(di&&dj&&(blocked[key(a,j)]||blocked[key(i,c)]))continue;
      const run=CELL*Math.hypot(di,dj);if((h[q]-h[k])/run>1.1)continue;
      const total=cost.get(k)+run;if(total>=(cost.get(q)??Infinity))continue;
      cost.set(q,total);prev.set(q,k);(buckets[Math.floor(total)]??=[]).push(q);
    }
  }
  return null;
}
export class Bot{
  constructor(state,body,{dt=1/20,sprint=true,torch=true}={}){Object.assign(this,{state,body,dt,sprint,torch,log:[],bites:0,deaths:0,walked:0})}
  do(action){const r=act(this.state,this.body,action);this.state=r.state;this.body=r.body;this.log.push(...r.events);return r.events}
  tick(input={x:0,z:0}){
    const p=this.body,r=advance(this.state,this.body,input,this.dt);this.state=r.state;this.body=r.body;
    this.walked+=Math.hypot(r.body.x-p.x,r.body.z-p.z);
    for(const e of r.events){this.log.push(e);if(e.type==="bite")this.bites++;
      if(e.type==="death"){this.deaths++;const back=recover(this.state);this.state=back.state;this.body=back.body}}
    return r.events;
  }
  wait(s){for(let t=0;t<s;t+=this.dt)this.tick()}
  care(){
    const v=this.state.survivor,c=bag(this.state).counts;
    if(v.thirst<45&&c.water)this.do("drink");if(v.hunger<45&&c.food)this.do("eat");
    const threat=this.state.ecosystems[eraOf(this.state)].predators.some(p=>["stalk","charge"].includes(p.mode)&&Math.hypot(p.x-this.body.x,p.z-this.body.z)<22);
    if(this.torch&&threat&&!this.state.torch&&toolOf(bag(this.state),"torch")&&!this.body.swimming)this.do("torch");
  }
  go(to,reach=3){
    for(let attempt=0;attempt<4;attempt++){
      const r=route(eraOf(this.state),this.body,to,Math.max(1.8,reach-.6)),deaths=this.deaths;
      if(!r)throw Error(`Inaccessible : ${eraOf(this.state)} ${to.id??to.x+","+to.z}`);
      let stuck=0,rest=false;
      for(const p of [...r.path.slice(1),to]){
        while(Math.hypot(p.x-this.body.x,p.z-this.body.z)>1){
          if(Math.hypot(to.x-this.body.x,to.z-this.body.z)<=reach)return this;
          const x=this.body.x,z=this.body.z,d=Math.hypot(p.x-x,p.z-z);
          if(this.state.survivor.stamina<5)rest=true;else if(this.state.survivor.stamina>60)rest=false;
          this.body.yaw=Math.atan2(-(p.x-x),-(p.z-z));this.care();
          this.tick({x:(p.x-x)/d,z:(p.z-z)/d,sprint:this.sprint&&!rest});
          if(this.deaths>deaths)break;
          if(Math.hypot(this.body.x-x,this.body.z-z)<.01&&++stuck>60)break;
        }
        if(this.deaths>deaths||stuck>60)break;
      }
      if(Math.hypot(to.x-this.body.x,to.z-this.body.z)<=reach)return this;
    }
    throw Error(`Bloqué : ${eraOf(this.state)} ${to.id??""} en ${this.body.x.toFixed(0)},${this.body.z.toFixed(0)}`);
  }
  gather(kind,total){
    for(let guard=0;(bag(this.state).counts[kind]??0)<total&&guard<40;guard++){
      const nodes=this.state.ecosystems[eraOf(this.state)].nodes.filter(n=>n.kind===kind&&n.stock>0&&!this.skip?.has(n.id))
        .sort((a,b)=>Math.hypot(a.x-this.body.x,a.z-this.body.z)-Math.hypot(b.x-this.body.x,b.z-this.body.z));
      if(!nodes.length)throw Error("Plus de "+kind);
      const n=nodes[0];
      try{this.go(n,2.6)}catch{(this.skip??=new Set()).add(n.id);continue}
      while((bag(this.state).counts[kind]??0)<total){
        const before=bag(this.state).counts[kind]??0;
        try{this.do("use")}catch{break}
        this.wait(.4);
        if((bag(this.state).counts[kind]??0)===before){(this.skip??=new Set()).add(n.id);break}
      }
    }
    return this;
  }
}
