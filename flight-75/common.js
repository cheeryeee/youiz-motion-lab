import * as T from 'three';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
export const spans=[[377,781]],V=(...a)=>new T.Vector3(...a),pi=Math.PI;
const mix=(a,b,s)=>a+(b-a)*s,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>cl(x)**2*(3-2*cl(x)),ramp=(a,b,t)=>ease((t-a)/(b-a));
// Shape preserving Hermite splines. Timing is expressed in source frames, not milliseconds.
export function at(rows,t){let i=0;while(i<rows.length-2&&rows[i+1][0]<t)i++;let a=rows[i],b=rows[i+1],d=b[0]-a[0],u=cl((t-a[0])/d);return a.slice(1).map((x,j)=>{j++;const slope=k=>(rows[k+1][j]-rows[k][j])/(rows[k+1][0]-rows[k][0]),m=k=>{if(!k||k===rows.length-1)return 0;let l=slope(k-1),r=slope(k);return l*r>0?2*l*r/(l+r):0};return mix(x,b[j],ease(u))+d*u*(1-u)*((1-u)*m(i)-u*m(i+1))})}
const white=0xe5e5df,silver=0x9ea6ad,ink=0x212633,mid=0x495261,slate=0x343c49;
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
function group(p,name,...a){let o=put(p,new T.Group(),...a);o.name=name;return o}
function mesh(p,g,c,...a){let o=put(p,new T.Mesh(g,c.isMaterial?c:mat(c)),...a);o.castShadow=o.receiveShadow=true;return o}
function box(p,c,x,y,z,w,h,d,r=0){return mesh(p,r?new RoundedBoxGeometry(w,h,d,2,r):new T.BoxGeometry(w,h,d),c,x,y,z)}
function disc(p,c,x,y,z,r,d,n=64){let o=mesh(p,new T.CylinderGeometry(r,r,d,n),c,x,y,z);o.rotation.x=pi/2;return o}
function ring(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,8,96),c,x,y,z)}
function slab(p,c,x,y,z,w,h,d,hole){let s=new T.Shape();s.moveTo(-w/2,-h/2);s.lineTo(w/2,-h/2);s.lineTo(w/2,h/2);s.lineTo(-w/2,h/2);s.closePath();let cut=new T.Path();cut.absarc(-x,-y,hole,0,2*pi,true);s.holes.push(cut);return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false,curveSegments:64}),c,x,y,z)}

import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const mats=new Map();function mat(c){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,metalness:.025,roughness:.82}));return mats.get(c)}
const lit=c=>new T.MeshBasicMaterial({color:c});
function relief(p,c,pts,z,d=.008){let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));return mesh(p,new T.ExtrudeGeometry(s,{bevelEnabled:false,depth:d}),c,0,0,z)}
function oval(p,c,x,y,z,w,h,depth=.025){let o=mesh(p,new T.SphereGeometry(1,w<.05?6:18,w<.05?4:10),c,x,y,z);o.scale.set(w,h,depth);return o}
function wire(p,c,pts,r=.01){let curve=new T.CatmullRomCurve3(pts.map(q=>V(...q)));return mesh(p,new T.TubeGeometry(curve,Math.max(10,pts.length*2),r,6),c)}
function compact(g){let all=new Map();for(let o of [...g.children])if(o.isMesh&&!o.morphTargetInfluences){o.updateMatrix();let a=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();a.applyMatrix4(o.matrix);a.clearGroups();a.deleteAttribute('uv');if(!all.has(o.material))all.set(o.material,[]);all.get(o.material).push(a);g.remove(o)}for(let [m,gs] of all){let a=mergeGeometries(gs);let obj=mesh(g,a,m);obj.name=g.name+'_surface';for(let geo of gs)geo.dispose()}}
function rng(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
export {T,group,mesh,box,disc,ring,slab,white,silver,ink,mid,slate,relief,oval,wire,compact,rng,lit,ramp,cl,mix};
