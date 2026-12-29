import {create as buildGarden} from './meadow';
// Coordinates are in page units, +Z up from the desk. All poses are absolute.
export const ease=(t,a,b)=>{const u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
export const mix=(a,b,u)=>a+(b-a)*u
const ink=0x101e39, blue=0x2854f6, white=0xfaf9f4
const strokes={A:'0602204246/0444',B:'060030414230034344453606',C:'410001051646',D:'06002041452606',E:'40000646/0343',F:'400006/0333',G:'410001051636454323',H:'0006/4046/0343',I:'0040/2026/0646',J:'40451605',K:'0006/400346',L:'000646',M:'0600234046',N:'06004640',O:'1041453616050110',P:'06003041423303',Q:'1041453616050110/2346',R:'06003041423303/2346',S:'40100102133344453606',T:'0040/2026',U:'000516364540',V:'002640',W:'0006234640',X:'0046/0640',Y:'002340/2326',Z:'00400646',0:'103041453616050110',1:'012026/0646',2:'01103041420646',3:'00402343453606',4:'300444/3036',5:'4000033344453606',6:'400105163645443303',7:'004016',8:'103041423313020110/1304051636454433',9:'46304000033340','/':'0640','-':'0343'}
export function kit(T,alt){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(36,16/9,.025,140)
 scene.background=new T.Color(0x727f8a)
 const cube=new T.BoxGeometry(),orb=new T.SphereGeometry(1,20,14),pipe=new T.CylinderGeometry(1,1,1,12),mats=new Map()
 const light=new T.DirectionalLight(0xfff2e7,2.05);light.position.set(-4,7,6)
 const rim=new T.DirectionalLight(0xcce3ff,1.5);rim.position.set(4,3,-4)
 scene.add(new T.HemisphereLight(0xfffaff,0xc9cbef,1.68),light,rim)
 function add(p,m,x=0,y=0,z=0){p.add(m);m.position.set(x,y,z);return m}
 function group(p,x,y,z){return add(p,new T.Group(),x,y,z)}
 function mesh(p,geo,c,x,y,z,w=1,h=1,d=1){
  if(typeof c==='number'){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.62}));c=mats.get(c)}
  const o=add(p,new T.Mesh(geo,c),x,y,z);o.scale.set(w,h,d);return o
 }
 const box=(p,c,x,y,z,w,h,d)=>mesh(p,cube,c,x,y,z,w,h,d)
 const ball=(p,c,x,y,z,w,h=w,d=w)=>mesh(p,orb,c,x,y,z,w,h,d)
 const hoop=(p,c,x,y,z,r,s)=>mesh(p,new T.TorusGeometry(r,s,8,36),c,x,y,z)
 const v=(...a)=>new T.Vector3(...a),up=v(0,1,0)
 function rod(p,c,a,b,r){const A=v(...a),B=v(...b),mid=A.clone().lerp(B,.5),obj=mesh(p,pipe,c,mid.x,mid.y,mid.z,r,A.distanceTo(B),r);obj.quaternion.setFromUnitVectors(up,B.sub(A).normalize());return obj}
 function text(p,s,x,y,z,h,c=ink,weight=.088){
  const verts=[];let dx=0
  for(const ch of s){for(const str of (strokes[ch]||'').split('/'))for(let i=2;i<str.length;i+=2){
   const a=dx+str[i-2]/6,b=1-str[i-1]/6,u=dx+str[i]/6,w=1-str[i+1]/6,ang=Math.atan2(w-b,u-a),l=weight*.5*Math.cos(ang),k=weight*.5*Math.sin(ang)
   const q=[a-l-k,b-k+l,0],r=[a-l+k,b-k-l,0],f=[u+l+k,w+k-l,0],g=[u+l-k,w+k+l,0];verts.push(...q,...r,...f,...q,...f,...g)
  }dx+=.94}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();return mesh(p,geo,c,x,y,z,h,h,h)
 }
 function view(x,y,z,height,ax=0,ay=0,roll=0){const d=height/(2*Math.tan(Math.PI/10));cam.position.set(x+d*Math.sin(ax)*Math.cos(ay),y+d*Math.sin(ay),z+d*Math.cos(ax)*Math.cos(ay));cam.lookAt(x,y,z);cam.rotateZ(roll);cam.updateMatrixWorld()}
 // Each performer has a head pivot, independently posed eyelids, lips, forearms and hands.
 function actor(parent,style='red'){
  const p=group(parent),head=group(p,0,.69,.38),snow=style==='snow',out=style==='walk',pod=style==='pod',bun=style==='cook'||out
  const skin=alt?0xeac772:pod?0xcf8763:0xf4bb96,hair=alt?0x155c66:out?0x99633d:bun||pod?0x4a2924:0x221a2a
  const coat=({snow:0xe2e7ec,red:0xb82327,walk:0x679691,pod:0x434254,cook:0xbcb7b3,mini:0x9182ce})[style]
  ball(p,coat,0,-1.66,0,1.62,1.13,.68);ball(p,white,0,-1.2,.49,.44,.7,.17);ball(p,skin,0,-.49,.16,.39,.56,.39)
  for(const i of [-1,1]){
   ball(p,coat,i*.85,-1.67,.33,.73,1.06,.43).rotation.z=i*.2
   rod(p,snow?0xfaa63e:coat,[i*.55,-.65,.55],[i*.08,-1.58,.79],.13)
   if(!out)ball(p,coat,i*1.52,-1.93,0,.49,.95,.48).rotation.z=i*.44
   ball(head,skin,i*.89,-.05,0,.18,.23,.14);hoop(head,0xf0bb60,i*.93,-.28,.07,.093,.02)
  }
  if(snow){ball(p,0xf8a326,0,-.43,-.04,1.44,.58,.6);ball(p,white,0,-.42,-.34,1.59,.72,.6);rod(p,ink,[0,-1.32,.84],[0,-2.69,.81],.035)}
  ball(head,hair,0,.18,-.17,1.02,1.08,.87);ball(head,skin,0,0,0,.91,1.04,.83)
  const tail=group(head,0,.46,-.66)
  if(bun||snow){ball(tail,hair,0,.48,-.17,.64,.62,.6);if(out||snow)for(let j=0;j<4;j++)ball(tail,hair,-.22+j*.15,-.36,-.67,.21,1.14,.28).rotation.x=.47}
  if(alt){
   for(const i of [-1,1]){mesh(head,new T.ConeGeometry(.37,.74,4),hair,i*.68,1.1,0).rotation.z=-i*.33;box(head,0xf8eee0,i*.99,.02,.06,.26,.58,.46);ball(head,blue,i,.05,.31,.105)}
   rod(head,ink,[0,1.11,0],[0,1.59,0],.042);ball(head,0xf86142,0,1.65,0,.13);ball(head,0x13354a,0,.13,.54,.92,.46,.38)
  }else if(pod||bun){
   for(let j=0;j<10;j++){const a=(j-4.5)*.3;ball(head,hair,.82*Math.sin(a),.97*Math.cos(a)+.18,.28,.235,.23+.05*Math.sin(j),.31)}
   if(pod)ball(head,hair,0,-.52,-.02,.827,.62,.68)
  }else{
   for(const i of [-1,1])ball(head,hair,i*.82,-.04,.02,.28,1.1,.53).rotation.z=.08*i
   for(let j=-3;j<=3;j++)ball(head,hair,j*.224,.79-.025*Math.abs(j),.57-.029*j*j,.214,.409,.255).rotation.z=j*.069
  }
  const eyes=[],brows=[]
  for(const i of [-1,1]){
   const e=group(head,i*.365,.087,alt?.9:.762);e.rotation.y=.32*i;eyes.push(e)
   ball(e,white,0,0,0,.187,.151,.088);ball(e,alt?0x14999c:0x573425,0,0,.061,.109,.13,.064);ball(e,ink,0,0,.109,.074,.087,.036);ball(e,white,-.03,.044,.14,.026)
   brows.push(ball(head,hair,i*.36,.3,alt?.903:.751,.182,.04,.046));ball(head,0xe38b78,.531*i,-.223,.641,.134,.055,.033).rotation.y=i*.62
  }
  ball(head,skin,0,-.157,.815,.118,.116,.126)
  const lip=ball(head,0x5b2230,0,-.47,.735,.21,.071,.05),teeth=ball(head,white,0,-.421,.782,.18,.05,.021),tongue=ball(head,0xee7670,0,-.5,.782,.15,.047,.026)
  const arm=group(p,-1.22,-1.16,.35),hand=group(arm,0,1.1,.12)
  rod(arm,out?skin:coat,[0,0,0],[0,.95,.09],.205);ball(hand,skin,0,0,0,.235,.27,.138)
  for(let j=0;j<4;j++)ball(hand,skin,(j-1.5)*.11,.24,0,.061,.22-.036*Math.abs(j-1),.061).rotation.z=(1.5-j)*.09
  ball(hand,skin,.21,.05,.05,.089,.21,.095).rotation.z=-.52
  arm.rotation.z=2.98
  function pose(t,smile=0,shock=0,talk=0,yaw=0){
   head.rotation.set(.04*Math.sin(t*.13),yaw,.043*Math.sin(t*.081));head.position.y=.69+.033*Math.sin(t*.17)
   const blink=1-.94*Math.pow(Math.max(0,Math.cos(t*.103)),95),open=.048+.112*shock+.065*smile+.081*talk
   eyes.forEach((e,j)=>{e.scale.y=blink*(1+shock*.39-smile*.56);brows[j].position.y=.296+.105*shock+.025*talk;brows[j].rotation.z=(j?1:-1)*(.105*smile-.245*shock)})
   lip.scale.set(.183+.19*smile-.046*shock,open,.057);teeth.visible=smile>.12;teeth.scale.set(smile*.291,open*.44,.024);teeth.position.y=-.47+open*.38
   tongue.position.y=-.47-open*.51;tongue.scale.set(lip.scale.x*.62,open*.29,.02);tail.rotation.z=.39*Math.sin(t*.16);tail.rotation.y=.3*Math.cos(t*.1)
  }
  return {p,head,pose,arm,hand,tail}
 }
 return {scene,cam,light,rim,group,box,ball,mesh,rod,hoop,text,actor,view}
}

