// 2D compositing at a design resolution of 1280 x 720. Positions are per shot.
(function(G){'use strict';
const T=G.THREE,clamp=(v,a,b)=>Math.max(a,Math.min(v,b)),smooth=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function parse(items=[]){
 if(!Array.isArray(items)||items.length>24)throw Error('每镜最多 24 个平面图层');
 return items.map(item=>{
  if(!item||!['back','front','pin','plane','solid'].includes(item.kind))throw Error('未知图层');
  let l={kind:item.kind,text:item.text??'FOCUS',color:item.color??'#fa5323',visible:item.visible??true};
  if(typeof l.text!=='string'||l.text.length>60||typeof l.visible!=='boolean'||typeof l.color!=='string'||!/^#[0-9a-f]{6}$/i.test(l.color))throw Error('图层文字或颜色无效');
  for(let [k,d,min,max] of [['x',640,-640,1920],['y',180,-360,1080],['size',l.kind==='pin'?24:200,10,item.image?2600:520],['delay',0,0,95],['depth',l.kind==='back'?1:0,-4,4]]){
   let v=item[k]??d;if(!Number.isFinite(v)||v<min||v>max)throw Error('图层参数超出范围：'+k);l[k]=v;
  }
  if(l.kind==='plane'||l.kind==='solid')SpaceLayers.validate(l,item);
  if(item.image!==undefined)MGImages.validate(l,item);
  if(l.kind==='pin'){
   l.path=item.path??'';if(typeof l.path!=='string'||l.path.length>300)throw Error('标注目标无效');
   if(!Array.isArray(item.point)||item.point.length!==3||!item.point.every(n=>Number.isFinite(n)&&Math.abs(n)<1e9))throw Error('标注点无效');l.point=item.point.slice();
  }return l;
 });
}
function project(v,cam){let local=v.clone().applyMatrix4(cam.matrixWorldInverse);v.project(cam);return {x:(v.x+1)*640,y:(1-v.y)*360,scale:11/-local.z,ok:local.z<0&&Math.abs(v.z)<=1}}
function target(root,path){if(!path)return root;if(path.startsWith('@'))return root.getObjectByName(path.slice(1));let node=root;for(let i of path.split('/')){if(!/^\d+$/.test(i))return;node=node.children[Number(i)];if(!node)return}return node}
function pinPosition(l,root,cam){let n=target(root,l.path);if(!n)return;let v=new T.Vector3(...l.point).applyMatrix4(n.matrixWorld);return project(v,cam)}
function pick(root,cam,x,y){let ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x*2-1,1-y*2),cam);let hit=ray.intersectObject(root,true).find(i=>i.object.isMesh&&i.object.visible);if(!hit)return;let n=hit.object,path=[];while(n!==root){path.unshift(n.parent.children.indexOf(n));n=n.parent}return {path:path.join('/'),point:hit.object.worldToLocal(hit.point.clone()).toArray()}}
function title(g,l,cam,a){
 let base=project(new T.Vector3(0,0,-l.depth),cam);if(!base.ok)return;
 let scale=clamp(base.scale*(11+l.depth)/11,.2,4),angle=-new T.Euler().setFromQuaternion(cam.quaternion,'YXZ').z;
 g.translate(base.x,base.y);g.rotate(-angle);g.scale(scale,scale);g.translate(l.x-640,l.y-360+36*(1-a));
 if(l.image)return MGImages.draw(g,l);
 g.font='900 '+l.size+'px Arial, Microsoft YaHei, sans-serif';g.fillStyle=l.color;g.textAlign='center';g.textBaseline='alphabetic';let m=g.measureText(l.text);let cap=m.actualBoundingBoxAscent||l.size*.72;
 g.fillText(l.text,0,(cap-m.actualBoundingBoxDescent)*.5,1200);
}
function callout(g,l,root,cam,a){
 let pin=pinPosition(l,root,cam);if(!pin?.ok||pin.x<0||pin.x>1280||pin.y<0||pin.y>720)return;
 let {x,y}=pin;g.font='bold '+l.size+'px Arial, Microsoft YaHei, sans-serif';let w=Math.min(434,g.measureText(l.text).width)+38,h=l.size+22;
 let cx=clamp(l.x,16+w/2,1264-w/2),cy=clamp(l.y,16+h/2,704-h/2),dir=cx>x?1:-1,end=cx-dir*w/2,knee=end-dir*Math.min(48,Math.abs(end-x)/3);
 g.lineJoin='round';g.lineCap='round';let length=Math.hypot(knee-x,cy-y)+Math.abs(end-knee);g.setLineDash([a*length,length+1]);g.beginPath();g.moveTo(x,y);g.lineTo(knee,cy);g.lineTo(end,cy);g.strokeStyle='#ffffffbb';g.lineWidth=6;g.stroke();g.strokeStyle=l.color;g.lineWidth=3;g.stroke();g.setLineDash([]);
 g.beginPath();g.arc(x,y,8,0,Math.PI*2);g.fillStyle=l.color;g.fill();g.lineWidth=3;g.strokeStyle='white';g.stroke();
 g.globalAlpha*=smooth((a-.45)/.55);g.fillStyle='#17202e';g.beginPath();g.roundRect(cx-w/2,cy-h/2,w,h,8);g.fill();g.fillStyle='white';g.textAlign='center';g.textBaseline='middle';g.fillText(l.text,cx,cy+1,w-32);
}
function draw(g,layers,behind,cam,root,q,looping=false,show=false){for(let l of layers){if(l.kind==='solid'||l.kind==='plane'||!l.visible||(l.kind==='back')!==behind)continue;let a=l.delay===0?1:smooth((q*100-l.delay)/Math.min(12,100-l.delay));if(l.delay>0&&looping)a*=smooth((1-q)/.08);if(show&&l.kind==='pin')a*=1-smooth((q-.635)/.055);if(!a)continue;g.save();g.globalAlpha*=a;if(l.kind==='pin')callout(g,l,root,cam,a);else title(g,l,cam,a);g.restore()}}
G.MGLayers={parse,draw,pick,pinPosition};
})(globalThis);
