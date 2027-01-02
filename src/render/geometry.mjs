import * as THREE from "../../vendor/three/three.module.min.js";
export {THREE};
const M=new THREE.Matrix4(),Q=new THREE.Quaternion(),E=new THREE.Euler();
// Merge coloured primitives into one flat-shaded geometry: one draw call per creature, tree or landmark.
// part: [geometry, colour, [x,y,z], [rx,ry,rz]?, [sx,sy,sz]?]
export function merge(parts){
  const pos=[],col=[],c=new THREE.Color();
  for(const [g,color,p=[0,0,0],r=[0,0,0],s=[1,1,1]] of parts){
    const k=(g.index?g.toNonIndexed():g).clone();
    M.compose(new THREE.Vector3(...p),Q.setFromEuler(E.set(...r)),new THREE.Vector3(...s));k.applyMatrix4(M);
    c.set(color);
    const a=k.attributes.position.array;
    for(let i=0;i<a.length;i++)pos.push(a[i]);
    for(let i=0;i<a.length/3;i++)col.push(c.r,c.g,c.b);
    g.dispose();k.dispose();
  }
  const out=new THREE.BufferGeometry();
  out.setAttribute("position",new THREE.Float32BufferAttribute(pos,3));
  out.setAttribute("color",new THREE.Float32BufferAttribute(col,3));
  out.computeVertexNormals();
  return out;
}
export const solid=(extra={})=>new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.95,...extra});
export const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z),ball=(r,d=1)=>new THREE.IcosahedronGeometry(r,d),
  cone=(r,h,n=6)=>new THREE.ConeGeometry(r,h,n),tube=(a,b,h,n=6)=>new THREE.CylinderGeometry(a,b,h,n);
export function disposeTree(root){
  root.traverse(o=>{if(o.geometry)o.geometry.dispose();for(const m of [o.material].flat())m?.dispose?.();if(o.isInstancedMesh)o.dispose()});
  root.clear();
}
