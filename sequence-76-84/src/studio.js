import {create as album,kit,ease,mix} from './book.js'

export function create(T,alt=false){
 const intro=album(T,alt)
 const {scene,cam,group,light,rim,box,ball,rod,mesh,hoop,text,actor,view}=kit(T,alt)
 const black=0x111421,cream=0xffefd8,oak=0xb07449,mint=0x44856c,slate=0x334154
 const V=(...a)=>new T.Vector3(...a),up=V(0,1,0)
 const cyl=(p,c,x,y,z,a,b,h)=>mesh(p,new T.CylinderGeometry(a,b,h,28),c,x,y,z)
 const room=group(scene),booth=group(scene),garden=group(scene),tea=group(scene),panel=group(scene)
 // Use the same page, pose and camera as the end of shot 80, including the lift.
 const stage=scene.children.slice();scene.add(intro.scene)
 function plant(p,x,y,z,s=1){
  const g=group(p,x,y,z);g.scale.setScalar(s);cyl(g,0xc46d48,0,.21,0,.3,.21,.42)
  for(let i=0;i<9;i++){const a=i*2.4;ball(g,i%2?mint:0x708d41,.32*Math.sin(a),.67+.15*Math.cos(i),.25*Math.cos(a),.135,.396,.108).rotation.z=-Math.sin(a)*.83}
 }
 function kitchen(p){
  box(p,0xbca493,0,0,-.18,18,10,.23);box(p,0xfaffff,-4.3,0,0,6.3,10,.12)
  for(let i=0;i<5;i++)box(p,cream,-6+i*1.14,0,.096,.077,10,.07)
  for(let j=0;j<2;j++){
   const y=.15+j*1.78;box(p,oak,3.9,y,.3,5.83,.136,.83)
   for(let i=0;i<5;i++){const x=1.64+i*1.06,h=.46+.2*Math.sin(i+j);cyl(p,[cream,slate,0xb08a60][(i+j)%3],x,y+.1+h/2,.33,.258,.247,h);cyl(p,oak,x,y+.107+h,.33,.27,.27,.07)}
  }
  box(p,0x7f9594,2,-2.8,.05,14,1.7,1.3);box(p,cream,2,-1.91,.5,14,.128,1.7);plant(p,2.79,-1.82,.8,1.42)
  const clock=group(p,.16,2.02,.18);ball(clock,cream,0,0,0,.92,.92,.073);hoop(clock,slate,0,0,.03,.93,.082);rod(clock,black,[0,0,.1],[.38,.33,.1],.033);rod(clock,black,[0,0,.1],[-.16,.62,.1],.028)
 }
 kitchen(group(room,0,0,-3.8))
 const chef=actor(room,'cook');chef.p.position.x=-.43;chef.arm.position.set(.93,-1.19,.95)
 // Sound booth: a boom pivot, grille, monitor, acoustic battens and headphone yoke.
 box(booth,0x482a23,0,0,-4.62,19,11,.18)
 for(let i=0;i<32;i++)box(booth,i%2?0x61372a:0x342429,i*.472-7.6,0,-4.37,.32,10,.31)
 for(let j=0;j<2;j++){
  const x=-3.8+j*2.7;box(booth,black,x,1.34,-3.86,2.66,3.36,.12);box(booth,j?0xd98444:0xf3bd76,x,1.34,-3.78,2.48,3.22,.06)
  text(booth,j?'TALK':'LIVE',x-1,1.79,-3.71,.55,0x8a3020,.157);for(let i=0;i<10;i++)box(booth,0x873128,x-.94+i*.21,.76,-3.7,.123,.42+.57*Math.abs(Math.cos(i*1.2+j)),.044)
 }
 const glow=new T.MeshBasicMaterial({color:0xffb443});for(let j=0;j<9;j++)ball(booth,glow,-6+j*.66,-.98+.11*Math.sin(j),-2.34,.071)
 const monitor=group(booth,-4.33,-1.62,-1.73);monitor.rotation.y=.42;box(monitor,black,0,0,0,3.6,2.8,.18)
 for(let i=0;i<22;i++)box(monitor,i%3?0x497672:0xee8442,i*.146-1.54,.2,.111,.073,.25+1.48*Math.abs(Math.sin(i*5)),.04)
 const host=actor(booth,'pod');host.p.position.set(1.53,-.18,0);host.p.scale.setScalar(1.19)
 hoop(host.head,black,0,.19,-.04,1.18,.07)
 for(const i of [-1,1]){ball(host.head,black,1.04*i,.04,.025,.266,.521,.38);ball(host.head,slate,1.21*i,.04,.028,.15,.398,.32);ball(host.head,0xb88750,1.344*i,.04,.024,.045,.18,.167)}
 const mic=group(booth,-.18,-.55,1.05);rod(mic,black,[-3.6,-.13,0],[-2.18,.29,0],.062);rod(mic,black,[-2.18,.29,0],[-.62,-.73,0],.088);ball(mic,oak,-2.18,.29,0,.145);rod(mic,slate,[-1,-.81,0],[-.24,-.18,0],.247);ball(mic,0x1d1a20,-.007,0,0,.317,.557,.316).rotation.z=-.81
 // Three distances of moving foliage and laundry provide parallax as the dolly tracks.
 box(garden,0xbcdde5,0,0,-10,54,26,.32);box(garden,0xc9aa72,0,-2.7,-3,45,.16,28)
 const trees=group(garden,0,0,-5.32),laundry=group(garden,0,0,-2.77),near=group(garden,0,0,2.15)
 for(let i=0;i<12;i++){
  const x=i*2.02-15;rod(trees,0x674532,[x,-2.7,0],[x+.51,4.22,0],.247)
  for(let j=0;j<5;j++)ball(trees,[0x667c46,0x426340,0x889647][j%3],x+Math.sin(j*4)*1.19,2.82+Math.sin(i*1.7+j)*1.27,Math.cos(j),1.52,1.07,1.06)
 }
 rod(laundry,cream,[-16,1.2,0],[9,1.47,0],.023)
 const cloth=Array.from({length:7},(_,j)=>{const g=group(laundry,j*1.66-11,1.28,0);box(g,[cream,0xdcae99,0x6f90b6][j%3],0,-1,0,1.29,2.02,.076);box(g,cream,0,-1.79,.05,1.29,.067,.03);return g})
 for(let j=0;j<9;j++)ball(near,j%2?mint:0x6f8438,Math.sin(j*2)*.49,1.4+Math.cos(j*3)*.58,0,.23,.59,.14).rotation.z=j
 const walker=actor(garden,'walk');walker.arm.position.set(-1,-1.06,.55);walker.p.rotation.y=-.67
 // Kettle, articulated around the grip. The stream starts at the transformed lip.
 box(tea,cream,0,0,-.07,7.95,4.55,.11);box(tea,0xc6b9aa,0,0,.005,7.8,4.39,.037)
 box(tea,0xf4fbfc,3.08,.59,.045,1.62,3.17,.039);box(tea,oak,.31,1.65,.07,3.73,.086,.097)
 for(let i=0;i<5;i++)cyl(tea,i%2?slate:cream,.27+i*.42,.34,.25,.16,.133,.67)
 plant(tea,2.5,.012,.28,.79);box(tea,0x84999c,0,-1.075,.079,7.74,2.11,.096)
 const pot=group(tea,-1.46,-.05,1.09),silver=new T.MeshStandardMaterial({color:0xb2c1cb,metalness:.5,roughness:.26})
 cyl(pot,alt?0xd66a35:0xd9e2e9,0,0,0,alt?.72:1,1.13,2.24);cyl(pot,slate,0,-1.12,0,1.136,1.129,.14);cyl(pot,silver,0,1.15,0,.78,alt?.73:1,.14);cyl(pot,slate,0,1.31,0,.25,.22,.21)
 hoop(pot,slate,-1.046,.1,0,.813,.12).scale.x=.76
 const spout=cyl(pot,silver,1.19,.653,0,.149,.33,.92);spout.rotation.z=-1.027
 const lip=group(pot,1.19+.46*Math.sin(1.027),.653+.46*Math.cos(1.027),0)
 ball(pot,0xf2b691,-1.61,.49,.01,.324,.468,.292);for(let i=0;i<4;i++)ball(pot,0xedb594,-1.53,.22+.142*i,.22,.23,.08,.126)
 const glass=new T.MeshStandardMaterial({color:0xd5f6ff,transparent:true,opacity:.29,roughness:.13,depthWrite:false})
 const water=new T.MeshStandardMaterial({color:0x85d8ed,transparent:true,opacity:.82,roughness:.115})
 const cup=group(tea,.963,-1.081,1.09);cyl(cup,glass,0,0,0,.58,.487,1.04);hoop(cup,silver,0,.52,0,.573,.023).rotation.x=Math.PI/2;hoop(cup,glass,.61,-.04,0,.328,.066);cyl(cup,silver,0,-.52,0,.52,.52,.035)
 const fill=cyl(cup,water,0,0,0,.497,.465,1),stream=Array.from({length:16},()=>cyl(tea,water,0,0,0,.036,.044,1)),ripples=hoop(cup,cream,0,0,0,.23,.014);ripples.rotation.x=Math.PI/2
 const steam=Array.from({length:10},()=>ball(tea,new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.17,depthWrite:false}),0,0,0,.063,.16,.079))
 function pour(t){
  const u=ease(t,3238,3276),flow=ease(t,3250,3264),level=.061+.69*ease(t,3257,3341)
  pot.rotation.z=-.092-u*.35;pot.position.set(-1.36+.122*u,.04+.28*u,1.09)
  fill.scale.y=level;fill.position.y=-.51+level*.5;ripples.visible=flow===1;ripples.position.y=-.49+level;ripples.scale.setScalar(1+.29*Math.sin(t*.51))
  const a=lip.position.clone().applyQuaternion(pot.quaternion).add(pot.position),end=V(.945,-1.594+level,1.09)
  let last=a
  stream.forEach((o,i)=>{const q=(i+1)/stream.length*flow,p=V(mix(a.x,end.x,q*(2-q)),mix(a.y,end.y,q*q),a.z+.018*Math.sin(i+t*.33)*q);o.visible=flow>0;o.position.lerpVectors(last,p,.5);o.scale.set(1+.09*Math.sin(t+i),p.distanceTo(last)+.009,1);o.quaternion.setFromUnitVectors(up,p.clone().sub(last).normalize());last=p})
  steam.forEach((o,j)=>{const s=(t*.014+j*.14)%1;o.position.set(.75+.25*Math.sin(j+4*s),-.62+s*1.96,1.16);o.material.opacity=flow*(1-s)*.24})
 }
 // Twin recessed monitors. Their dot clouds are sampled from the actual performers.
 box(panel,0x1b1e2a,0,0,-.43,24,16,.23)
 const screens=[-1,1].map((sign,j)=>{
  const g=group(panel,sign*2.365,0,0);box(g,0x343846,0,0,-.16,4.57,3.43,.22);box(g,black,0,0,-.034,4.45,3.31,.087);box(g,0x06070b,0,0,.019,4.21,3.067,.015)
  for(const a of [-1,1])for(const b of [-1,1])ball(g,0x818491,a*2.16,b*1.58,.034,.036)
  const title=text(g,j?'02 / SURPRISE':'01 / JOY',-2.196,1.881,.041,.128,cream)
  const lock=text(g,j?'02 / MOTION':'01 / LOCK',-2.196,1.881,.041,.128,cream)
  box(g,0x636a7c,0,1.768,.05,4.39,.013,.02)
  const face=actor(g);face.p.scale.set(.47,.46,.44);face.p.position.set(0,.018,.17);face.p.updateWorldMatrix(true,true)
  const xyz=[],col=[];face.head.traverse(o=>{if(!o.isMesh)return;const pos=o.geometry.attributes.position
   for(let i=0;i<pos.count;i+=3){const pt=V().fromBufferAttribute(pos,i).applyMatrix4(o.matrixWorld);g.worldToLocal(pt);if(pt.z<.385)continue;xyz.push(pt.x,pt.y,pt.z);const b=.33+pt.z*.61;col.push(b*.75,b*.85,b)}
  })
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setAttribute('color',new T.Float32BufferAttribute(col,3))
  const dots=new T.Points(geo,new T.PointsMaterial({vertexColors:true,size:.017,transparent:true}));g.add(dots)
  const scan=group(g),bar=box(scan,0x7489c2,0,0,.86,2.76,.012,.012)
  for(const a of [-1,1])for(const b of [-1,1]){box(scan,0x9aaaca,a*.85,.25+b*.79,.81,.218,.021,.01);box(scan,0x9aaaca,a*.952,.25+b*.69,.81,.021,.209,.01)}
  text(scan,j?'B / 02':'A / 01',-.48,-1.104,.32,.17,cream)
  const copy=dots.clone();copy.material=new T.PointsMaterial({color:0x6176d7,size:.018,transparent:true});g.add(copy)
  return t=>{
   const join=ease(t,3336,3376),reveal=ease(t,3389,3425),beat=ease(t,3395,3440),settle=ease(t,3444,3485)
   scan.visible=lock.visible=reveal<.7;title.visible=!lock.visible;bar.position.y=.274+.611*Math.sin(t*.098)
   dots.visible=reveal<1;dots.material.opacity=1-reveal;copy.visible=!j&&join<1;copy.position.x=-.91*(1-join);copy.material.opacity=.65*(1-join)
   dots.position.x=(j?0:.44)*(1-join);dots.rotation.y=.47*(1-join);dots.scale.y=1-.19*(1-join)
   face.p.visible=reveal>.01;face.p.scale.z=.44*reveal;face.p.position.z=.055+.115*reveal
   face.pose(t,j?.52*settle:beat,j?beat*(1-settle):0,0,.065*Math.sin(t*.081));face.arm.rotation.set(.23+.85*settle,0,3.02+1.84*settle);face.arm.position.z=.35+.45*settle
  }
 })
 return {scene,cam,update(t){
  intro.scene.visible=t<3011;stage.forEach(o=>o.visible=t>=3011)
  if(t<3011){intro.update(t);cam.copy(intro.cam);cam.updateMatrixWorld();return}
  room.visible=t<3093;booth.visible=t>=3093&&t<3155;garden.visible=t>=3155&&t<3238;tea.visible=t>=3238&&t<3346;panel.visible=t>=3283
  light.color.setHex(booth.visible?0xffad68:0xfff2e7);rim.color.setHex(booth.visible?0xff7930:0xcce3ff)
  const talk=.5+.5*Math.sin(t*.58)
  if(room.visible){
   const u=ease(t,3011,3044);chef.pose(t,.91,0,talk,.286-.18*u);chef.head.rotation.z=-.29*(1-u)+.047*Math.cos(t*.12);chef.arm.rotation.z=-.22-2.78*u;chef.hand.rotation.z=.21*Math.cos(t*.34)
   view(-.26-.12*u,.48,.51,3.19-.23*u+.053*Math.sin(t*.134),-.035+.035*Math.cos(t*.1),.017,.033*Math.sin(t*.114))
  }else if(booth.visible){
   const u=ease(t,3093,3154);host.pose(t,.13,.11,talk,-.68+.128*Math.sin(t*.124));mic.rotation.z=.05*Math.sin(t*.102);view(.08,.29,.66,3.32+.55*u,-.05*u,.02)
  }else if(garden.visible){
   const q=(t-3155)/83,w=ease(t,3203,3233);trees.position.x=5.45*q;laundry.position.x=9.91*q;near.position.x=-4+11.99*q
   cloth.forEach((o,j)=>{o.rotation.x=.17*Math.sin(.117*t+j);o.rotation.z=.076*Math.cos(.165*t+j)})
   walker.p.position.set(.92-.52*q,-.19+.075*Math.sin(t*.34),0);walker.pose(t,.79,0,talk,-.31+.72*w);walker.arm.rotation.z=2.88*(1-w)+.57+.18*Math.sin(t*.33);walker.hand.rotation.z=.49*Math.sin(t*.39);walker.tail.rotation.x=.35+.21*Math.sin(t*.3)
   view(.023,.14+.034*Math.sin(t*.29),.31,4.31-.47*Math.sin(q*Math.PI),.12*q,.018,.018*Math.sin(t*.17))
  }else{
   const pull=ease(t,3283,3321),exit=ease(t,3309,3342);tea.position.set(.14*exit,5.9*exit,.037);tea.rotation.set(-.086*exit,-.11*exit,.029*exit)
   view(0,0,0,4.03+1.37*pull,.046*Math.sin(Math.PI*pull),0)
   if(tea.visible)pour(t);if(panel.visible)screens.forEach(fn=>fn(t))
  }
 }}
}