export function create(T,alt=false){
 const garden=buildGarden(T,alt),book=makeBook(T,alt),scene=new T.Scene(),cam=new T.PerspectiveCamera();
 scene.add(garden.scene,book.scene);
 return {scene,cam,update(t){const start=t<2556,active=start?garden:book;
  garden.scene.visible=start;book.scene.visible=!start;active.update(t);
  scene.background=active.scene.background;scene.fog=active.scene.fog;cam.copy(active.cam,false);
 }}
}
function makeBook(T,alt){
 const {scene,cam,group,box,ball,mesh,rod,hoop,text,actor,view}=kit(T,alt)
 const desk=group(scene),paper=0xf7f6f2,steel=new T.MeshStandardMaterial({color:0xaabbd0,metalness:.53,roughness:.24})
 box(desk,0x71808d,0,0,-.48,50,40,.24)
 const grid=new T.GridHelper(42,70,0x94a0ab,0x84939d);grid.rotation.x=Math.PI/2;grid.position.z=-.354;desk.add(grid)
 box(desk,0xe1e5e9,-10,1,-.3,7.3,6,.044).rotation.z=-.1
 rod(desk,0xed6127,[-13,-.93,-.13],[-9.91,-1.67,-.13],.082);rod(desk,steel,[-9.91,-1.67,-.13],[-9.53,-1.76,-.13],.084)
 const ruler=group(desk,-5,4.25,-.235);ruler.rotation.z=.16;box(ruler,0xbecbd4,0,0,0,9,.58,.04)
 for(let i=0;i<45;i++)box(ruler,ink,i*.19-4.15,-.22,.025,.011,i%5?.105:.25,.006)
 hoop(desk,ink,-7.2,5.2,-.13,.47,.12)
 for(const i of [-1,1]){
  box(desk,0x394657,i*4.51,-2.65,-.223,8.78,12.4,.15);box(desk,paper,i*4.5,-2.65,-.08,8.63,12.17,.16)
  for(let j=0;j<4;j++){
   const y=2.17-j*3.55;ball(desk,ink,i*.51,y,.008,.163,.163,.009);hoop(desk,steel,i*.51,y,.017,.157,.032)
   if(i===1)mesh(desk,new T.TorusGeometry(.51,.062,10,36,Math.PI),steel,0,y,.02).rotation.x=1.28
  }
 }
 // Night diorama recessed into the left page.
 const night=group(desk,-4.5,-1.28,.049);box(night,0x222e43,0,0,0,6.91,3.89,.061)
 for(let i=0;i<16;i++){
  const x=i*.424-3.18,h=.69+1.72*(.5+.5*Math.sin(i*31.2+1.9));box(night,i%2?0x212337:0x141d30,x,-1.91+h*.5,.062,.39,h,.06)
  for(let j=0;j<4;j++)ball(night,[0xffb544,0xed5276,0xffdb75][(j+i)%3],x-.103+(j%2)*.19,h-2.09-.21*Math.floor(j/2),.101,.041,.059,.025)
 }
 for(const i of [-1,1])rod(night,0x8c9bad,[i*.47,.15,.14],[i*3.18,-1.81,.24],.1)
 const runner=actor(night,'snow');runner.p.scale.set(.737,.737,.43);runner.p.position.z=.27
 const flakes=Array.from({length:64},(_,i)=>ball(night,white,0,0,.31+(i%9)*.109,.012+(i%5)*.005))
 const petals=group(night,0,.48,1.23);for(let i=0;i<8;i++){const a=i*Math.PI/4;ball(petals,0xfff8e6,1.33*Math.sin(a),1.33*Math.cos(a),i*.025,1.1,1.52,.31).rotation.z=-a}
 const builder=actor(desk,'mini');builder.p.scale.setScalar(.53)
 for(const s of [-1,1])ball(builder.p,ink,s*.63,-2.7,.16,.54,.3,.54)
 box(desk,0xc8b49e,-10.36,.83,-.105,1.61,1.19,.26).rotation.z=.28
 text(desk,'FORM',-7.72,3.018,.014,.135);text(desk,'MUSE / 2',-5.02,3.018,.014,.135);box(desk,ink,-4.5,2.927,.013,6.37,.012,.013)
 const paths=[[[0,0],[0,1],[.31,1],[.545,.48],[.78,1],[1.09,1],[1.09,0],[.83,0],[.83,.59],[.64,.15],[.46,.15],[.26,.59],[.26,0]],[[0,.72],[.25,.72],[.25,.24],[.31,.18],[.43,.18],[.51,.27],[.51,.72],[.76,.72],[.76,0],[.52,0],[.52,.07],[.41,0],[.18,0],[0,.15]],[[.68,.65],[.48,.75],[.17,.72],[.02,.59],[.02,.4],[.4,.22],[.42,.16],[.24,.16],[.1,.24],[0,.09],[.19,0],[.49,0],[.66,.14],[.66,.33],[.28,.5],[.28,.57],[.44,.57],[.55,.51]],[[.75,.29],[.75,.49],[.6,.69],[.39,.75],[.17,.69],[0,.51],[0,.24],[.17,.05],[.45,0],[.71,.11],[.59,.24],[.43,.17],[.28,.19],[.24,.29]],[[0,.78],[.16,.97],[.52,1],[.76,.87],[.79,.62],[.66,.45],[.37,.23],[.79,.23],[.79,0],[0,0],[0,.21],[.48,.64],[.49,.74],[.36,.79],[.21,.68]]]
 const blocks=paths.map((points,i)=>{
  const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)))
  if(i===3){const hole=new T.Path();hole.moveTo(.235,.43);hole.lineTo(.37,.58);hole.lineTo(.5,.43);hole.closePath();shape.holes.push(hole)}
  const geo=new T.ExtrudeGeometry(shape,{depth:.146,bevelSize:.012,bevelThickness:.018,bevelSegments:2});geo.translate(-.4,-.47,0)
  const o=mesh(desk,geo,[new T.MeshStandardMaterial({color:i===4?blue:ink}),new T.MeshStandardMaterial({color:i===4?0x748eff:0xcdd4e3})]);o.scale.setScalar(1.32);return o
 })
 // Illustrative index, not a recreation of a leaderboard or its scores.
 text(desk,'MOTION',1.04,2.24,.02,.714,ink,.095);text(desk,'INDEX',1.04,1.07,.02,.819);text(desk,'A / B',7.16,2.56,.02,.19)
 for(let j=0;j<2;j++){
  const y=.17-j*2.31;box(desk,ink,4.83,y+.51,.012,6.96,.018,.01);text(desk,j?'MIX / VIDEO':'TEXT / VIDEO',1.37,y-.119,.022,.228);text(desk,j?'B 02':'A 01',6.55,y-.25,.022,.453)
  box(desk,0x11141f,4.8,y-1.16-.159*j,.022,6.72,1.1+.65*j,.028)
  for(let k=0;k<=j;k++){
   const l=y-1.25-k*.61+.16*j;hoop(desk,k?0x8f9db8:0xeac366,1.8,l,.061,.098,.027);text(desk,k?'B / MOTION':'A / MOTION',2.13,l-.068,.058,.14,white)
   for(let a=0;a<3;a++)box(desk,0x728196,5.32+a*1.09,l,.049,.6-a*.09,.055,.01)
  }
 }
 const photo=group(desk,5.68,-5.68,.19);box(photo,0xaaaeb4,.038,-.111,-.06,3.73,2.29,.05);box(photo,white,0,-.081,0,3.72,2.29,.05);box(photo,0x080810,0,0,.035,3.56,2,.025)
 const red=actor(photo);red.p.scale.set(.37,.37,.27);red.p.position.z=.12
 const cursors=[group(desk),group(desk)],edges=Array.from({length:4},()=>box(desk,blue,0,0,.106,1,1,.015))
 const shape=new T.Shape([[-.84,-.36],[0,0],[-.39,-.85],[-.44,-.58],[-.71,-.88],[-.88,-.72],[-.57,-.43]].map(a=>new T.Vector2(...a)))
 mesh(cursors[0],new T.ExtrudeGeometry(shape,{depth:.044,bevelEnabled:false}),ink,0,0,0);ball(cursors[0],blue,-.29,-.29,.058,.081)
 for(let i=0;i<4;i++){
  const h=i?.46:.78;box(cursors[1],ink,i*.174,-.79+h/2,0,.213,h,.088);box(cursors[1],white,i*.174,-.79+h/2,.051,.131,h-.077,.04)
 }
 box(cursors[1],ink,.229,-.81,0,.77,.41,.096);box(cursors[1],white,.229,-.77,.069,.69,.34,.054);cursors[1].rotation.z=.32
 const keys=[[2535,-4.5,-.8,.86,2.36,0,0,0],[2570,-4.5,-.8,.85,2.66,0,0,0],[2597,-4.7,-.45,.24,5.3,0,.07,0],[2625,-7.53,1.33,.18,5.71,.13,-.36,.147],[2667,-8.37,2.47,.2,5.54,.26,-.56,.2],[2724,-4.5,.94,.13,5.95,0,-.16,0],[2752,-4.5,.94,.13,5.95,0,-.16,0],[2795,4.96,.65,.05,5.65,0,-.065,0],[2847,4.96,.65,.05,5.65,0,-.065,0],[2886,4.93,-3.44,.05,5.56,0,-.036,0],[2896,4.93,-3.44,.05,5.56,0,-.036,0],[2927,4.8,-4.48,.07,5.18,0,0,0],[2934,4.8,-4.48,.07,5.18,0,0,0],[2953,5.19,-5.11,.51,3.72,0,0,0],[2976,5.68,-5.68,1.13,1.88,0,0,0],[3010,5.68,-5.68,1.13,1.95,.032,0,0]]
 return {scene,cam,update(t){
  const i=Math.max(1,keys.findIndex(k=>k[0]>=Math.min(t,3010))),a=keys[i-1],b=keys[i],u=ease(t,a[0],b[0]);view(...a.slice(1).map((v,n)=>mix(v,b[n+1],u)))
  const opening=ease(t,2556,2588);petals.visible=opening<1;petals.rotation.z=opening*.35;petals.children.forEach((o,j)=>{const n=j*Math.PI/4;o.position.set(Math.sin(n)*(1.31+opening*2.1),Math.cos(n)*(1.31+opening*2.1),j*.025)})
  night.visible=t<2793;runner.pose(t,0,.63,.5+.5*Math.sin(t*.21),-.31+.22*Math.sin(t*.105));runner.p.position.set(.23*Math.sin(t*.11),.15+.092*Math.sin(.32*t),.27);runner.arm.rotation.z=2.58+1.34*Math.cos(t*.157);runner.tail.rotation.y=1.22
  flakes.forEach((o,j)=>{o.position.x=((j*2.043+t*.017)%6.6)-3.3;o.position.y=1.81-((j*.61+t*(.018+j%4*.009))%3.57)})
  const toss=ease(t,2666,2686);builder.p.position.set(-10.29+.16*Math.sin(t*.15),1.82,1.15+.4*Math.sin(Math.PI*toss));builder.p.rotation.set(-.45,.48,.11);builder.pose(t,.7,0,0,.14);builder.arm.rotation.z=2.1+1.37*Math.cos(t*.3)
  blocks.forEach((o,j)=>{const q=ease(t,[2598,2619,2633,2646,2668][j],[2619,2639,2654,2666,2708][j]),arc=Math.sin(Math.PI*q);o.visible=j===4||q>0;o.position.set(mix(-10.44,[-7.02,-5.43,-4.29,-3.25,-1.99][j],q),mix(.85,2.03,q)+arc*1.21,.054+(1-q)*.43+arc*1.55);o.rotation.set((1-q)*Math.PI*2,arc*.75,-.38*(1-q));o.scale.setScalar(1.32-.57*(1-q))})
  const drag=ease(t,2799,2826),row=ease(t,2854,2877),move=ease(t,2896,2926),lift=ease(t,2934,2976)
  const left=mix(1.2,3.88,move),right=mix(1.2+7.15*drag,7.54,move),top=mix(.59-row*2.31,-4.61,move),bottom=mix(.59-row*2.31-.84*drag,-4.76,move)
  edges.forEach((o,j)=>{o.visible=t>=2800&&move<.5;const horizontal=j<2;o.position.x=horizontal?(left+right)*.5:j===2?left:right;o.position.y=horizontal?j?top:bottom:(top+bottom)*.5;o.scale.set(horizontal?right-left+.023:.028,horizontal?.028:top-bottom+.023,.01)})
  cursors.forEach((o,j)=>{o.visible=t>=2788&&lift<.75;o.position.set((j?right:left)+(j?1:-1)*1.5*lift,j?bottom:top,.57+lift);o.scale.setScalar(.9)})
  photo.rotation.z=-.052*(1-ease(t,2934,2954));photo.position.z=.19+.81*lift
  red.pose(t,ease(t,2982,3007)*.78,ease(t,2944,2974)*(1-ease(t,2980,3006)),0,.04*Math.sin(t*.094))
 }}
}
