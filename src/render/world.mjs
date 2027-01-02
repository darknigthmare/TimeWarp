import {THREE,merge,solid,ball,cone,tube,box,disposeTree} from "./geometry.mjs";
import {heightAt,terrainGrid} from "../terrain.mjs";
import {layoutOf,distToLine,rng,seedOf,WATER,HALF} from "../layouts.mjs";
import {scenery} from "../scenery.mjs";
import {buildLandmarks} from "./landmarks.mjs";
import {daylight,dayPhase} from "../climate.mjs";
const LOOK={
  permian:{low:0x5d5237,high:0x6f7445,path:0x8b7650,rock:0x75695a,water:0x3c5a4d,sky:0x7fa39a,haze:0xb7b896,leaf:0x55703a,fog:.0085,tuft:0x8a9350},
  jurassic:{low:0x3e4f2a,high:0x4f6b33,path:0x7c6a45,rock:0x67655a,water:0x2f6268,sky:0x6da7bf,haze:0xb4cfae,leaf:0x2f5a31,fog:.0095,tuft:0x5d8a3a},
  "ice-age":{low:0xb9c3c4,high:0xdfe7ea,path:0xa39c8c,rock:0x7d8790,water:0x4f7f95,sky:0x86a8c8,haze:0xd6dfe6,leaf:0x6b5a4a,fog:.0075,tuft:0xa99f78},
  neolithic:{low:0x77823f,high:0x93994c,path:0xa98f5f,rock:0x8a897f,water:0x39718a,sky:0x6ea6d2,haze:0xe2d8b4,leaf:0x5f7f38,fog:.006,tuft:0xb0a452}
};
const TREES={
  lycopod:()=>[[tube(.16,.3,6.4,6),0x5d4a35,[0,3.2,0]],...Array.from({length:7},(_,i)=>[cone(.16,2.1,4),i%2?0x55703a:0x64813f,[Math.cos(i*.9)*.8,6.5,Math.sin(i*.9)*.8],[Math.sin(i*.9)*1.15,0,-Math.cos(i*.9)*1.15]])],
  conifer:()=>[[tube(.2,.42,7,6),0x4f3b2a,[0,3.5,0]],[cone(2.3,3.6,7),0x2b5230,[0,4.6,0]],[cone(1.8,3.2,7),0x336038,[0,6.6,0]],[cone(1.1,2.8,7),0x3f7040,[0,8.6,0]]],
  bare:()=>[[tube(.07,.18,3,5),0x54463a,[0,1.5,0]],[tube(.03,.08,1.6,4),0x54463a,[.5,2.5,0],[0,0,-.9]],[tube(.03,.08,1.4,4),0x5f5143,[-.4,2.1,.1],[0,0,.9]],[ball(.5),0xe9f0f2,[0,.05,0],[0,0,0],[1.6,.35,1.6]]],
  oak:()=>[[tube(.22,.36,2.8,6),0x5e4a35,[0,1.4,0]],[ball(1.7),0x5f7f38,[0,3.7,0],[0,0,0],[1.15,.8,1.1]],[ball(1.1),0x6f9142,[1,3.2,.4]],[ball(1.1),0x557332,[-.9,3.3,-.5]]]
};
const NODES={
  wood:()=>[[tube(.14,.18,1.7,6),0x9a7347,[0,.16,0],[0,.3,PI2]],[tube(.1,.14,1.3,6),0xb08652,[.1,.38,.12],[0,-.5,PI2]],[tube(.08,.11,1.4,6),0x86623c,[0,.15,-.3],[0,.1,PI2]]],
  stone:()=>[[ball(.5,0),0xaab0b5,[0,.28,0],[.3,.4,0],[1,.75,.9]],[ball(.28,0),0xc0c5c8,[.5,.16,.2]],[ball(.22,0),0x959ba0,[-.45,.12,.25]]],
  fiber:()=>Array.from({length:9},(_,i)=>[cone(.06,1.1,4),i%2?0xc7d67a:0xa6ba5a,[Math.cos(i*.7)*.2,.5,Math.sin(i*.7)*.2],[Math.sin(i*.7)*.4,0,-Math.cos(i*.7)*.4]]),
  food:()=>[[ball(.45),0x55783a,[0,.4,0],[0,0,0],[1.2,.9,1.1]],...Array.from({length:8},(_,i)=>[ball(.09,0),0xe05a3a,[Math.cos(i*.8)*.5,.35+(i%3)*.16,Math.sin(i*.8)*.46]])],
  water:()=>[[new THREE.CylinderGeometry(.7,.75,.1,10),0x9be2ef,[0,.05,0]],[ball(.2,0),0xaab0b5,[.7,.05,.2]],[ball(.24,0),0x959ba0,[-.6,.05,.4]]]
};
const PI2=Math.PI/2;
function sway(material,clock,amount){
  // three keys programs on the callback source, which is the same for every amount.
  material.customProgramCacheKey=()=>"sway"+amount;
  material.onBeforeCompile=sh=>{
    sh.uniforms.uTime=clock;
    sh.vertexShader="uniform float uTime;\n"+sh.vertexShader.replace("#include <begin_vertex>",`#include <begin_vertex>
      vec4 wp=modelMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
      float w=sin(uTime*1.6+wp.x*.22+wp.z*.17)+.5*sin(uTime*3.1+wp.x*.6);
      transformed.x+=w*${amount.toFixed(3)}*max(0.,position.y);`);
  };
  return material;
}
export class World{
  constructor(scene){
    this.scene=scene;this.time={value:0};this.group=new THREE.Group();this.dynamic=new THREE.Group();scene.add(this.group,this.dynamic);
    this.hemi=new THREE.HemisphereLight(0xffffff,0x9a8c70,1);
    this.sun=new THREE.DirectionalLight(0xffffff,2);this.sun.shadow.mapSize.set(2048,2048);
    const c=this.sun.shadow.camera;c.left=c.bottom=-46;c.right=c.top=46;c.near=1;c.far=190;this.sun.shadow.bias=-.0006;this.sun.shadow.normalBias=.05;
    scene.add(this.hemi,this.sun,this.sun.target);
    // Fixed light count: toggling visibility would recompile every material mid-game.
    this.fires=Array.from({length:3},()=>{const p=new THREE.PointLight(0xff9440,0,22,1.6);scene.add(p);return p});
    this.sky=new THREE.Mesh(new THREE.SphereGeometry(420,24,14),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
      uniforms:{top:{value:new THREE.Color()},haze:{value:new THREE.Color()},sunDir:{value:new THREE.Vector3(0,1,0)},night:{value:0},storm:{value:0},uTime:this.time},
      vertexShader:"varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:`uniform vec3 top,haze,sunDir;uniform float night,storm,uTime;varying vec3 d;
        float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
        void main(){vec3 n=normalize(d);float e=max(0.,n.y);vec3 c=mix(haze,top,pow(e,.55));
          float s=max(0.,dot(n,sunDir));c+=vec3(1.,.72,.42)*(pow(s,350.)*2.+pow(s,9.)*.2)*(1.-night);
          vec3 g=floor(n*170.);c+=vec3(step(.9985,h(g)))*night*smoothstep(.05,.3,n.y)*.8;
          float r=abs(n.y-.42+.09*sin(n.x*5.+uTime*.12)+.05*sin(n.z*13.-uTime*.2));
          c+=vec3(.42,.3,.9)*smoothstep(.07,0.,r)*storm*(.55+.45*sin(uTime*.5+n.x*9.));
          gl_FragColor=vec4(c,1.);
          #include <colorspace_fragment>
        }`}));
    this.sky.frustumCulled=false;scene.add(this.sky);scene.fog=new THREE.FogExp2(0xffffff,.008);
  }
  build(era,s,quality){
    disposeTree(this.group);this.era=era;this.look=LOOK[era];this.nodes=new Map();
    const g=this.group,look=this.look,l=layoutOf(era),r=rng(seedOf(era+":grass"));
    const ground=this.ground=(x,z)=>heightAt(x,z,era);
    const grid=terrainGrid(HALF*2+80,190,era),geo=new THREE.BufferGeometry();
    geo.setAttribute("position",new THREE.Float32BufferAttribute(grid.vertices,3));geo.setIndex(grid.indices);geo.computeVertexNormals();
    const roads=l.terrain.filter(f=>f.type==="path"),color=new Float32Array(grid.vertices.length),c=new THREE.Color(),t=new THREE.Color(),nrm=geo.attributes.normal;
    for(let i=0;i<color.length;i+=3){
      const x=grid.vertices[i],h=grid.vertices[i+1],z=grid.vertices[i+2],n=.5+.5*Math.sin(x*.19+Math.sin(z*.13)*2)*Math.cos(z*.17);
      c.set(look.low).lerp(t.set(look.high),Math.max(0,Math.min(1,h*.12+n*.6)));
      let d=99;for(const f of roads)d=Math.min(d,distToLine(f.points,x,z));
      if(d<4)c.lerp(t.set(look.path),.75*(1-d/4));
      if(h<WATER+.55)c.lerp(t.set(look.path).multiplyScalar(.62),Math.min(1,(WATER+.55-h)*1.3));
      const steep=1-nrm.getY(i/3);if(steep>.12)c.lerp(t.set(look.rock),Math.min(1,(steep-.12)*5));
      c.multiplyScalar(.9+.2*n);color.set([c.r,c.g,c.b],i);
    }
    geo.setAttribute("color",new THREE.BufferAttribute(color,3));
    const land=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:1}));land.receiveShadow=true;g.add(land);
    const wm=new THREE.MeshStandardMaterial({color:look.water,transparent:true,opacity:.84,roughness:.16,metalness:.25});
    wm.onBeforeCompile=sh=>{sh.uniforms.uTime=this.time;
      sh.vertexShader="varying vec3 vW;\n"+sh.vertexShader.replace("#include <begin_vertex>","#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;");
      sh.fragmentShader="uniform float uTime;varying vec3 vW;\n"+sh.fragmentShader.replace("#include <normal_fragment_maps>",`#include <normal_fragment_maps>
        vec2 q=vW.xz;vec2 k=vec2(cos(q.x*1.3+uTime*1.1+sin(q.y*.7))+.6*cos(q.x*2.9-uTime*1.7+q.y),cos(q.y*1.5-uTime*.9+sin(q.x*.8))+.6*cos(q.y*3.1+uTime*1.5-q.x));
        normal=normalize(normal+(viewMatrix*vec4(k.x,0.,k.y,0.)).xyz*.07);`)};
    const water=new THREE.Mesh(new THREE.PlaneGeometry(HALF*2+80,HALF*2+80),wm);water.rotation.x=-PI2;water.position.y=WATER;water.receiveShadow=true;g.add(water);
    const m=new THREE.Matrix4(),q=new THREE.Quaternion(),up=new THREE.Vector3(0,1,0),v=new THREE.Vector3(),sc=new THREE.Vector3();
    const chunks=(items,make,mat,shadow,size=75)=>{
      const cells=new Map();for(const o of items){const k=Math.floor(o.x/size)+","+Math.floor(o.z/size);(cells.get(k)??cells.set(k,[]).get(k)).push(o)}
      const geometry=merge(make());
      for(const list of cells.values()){
        const im=new THREE.InstancedMesh(geometry,mat,list.length);
        list.forEach((o,i)=>im.setMatrixAt(i,m.compose(v.set(o.x,ground(o.x,o.z)+(o.dy??-.08),o.z),q.setFromAxisAngle(up,o.rot),sc.setScalar(o.s))));
        im.castShadow=shadow;im.receiveShadow=true;im.computeBoundingSphere();g.add(im);
      }
    };
    const set=scenery(era);
    chunks(set.filter(o=>o.kind==="tree"),TREES[l.trees.kind],sway(solid(),this.time,.008),true);
    chunks(set.filter(o=>o.kind==="rock"),()=>[[ball(1),look.rock,[0,.2,0],[0,0,0],[1,.8,.9]],[ball(.5),look.rock,[.7,.1,.4]]],solid(),true);
    chunks(set.filter(o=>o.kind==="wall"),()=>[[ball(1.05),0x6c6a5d,[0,.6,0],[0,0,0],[.95,1.7,.95]],[ball(.7),0x5e5c50,[0,1.8,.2],[0,0,0],[1.2,.9,1.2]]],solid(),true);
    const tufts=[],count=quality==="low"?2600:11000;
    for(let i=0;i<count;i++){
      const x=(r()*2-1)*HALF,z=(r()*2-1)*HALF,h=ground(x,z);
      if(h<WATER+(era==="permian"?-.15:.2)||Math.sin(x*.11)*Math.cos(z*.09)+r()<.1)continue;
      if(roads.some(f=>distToLine(f.points,x,z)<2.4)||l.cave&&Math.hypot(x-l.cave.x,z-l.cave.z)<l.cave.r)continue;
      tufts.push({x,z,s:(.5+r()*.8)*(l.ground==="reed"?1.35:1),rot:r()*6.28,dy:0});
    }
    const blade=l.ground==="fern"?[1.15,.1]:l.ground==="reed"?[.18,.045]:[.35,.05];
    chunks(tufts,()=>Array.from({length:5},(_,i)=>[new THREE.ConeGeometry(blade[1],.62,3),i%2?look.tuft:look.leaf,[Math.cos(i*1.26)*.12,.27,Math.sin(i*1.26)*.12],[Math.sin(i*1.26)*blade[0],0,-Math.cos(i*1.26)*blade[0]]]),
      sway(solid(),this.time,.16),false,50);
    for(const n of s.ecosystems[era].nodes){
      const mesh=new THREE.Mesh(merge(NODES[n.kind]()),solid(n.kind==="water"?{emissive:0x2a7f92,emissiveIntensity:.5}:{}));
      mesh.position.set(n.x,Math.max(ground(n.x,n.z),n.kind==="water"?WATER+.02:-99),n.z);mesh.rotation.y=(n.x*7+n.z)%6.28;mesh.castShadow=true;g.add(mesh);this.nodes.set(n.id,mesh);
    }
    if(era==="permian"){
      this.smoke=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1,1),new THREE.MeshStandardMaterial({color:0x3b3a38,transparent:true,opacity:.34,depthWrite:false,roughness:1}),24);
      this.smoke.frustumCulled=false;g.add(this.smoke);
    }else this.smoke=null;
    this.landmarks=buildLandmarks(era,s,ground,g);
    this.beacon=new THREE.Mesh(new THREE.CylinderGeometry(.25,.25,60,8,1,true),new THREE.MeshBasicMaterial({color:0x8fe3c0,transparent:true,opacity:.16,depthWrite:false,side:THREE.DoubleSide,fog:false}));
    g.add(this.beacon);
  }
  setTarget(t){this.beacon.visible=!!t;if(t)this.beacon.position.set(t.x,this.ground(t.x,t.z)+30,t.z)}
  update(s,cam,dt,inCave){
    this.time.value+=dt;const T=this.time.value,l=layoutOf(this.era),look=this.look;
    for(const n of s.ecosystems[this.era].nodes){const m=this.nodes.get(n.id);if(m){m.visible=n.stock>0;m.scale.setScalar(.6+.4*n.stock/n.max)}}
    for(const p of this.landmarks.pulses)p.scale.setScalar(1+.28*Math.sin(T*3+p.position.x));
    const day=daylight(s.clock),a=(dayPhase(s.clock)-.25)*Math.PI*2,night=1-day,storm=Math.min(1,(s.divergence??0)/60);
    const dir=new THREE.Vector3(Math.cos(a),Math.max(.28,Math.abs(Math.sin(a))),.45).normalize(),dusk=Math.max(0,1-Math.abs(day-.45)*2.4);
    const top=new THREE.Color(look.sky).lerp(new THREE.Color(0x0a1428),night*.93),haze=new THREE.Color(look.haze).lerp(new THREE.Color(0xe58a4e),dusk*.55).lerp(new THREE.Color(0x131f33),night*.93);
    const u=this.sky.material.uniforms;u.top.value.copy(top);u.haze.value.copy(haze);u.night.value=night;u.storm.value=storm;u.sunDir.value.set(Math.cos(a),Math.sin(a),.45).normalize();
    this.sky.position.copy(cam);this.scene.fog.color.copy(haze).multiplyScalar(inCave?.12:1);this.scene.fog.density=look.fog*(1+night*.3);
    this.sun.color.set(0xfff0d4).lerp(new THREE.Color(0xff9c5c),dusk*.7).lerp(new THREE.Color(0x8fb0e8),night);
    this.sun.intensity=(.5+2.6*day)*(inCave?.1:1);this.hemi.intensity=(.6+1.7*day)*(inCave?.14:1);this.hemi.color.copy(top).lerp(new THREE.Color(0xffffff),.5);
    // Snap the shadow frustum to texels so edges do not crawl while walking.
    const k=92/2048,x=Math.round(cam.x/k)*k,z=Math.round(cam.z/k)*k;this.sun.target.position.set(x,cam.y-1.7,z);this.sun.position.copy(this.sun.target.position).addScaledVector(dir,95);
    const fires=s.fires?.[this.era]??[];
    while(this.dynamic.children.length<fires.length){const f=new THREE.Mesh(merge([[tube(.07,.09,1.1,5),0x4c3524,[0,.12,0],[0,.5,PI2]],[tube(.07,.09,1.1,5),0x4c3524,[0,.16,0],[0,-.7,PI2]],[cone(.28,.9,5),0xffa146,[0,.5,0]],[cone(.15,.6,5),0xffe08a,[.05,.45,.05]]]),solid({emissive:0xff6a10,emissiveIntensity:.7}));this.dynamic.add(f)}
    this.dynamic.children.forEach((f,i)=>{f.visible=i<fires.length;if(f.visible){f.position.set(fires[i].x,this.ground(fires[i].x,fires[i].z),fires[i].z);f.scale.set(1,.85+.2*Math.sin(T*11+i),1)}});
    // Static hearths compete with campfires for the three lights; the closest win.
    const warm=[...fires.map(f=>({x:f.x,z:f.z}))];
    if(this.era==="ice-age"){const h=l.sites[0];warm.push({x:h.x-2,z:h.z-2});if(s.echoes?.includes("cave-fire"))warm.push({x:l.refuges[0].x,z:l.refuges[0].z-.6})}
    if(this.era==="jurassic"&&s.echoes?.includes("cave-fire"))warm.push(l.deeds[0]);
    warm.sort((p,q)=>Math.hypot(p.x-cam.x,p.z-cam.z)-Math.hypot(q.x-cam.x,q.z-cam.z));
    this.fires.forEach((p,i)=>{const f=warm[i];p.intensity=f?(16+3*Math.sin(T*9+i*2)):0;if(f)p.position.set(f.x,this.ground(f.x,f.z)+1,f.z)});
    if(this.smoke){const o=l.landmark,m=new THREE.Matrix4(),y=this.ground(o.x,o.z);
      for(let i=0;i<24;i++){const t=(i/24+T*.016)%1,k=1.2+t*9;m.makeScale(k,k,k).setPosition(o.x+12+t*26+Math.sin(i*9)*t*4,y+6+t*62,o.z-7+Math.cos(i*7)*t*4);this.smoke.setMatrixAt(i,m)}
      this.smoke.instanceMatrix.needsUpdate=true}
  }
}
