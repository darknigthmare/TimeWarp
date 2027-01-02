import {layoutOf,distToLine,HALF,WATER} from "./layouts.mjs";
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};
export function heightAt(x,z,era="permian"){
  const l=layoutOf(era),p=l.phase;
  let h=l.base+l.amp*(Math.sin(x*.045+p)*Math.cos(z*.04-p)+.4*Math.sin((x+z)*.11+p)+.14*Math.cos(z*.31+x*.07));
  for(const f of l.terrain){
    if(f.type==="hill"){h+=f.a*Math.exp(-(((x-f.x)**2+(z-f.z)**2)/(f.r*f.r)));continue}
    const d=f.points?distToLine(f.points,x,z):Math.hypot(x-f.x,z-f.z);
    if(d>=f.r)continue;
    const mixed=h+(f.y-h)*smooth((f.r-d)/(f.r*.6));
    h=f.type==="river"?Math.min(h,mixed):mixed;
  }
  const edge=Math.max(Math.abs(x),Math.abs(z))-(HALF-14);
  return edge>0?h+(Math.min(edge,18)/8)**2*3:h; // rim hills hide the map edge without walling off the sky
}
export function terrainGrid(size=HALF*2+60,segments=180,era="permian"){
  if(!Number.isInteger(segments)||segments<1||segments>512||!Number.isFinite(size)||size<=0)throw Error("Invalid terrain");
  const vertices=[],indices=[];
  for(let j=0;j<=segments;j++)for(let i=0;i<=segments;i++){
    const x=(i/segments-.5)*size,z=(j/segments-.5)*size;vertices.push(x,heightAt(x,z,era),z);
  }
  for(let j=0;j<segments;j++)for(let i=0;i<segments;i++){
    const a=j*(segments+1)+i,b=a+1,c=a+segments+1,d=c+1;indices.push(a,c,b,b,c,d);
  }
  return {vertices,indices};
}
const MAX_SLOPE=1.35;
export function moveBody(body,input,dt,{era="permian",water=WATER,obstacles=[]}={}){
  if(!Number.isFinite(dt)||dt<0||dt>.1)throw Error("Invalid timestep");
  const n={...body};
  const here=heightAt(n.x,n.z,era),wading=here<water-.15&&!input.mounted;
  const speed=(input.mounted?(input.sprint?10:6):input.crouch?2:input.sprint?7:4)*(wading?.65:1);
  const length=Math.max(1,Math.hypot(input.x,input.z)),sx=input.x*speed*dt/length,sz=input.z*speed*dt/length;
  const free=(x,z)=>{
    if(obstacles.some(o=>Math.hypot(x-o.x,z-o.z)<o.radius+.35&&Math.hypot(x-o.x,z-o.z)<=Math.hypot(n.x-o.x,n.z-o.z)))return false;
    const run=Math.hypot(x-n.x,z-n.z);
    return run<1e-9||(heightAt(x,z,era)-here)/run<MAX_SLOPE;
  };
  const clamp=v=>Math.max(-HALF,Math.min(HALF,v));
  // Try the full step, then slide along either axis.
  for(const [x,z] of [[n.x+sx,n.z+sz],[n.x+sx,n.z],[n.x,n.z+sz]])
    if(free(clamp(x),clamp(z))){n.x=clamp(x);n.z=clamp(z);break}
  const ground=heightAt(n.x,n.z,era),eye=input.crouch?1:1.7,floor=ground+eye;
  const swimming=n.y<water+.3&&ground<water-.6;
  n.vy=n.vy??0;
  const grounded=n.y<=floor+.03;
  if(swimming)n.vy=input.jump?2:-.25;
  else if(grounded&&input.jump)n.vy=5;
  else n.vy-=9.81*dt;
  n.y+=n.vy*dt;
  // Follow gentle descents instead of hopping down them.
  if(n.y<floor||grounded&&!swimming&&n.vy<=0&&n.y-floor<.25){n.y=floor;n.vy=0}
  return {...n,swimming,wet:ground<water-.1&&n.y<water+1.9,underwater:n.y<water};
}
