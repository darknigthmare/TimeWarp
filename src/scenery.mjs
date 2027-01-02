// Deterministic set dressing. Trees and rocks are solid, so the headless playtest meets the same obstacles as a player.
import {layoutOf,rng,seedOf,distToLine,HALF,WATER} from "./layouts.mjs";
import {heightAt} from "./terrain.mjs";
const cache=new Map();
const near=(list,x,z,d)=>list.some(p=>Math.hypot(p.x-x,p.z-z)<d);
export function scenery(era){
  if(cache.has(era))return cache.get(era);
  const l=layoutOf(era),r=rng(seedOf(era+":scenery")),items=[],keep=[...l.sites,...l.deeds,...l.refuges,l.spawn];
  const roads=l.terrain.filter(f=>f.type==="path").map(f=>f.points);
  const clear=(x,z,road)=>!near(keep,x,z,9)&&Math.hypot(x-l.camp.x,z-l.camp.z)>13&&!roads.some(p=>distToLine(p,x,z)<road)
    &&!(l.cave&&Math.hypot(x-l.cave.x,z-l.cave.z)<l.cave.r+7);
  const scatter=(count,make,test)=>{
    for(let tries=0,n=0;n<count&&tries<count*12;tries++){
      const x=(r()*2-1)*(HALF-4),z=(r()*2-1)*(HALF-4),h=heightAt(x,z,era);
      if(!test(x,z,h))continue;
      items.push(make(x,z));n++;
    }
  };
  // Groves rather than an even sprinkle: noise opens clearings and sightlines.
  const grove=(x,z)=>Math.sin(x*.05+l.phase)*Math.cos(z*.045)+Math.sin((x-z)*.03)>-.35;
  for(const [x,z,radius] of l.solids)items.push({kind:"prop",x,z,s:1,rot:0,radius});
  scatter(l.trees.count,(x,z)=>({kind:"tree",x,z,s:.75+r()*.7,rot:r()*6.28,radius:.35}),
    (x,z,h)=>h>WATER+.25&&grove(x,z)&&clear(x,z,5)&&!near(items,x,z,3)&&!l.solids.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+2));
  scatter(46,(x,z)=>{const s=.6+r()*1.5;return {kind:"rock",x,z,s,rot:r()*6.28,radius:s*.75}},
    (x,z,h)=>h>WATER-.4&&clear(x,z,6)&&!near(items,x,z,3.5)&&!l.solids.some(p=>Math.hypot(p[0]-x,p[1]-z)<p[2]+2.5));
  if(l.cave){
    const {x:cx,z:cz,r:cr,open}=l.cave;
    for(let i=0;i<16;i++){
      const a=i/16*Math.PI*2;
      if(Math.abs(Math.atan2(Math.sin(a-open),Math.cos(a-open)))<.5)continue;
      items.push({kind:"wall",x:cx+Math.cos(a)*cr,z:cz+Math.sin(a)*cr,s:3.1,rot:a,radius:2.1});
    }
  }
  cache.set(era,items);
  return items;
}
