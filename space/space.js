(function(G){'use strict';const T=G.THREE,rad=Math.PI/180;
const smooth=(t,a,b)=>{let k=Math.min(1,Math.max(0,(t-a)/(b-a)));return k*k*(3-2*k)};
function validate(l,raw){
 if(l.kind==='solid'&&(raw.image!==undefined||[...l.text].length>24))throw Error('实体字只接受 24 字以内的文字');
 for(let [k,d,min,max] of [['z',0,-25,25],['rx',0,-360,360],['ry',0,-360,360],['rz',0,-360,360],['thick',20,1,120],['bevel',.55,0,2],['spacing',4,-30,100]]){
 let v=raw[k]??d;if(!Number.isFinite(v)||v<min||v>max)throw Error('空间参数超出范围：'+k);l[k]=v}
 l.side=raw.side??'#11228d';l.font=raw.font??'sans';l.finish=raw.finish??'matte';l.motion=raw.motion??'still';
 if(!/^#[a-f0-9]{6}$/i.test(l.side)||!['sans','serif'].includes(l.font)||!['matte','metal'].includes(l.finish)||!['still','flip','fan','drift','end'].includes(l.motion))throw Error('空间图层材质或动作无效');
}
function plane(l){
 let c=document.createElement('canvas'),ratio=1;
 if(l.image){let im=MGImages.source(l.image),b=l.border;let h=l.size*im.naturalHeight/im.naturalWidth;ratio=(l.size+2*b)/(h+2*b);c.width=Math.max(1,Math.round(1600*Math.min(1,ratio)));c.height=Math.max(1,Math.round(c.width/ratio));let ctx=c.getContext('2d');ctx.translate(c.width/2,c.height/2);ctx.scale(c.width/(l.size+2*b),c.height/(h+2*b));MGImages.draw(ctx,{...l,angle:0,opacity:100})}
 else{let font='900 180px '+(l.font==='serif'?'SimSun,serif':'Arial,"Microsoft YaHei",sans-serif'),ctx=c.getContext('2d');ctx.font=font;c.width=Math.min(4096,Math.ceil(ctx.measureText(l.text).width)+30);c.height=244;ctx.font=font;ctx.textAlign='center';ctx.fillStyle=l.color;ctx.textBaseline='middle';ctx.fillText(l.text,c.width/2,122,c.width-14);ratio=c.width/c.height}
 let tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 let mat=new T.MeshBasicMaterial({map:tex,side:T.DoubleSide,transparent:true,alphaTest:.015,depthWrite:true,opacity:(l.opacity??100)/100});let w=l.image?(l.size+l.border*2)/100:l.size*ratio/100;
 let obj=new T.Mesh(new T.PlaneGeometry(w,w/ratio),mat);return obj;
}
function release(obj){let mats=new Set();obj.traverse(n=>{n.geometry?.dispose();if(n.material)for(let m of [n.material].flat())mats.add(m)});for(let m of mats){m.map?.dispose();m.dispose()}obj.removeFromParent()}
function create(scene){let nodes=[],key='',travel=new T.Vector3();
 function clear(){nodes.forEach(release);nodes=[];key=''}
 function frame(s,cam,anchor,q,revision,wire){
  const ls=s.layers.filter(l=>l.visible&&(l.kind==='plane'||l.kind==='solid'));
  let stamp=JSON.stringify([revision,wire,ls]);if(stamp!==key){clear();for(let l of ls){let obj=l.kind==='solid'?GlyphMesh.make(l):plane(l);nodes.push(obj);scene.add(obj);if(wire)obj.traverse(m=>{if(m.material)for(let mat of [m.material].flat())mat.wireframe=true})}key=stamp}
  let t=q*9,show=s.camera===9,lift=show?smooth(t,1.28,2.64)-smooth(t,6.24,7.24):0,push=show?smooth(t,7.23,8.48):0;
  let portal=null;
  if(show){
   let appear=smooth(t,1.32,2.93),leave=smooth(t,6.18,7.18),fan=smooth(t,2.78,4.6);
   anchor.scale.multiplyScalar(Math.max(.001,appear*(1-leave)*(.81-.29*fan)));anchor.visible=appear>0&&leave<1;
   anchor.position.add(new T.Vector3(0,-.83+.78*fan-2.45*leave,-3.7+4.22*appear));anchor.rotation.y+=-1.45*(1-appear)+.32*Math.sin((t-2.5)*1.9);anchor.rotation.z+=.11*(1-appear);
  }else anchor.visible=true;
  for(let [i,l] of ls.entries()){
   let obj=nodes[i],solid=l.kind==='solid',delay=l.delay*.09,inset=l.delay?smooth(t,delay,delay+.8):1;
   let scale=solid?l.size/100:1;obj.visible=true;obj.position.set((l.x-640)/100,(360-l.y)/100,l.z);obj.rotation.set(l.rx*rad,l.ry*rad,(l.rz+(l.angle||0))*rad,'YXZ');
   if(l.motion==='flip'&&solid){
    for(let m of obj.children){let f=smooth(t,delay+m.userData.index*.105,delay+.96+m.userData.index*.105);m.rotation.y=-1.24*(1-f);m.rotation.x=.38*(1-f);m.position.y=(1-f)*-.38;m.scale.setScalar(.52+.48*f)}
    obj.position.y+=lift*2.18;obj.position.z-=lift*.88;scale*=1-.32*lift;
   }else if(l.motion==='fan'){
    let f=smooth(t,delay,delay+.88),leave=show?smooth(t,5.94+(l.x-280)/3300,6.82+(l.x-280)/3300):0;
    obj.position.y-=.74*(1-f)+.54*leave;obj.position.z-=2.85*(1-f);obj.rotation.y+=1.4*(1-f)-leave;obj.rotation.x-=.55*(1-f);scale*=f*(1-leave);
   }else if(l.motion==='drift'){obj.position.y+=.2*Math.sin(q*Math.PI*2);obj.rotation.y+=.25*Math.sin(q*Math.PI*2);scale*=inset}
   else if(l.motion==='end'){obj.visible=show?t>7.65:inset>0;scale*=show?smooth(t,7.65,8.14):inset}
   else scale*=inset;
   obj.visible=obj.visible&&scale>.0001;obj.scale.setScalar(Math.max(.0001,scale));
   if(solid&&!portal&&obj.visible){obj.updateMatrixWorld(true);let hole=obj.userData.portal;portal=hole?hole.mesh.localToWorld(hole.point.clone()):obj.position.clone()}
  }
  if(show){let yaw=(-.58+.8*smooth(t,0,1.68)-.58*smooth(t,1.65,3.7)+.78*smooth(t,3.7,5.98)-.42*smooth(t,5.96,7.24))+s.yaw*rad;
   let pitch=.23-.15*smooth(t,0,1.7)+.11*smooth(t,2,4.1)-.19*smooth(t,5.4,7.2)+s.pitch*rad;
   let d=(10.7+1.94*smooth(t,.5,2.8)+1.03*smooth(t,2.8,4.5)-2.67*smooth(t,6.2,7.22))/s.zoom;
   travel.set(0,0,0);if(portal)travel.copy(portal).multiplyScalar(smooth(t,6.99,7.82));
   // Slow near the inner wall: logarithmic dolly, then clear the rear face.
   let remaining=Math.exp(-4.34*push),exit=smooth(t,8.37,8.81);
   cam.position.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(d*remaining*(1-exit)).add(travel);cam.position.z-=.27*(1-remaining)*(1-exit)+1.25*exit;
   cam.lookAt(travel.x,travel.y,travel.z-1.5*push);cam.updateMatrixWorld();
   for(let [i,l] of ls.entries())if(l.motion==='end'){nodes[i].position.x+=travel.x;nodes[i].position.y+=travel.y}
  }
 }
 return {frame,dispose:clear};
}
G.SpaceLayers={validate,create};})(globalThis);
