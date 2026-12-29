// Trace locally installed font glyphs onto indexed contour loops. No font upload.
(function(G){'use strict';const T=G.THREE,N=320,EM=254,cache=new Map();
function reduce(points,eps){
 let a=points[0],b=points.at(-1),dx=b.x-a.x,dy=b.y-a.y,den=dx*dx+dy*dy,best=eps*eps,at=-1;
 for(let i=1;i<points.length-1;i++){
  let ux=points[i].x-a.x,uy=points[i].y-a.y,t=den?Math.min(1,Math.max(0,(ux*dx+uy*dy)/den)):0;
  let dist=(ux-dx*t)**2+(uy-dy*t)**2;if(dist>best){best=dist;at=i}
 }
 if(at<0)return [a,b];let left=reduce(points.slice(0,at+1),eps);left.pop();return left.concat(reduce(points.slice(at),eps));
}
function inside(pt,loop){let hit=false;for(let i=0,j=loop.length-1;i<loop.length;j=i++){
 let a=loop[i],b=loop[j];if((a.y>pt.y)!==(b.y>pt.y)&&pt.x<(b.x-a.x)*(pt.y-a.y)/(b.y-a.y)+a.x)hit=!hit;
}return hit}
// Marching squares at half coverage. Saddle cells keep diagonal strokes separated.
function contours(pix,n){
 const edges=new Map(),points=new Map(),stride=2*n;
 const table=[[],[[3,0]],[[0,1]],[[3,1]],[[1,2]],[[3,0],[1,2]],[[0,2]],[[3,2]],[[2,3]],[[2,0]],[[0,1],[2,3]],[[2,1]],[[1,3]],[[1,0]],[[0,3]],[]];
 for(let y=0;y<n-1;y++)for(let x=0;x<n-1;x++){
  let i=y*n+x,a=pix[i],b=pix[i+1],c=pix[i+n+1],d=pix[i+n];let code=(a>=128?1:0)|(b>=128?2:0)|(c>=128?4:0)|(d>=128?8:0);if(!code||code===15)continue;
  let k=2*y*stride+2*x,ids=[k+1,k+stride+2,k+2*stride+1,k+stride];
  for(let [f,t] of table[code]){let id=ids[f];edges.set(id,ids[t]);let u=[x+(127.5-a)/(b-a),x+1,x+(127.5-d)/(c-d),x][f],v=[y,y+(127.5-b)/(c-b),y+1,y+(127.5-a)/(d-a)][f];points.set(id,new T.Vector2(u,n-v))}
 }
 let rings=[];while(edges.size){let start=edges.keys().next().value,key=start,path=[];while(edges.has(key)){path.push(points.get(key));let next=edges.get(key);edges.delete(key);key=next}if(key!==start||path.length<4)continue;path.push(path[0]);let loop=reduce(path,.79);loop.pop();if(loop.length>=3&&Math.abs(T.ShapeUtils.area(loop))>3)rings.push(loop)}
 rings.sort((a,b)=>Math.abs(T.ShapeUtils.area(b))-Math.abs(T.ShapeUtils.area(a)));
 let shapes=[],parents=[],holes=[];
 for(let loop of rings){let parent=parents.slice().reverse().find(o=>inside(loop[0],o.loop));if(parent?.shape){let path=new T.Path(loop);parent.shape.holes.push(path);holes.push(loop);parents.push({loop})}else{let shape=new T.Shape(loop);shapes.push(shape);parents.push({loop,shape})}}
 return {shapes,holes};
}
function trace(ch,font){let key=font+':'+ch;if(cache.has(key))return cache.get(key);
 let canvas=document.createElement('canvas');canvas.width=canvas.height=N;let g=canvas.getContext('2d',{willReadFrequently:true});
 g.font='900 '+EM+'px '+(font==='serif'?'SimSun, STSong, serif':'"Microsoft YaHei", "PingFang SC", sans-serif');g.textAlign='center';g.textBaseline='alphabetic';let m=g.measureText(ch);g.fillText(ch,N/2,(N+m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2);
 let data=g.getImageData(0,0,N,N).data,mask=new Uint8Array(N*N);for(let i=0;i<mask.length;i++)mask[i]=data[i*4+3];
 let res=contours(mask,N);if(cache.size>=128)cache.delete(cache.keys().next().value);cache.set(key,res);return res;
}
function make(l){let group=new T.Group(),letters=[...l.text],portals=[];
 let face=new T.MeshStandardMaterial({color:l.color,metalness:l.finish==='metal'?.43:.04,roughness:l.finish==='metal'?.21:.46}),wall=new T.MeshStandardMaterial({color:l.side,metalness:.12,roughness:.38});
 for(let [i,ch] of letters.entries()){
  let {shapes,holes}=trace(ch,l.font);if(!shapes.length)continue;
  let bevel=l.bevel*EM/100,depth=l.thick*EM/100;
  let geo=new T.ExtrudeGeometry(shapes,{depth,bevelEnabled:bevel>0,bevelSegments:2,bevelSize:bevel,bevelThickness:bevel,curveSegments:2,steps:1});
  geo.translate(-N/2,-N/2,-depth/2);geo.scale(1/EM,1/EM,1/EM);let mesh=new T.Mesh(geo,[face,wall]);mesh.position.x=(i-(letters.length-1)/2)*(1+l.spacing/100);mesh.userData.index=i;group.add(mesh);
  for(let loop of holes){let box=new T.Box2().setFromPoints(loop),center=box.getCenter(new T.Vector2()),size=box.getSize(new T.Vector2());if(inside(center,loop)&&size.y>bevel*2+4)portals.push({mesh,point:new T.Vector3((center.x-N/2)/EM,(center.y-N/2)/EM,0),score:(ch==='智'?100000:0)+size.x*size.y})}
 }
 if(!group.children.length){face.dispose();wall.dispose()}
 group.userData.portal=portals.sort((a,b)=>b.score-a.score)[0];return group;
}
G.GlyphMesh={contours,make};})(globalThis);
