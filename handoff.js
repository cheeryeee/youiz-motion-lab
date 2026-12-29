// Youiz 74 · object hand-off / v1.0 · Three.js r160. Z up, 30 frames/s.
// 用途：沿同一件物体把视线从工具交给载体、插槽，再交给屏幕；不适用于物体无关的拼接。
// 0–116 框选与空拉；117–162 拉出、翻面与左铰链；163–218 跟拍、入轨；219–270 推屏。
// create({subject:'chip'}).draw(ctx,6.2,'BUILD|SHIP','#f5ab44')；结束后调用 dispose()。
// subject 可传返回全新 THREE.Object3D 的工厂，正面朝 +Z，进仓沿 +Y，统一等比适配。资源交由实例释放。
// rail 每行：[帧, 目标xyz, 机位相对目标xyz, 滚转角度]。pose 另叠加横移和纵移。可克隆 shots 后传入自定义曲线。
// 预览 index.html#preset=74；测试 handoff.test.html。原生几何与运行时文字，无外部媒体。
(function(G){'use strict';const T=G.THREE;
function bevel(w,h,d,r){
 if(!r||r<.025)return new T.BoxGeometry(w,h,d);
 const b=Math.min(r*.44,d*.4),x=w/2-b,y=h/2-b,q=Math.min(x,y,r),s=new T.Shape();
 s.moveTo(-x+q,-y);s.lineTo(x-q,-y);s.quadraticCurveTo(x,-y,x,-y+q);s.lineTo(x,y-q);s.quadraticCurveTo(x,y,x-q,y);s.lineTo(-x+q,y);s.quadraticCurveTo(-x,y,-x,y-q);s.lineTo(-x,-y+q);s.quadraticCurveTo(-x,-y,-x+q,-y);
 return new T.ExtrudeGeometry(s,{depth:d-2*b,bevelSegments:2,bevelSize:b,bevelThickness:b,curveSegments:3}).center();
}
function batch(set){
 const parents=[];set.traverse(o=>{if(o.isGroup)parents.push(o)});
 for(const p of parents){const bins=new Map();for(const m of p.children){if(!m.isMesh||m.material.transparent||m.name==='Play'||p.name==='Socket')continue;
 const key=m.material.uuid+m.geometry.uuid;if(!bins.has(key))bins.set(key,[]);bins.get(key).push(m)}
 for(const list of bins.values()){if(list.length<3)continue;const a=new T.InstancedMesh(list[0].geometry,list[0].material,list.length);list.forEach((m,i)=>{m.updateMatrix();a.setMatrixAt(i,m.matrix)});p.remove(...list);p.add(a)}}
}
const V=(...a)=>new T.Vector3(...a), rad=Math.PI/180, PI=Math.PI;
const stops=[0,32,64,82,96,122,136,153,161,171,185,207,224,240,270];
const shots=[
[0,-6.57,-.14,.1,.3,-1,8.5,-10],[16,-7.43,.21,.1,.24,-.61,9.72,-5],[31,-7.26,.18,.1,.12,-.38,9.55,-3],[43,-6.81,.01,.1,.09,-.31,9.3,-1],[55,-6.41,-.1,.1,.01,-.2,9.48,2],[68,-5.78,0,.19,.08,-.21,10.55,3],[95,-5.72,0,.2,.08,-.21,10.55,3],
[111,-5.43,.02,.23,.14,-.43,10.66,3],[117,-4.48,.03,.37,.15,-.65,11.19,3],[122,-2.43,.06,.95,.18,-.87,10.25,2],[128,1.18,.22,3.11,-.45,-1,8.08,1],[133,3.21,.17,3.57,-.53,-.8,8.91,-3],[137,2.74,.51,3.63,-.38,-1.05,9.34,-1],[143,1.69,.62,3.67,-.24,-1.02,9.51,3],[149,1.95,.97,3.64,-.26,-.79,9.21,2],[156,2,.82,3.62,-.13,-.72,8.83,0],[161,1.81,.76,3.64,.08,-.44,8.54,-1],[165,2.74,.55,4.21,.91,-.99,7.78,1],[169,5.59,.16,4.61,1.64,-2.89,7.13,5],[174,6.48,-1.06,3.03,1.47,-5.21,6.97,4],[178,8.15,-1.14,1.96,.8,-7.35,7.54,-3],[182,9.33,.48,1.25,-.32,-7.45,8.81,-12],[186,9.62,1.77,1.02,-1.12,-7.86,10.73,-19],[196,9.9,2.84,1.05,-1.09,-7.44,11.61,-25],[207,9.9,2.86,1.05,-1.09,-7.41,11.55,-25],[215,9.89,2.92,1.13,-1.18,-7.09,11.28,-24],
[224,9.78,3.58,1.74,-.94,-4.56,8.58,-22],[232,9.52,4.23,2,-.52,-2.23,6.24,-18],[237,9.45,4.56,2.16,-.35,-1.41,4.86,-16],[243,9.42,4.83,2.16,-.24,-.89,4.31,-14],[260,9.45,5,2.16,-.17,-.49,3.28,-8],[264,9.45,5,2.16,-.1,-.3,3.08,-6],[269,9.45,5,2.16,-.01,-.03,2.26,-1],[270,9.45,5,2.16,0,0,2.13,0]];
// Time-aware monotone cubic. Stationary axes stay exactly stationary.
function sample(keys,t){let j=1;while(j<keys.length-1&&keys[j][0]<t)j++;const a=keys[j-1],b=keys[j],l=keys[j-2]||a,r=keys[j+1]||b,d=b[0]-a[0],u=Math.min(1,Math.max(0,(t-a[0])/d));return a.slice(1).map((x,k)=>{let i=k+1,y=b[i],s=(y-x)/d;function vel(p,q){let v=(q[i]-p[i])/(q[0]-p[0]);return v*s>0?2*v*s/(v+s):0}return x+(y-x)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*vel(l,a)-u*vel(b,r))})}
const travelY=[[166,0],[173,.11],[178,1.11],[185,2.4]];
function pose(t,rail=shots){const [x,y,z,a,b,c,w]=sample(rail,t);const dx=sample([[165,0],[172,1.9],[181,3.6]],t)[0];const dy=sample(travelY,t)[0];return {pos:V(x+a+dx,y+b+dy,z+c),focus:V(x+dx,y+dy,z),roll:w*rad}}
function rig({subject="reels",rail=shots}={}){
const set=new T.Group();set.name='STAGE';const cam=new T.PerspectiveCamera(32,16/9,.025,130);cam.name='SHOT_32deg';set.add(cam);
const W=0xe6e8e9,S=0xb1b7be,G=0x7d858e,M=0x505962,D=0x292e36,K=0x151920;
const mats=new Map(),geos=new Map();function mat(c){if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.72,metalness:.09}));return mats.get(c)}
function geo(k,g){if(!geos.has(k))geos.set(k,g());return geos.get(k)}
function add(p,o,n,x=0,y=0,z=0){o.name=n;p.add(o);o.position.set(x,y,z);return o}
function group(p,n,...xyz){return add(p,new T.Group(),n,...xyz)}
function mesh(p,n,g,c,...xyz){let m=add(p,new T.Mesh(g,mat(c)),n,...xyz);m.castShadow=m.receiveShadow=true;return m}
function box(p,n,x,y,z,a,b,c,h,r=0){let g=geo([a,b,c,r].join(','),()=>bevel(a,b,c,r));return mesh(p,n,g,h,x,y,z)}
function disc(p,n,x,y,z,r,h,c,s=48){return mesh(p,n,geo('d'+[r,h,s],()=>new T.CylinderGeometry(r,r,h,s).rotateX(PI/2)),c,x,y,z)}
function ring(p,n,x,y,z,r,q,c){return mesh(p,n,geo('r'+[r,q],()=>new T.TorusGeometry(r,q,8,72)),c,x,y,z)}
function rim(p,n,x,y,z,w,h,th,dep,c){const q=group(p,n,x,y,z);for(let a of [-1,1]){box(q,'Rail',0,a*(h-th)/2,0,w,th,dep,c,th*.32);box(q,' stile',a*(w-th)/2,0,0,th,h-th,dep,c,th*.3)}return q}
const labels=[];
function type(p,str,x,y,z,w,h,dep,c){
 const surface=document.createElement('canvas');surface.width=512;surface.height=Math.max(80,Math.round(512*h/w));
 const map=new T.CanvasTexture(surface);map.colorSpace=T.SRGBColorSpace;
 const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,side:T.DoubleSide,alphaTest:.08});
 const obj=mesh(p,str,new T.PlaneGeometry(w,h),ink,x,y,z+dep/2);obj.castShadow=false;
 function print(value){const g=surface.getContext('2d');g.clearRect(0,0,surface.width,surface.height);g.fillStyle='#'+c.toString(16).padStart(6,'0');g.font='900 '+Math.floor(surface.height*.91)+'px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(value,256,surface.height*.48,502);map.needsUpdate=true}
 print(str);if(str==='FIELD'||str==='OPEN'||str==='INPUT')labels.push([print,str]);return obj;
}
function ticks(p,x,y,z,r,n,size,c){for(let i=0;i<n;i++){let u=2*PI*i/n;box(p,'Index',x-r*Math.sin(u),y+r*Math.cos(u),z,.016,size*(i%5===0?1.7:1),.012,c).rotation.z=u}}
const backing=box(set,'Cyclorama',0,0,-49,138,92,.12,new T.MeshBasicMaterial({color:0x10121a,side:T.FrontSide}));backing.castShadow=false;
const board=group(set,'01 • Drafting plate',-7,0,0);box(board,'Platen',0,0,-.14,17,10.2,.25,S,.1);box(board,'Drawing sheet',0,0,-.016,16.98,10.18,.03,W);
for(let i=-10;i<=10;i++)box(board,'Grid X',i*.59,0,.003,.008,10.16,.003,S);for(let i=-6;i<=6;i++)box(board,'Grid Y',0,i*.59,.004,16.96,.008,.003,S);
for(let [x,y,r] of [[-4.45,1.15,1.02],[3.68,-2.12,1.25]]){for(let a of [.19,.76,1])ring(board,'Register',x,y,.011,r*a,.007,G);ticks(board,x,y,.015,r*.93,64,.064,G);for(let k=0;k<2;k++)box(board,'Cross',x,y,.012,2.36*r,.01,.01,G).rotation.z=k*PI/2}
const deco=group(board,'Film gauge',-3.8,2.61,.09);deco.rotation.z=.29;box(deco,'Leader',0,0,0,4.2,.53,.055,G,.02);for(let i=-9;i<=9;i++)for(let a of [-1,1])box(deco,'Perf',i*.21,a*.193,.032,.12,.066,.015,W);
const spool=group(board,'Take-up',3.15,1.56,.14);disc(spool,'Reel',0,0,0,.4,.17,D);disc(spool,'Axle',0,0,.12,.09,.09,W);for(let i=0;i<3;i++)disc(spool,'Cup',.245*Math.sin(2*PI*i/3),.245*Math.cos(2*PI*i/3),.09,.108,.015,G);
for(let i=0;i<65;i++)box(board,'Ruler',-2.7+i*.075,2.03,.017,.012,i%5?.074:.16,.01,G);for(let i=0;i<56;i++)box(board,'Wave',-.9+i*.053,-1.93,.017,.023,.02+.11*Math.abs(Math.sin(i*6.61)*Math.sin(i*2.2)),.018,M);
box(board,'Flag',-2.84,-2,.052,1.21,.29,.066,S,.03);type(board,'REC',-3.01,-2,.1,.51,.144,.024,D);type(board,'05',-2.52,-2,.1,.21,.14,.024,D);
const english=type(board,'INPUT',0,0,.103,4.89,1.28,.174,K),chinese=type(board,'OPEN',0,0,.17,4.32,1.46,.195,K);
const select=group(board,'Selection / fixed start',-2.67,.93,.039);box(select,'Area',2.67,-.93,0,5.34,1.86,.043,S);rim(select,'Selection rail',2.67,-.93,.025,5.34,1.86,.025,.022,M);for(const x of [0,5.34])for(const y of [0,-1.86])box(select,'Corner',x,y,.06,.084,.084,.042,D);
// Carry case: one datum for the socket, the side hinge and the removable cassette.
const tray=group(set,'02 • Carry case');box(tray,'Rear shell',0,0,-.358,4.42,2.72,.16,S,.078);rim(tray,'Bumper',0,0,-.13,4.42,2.72,.134,.45,G);box(tray,'Liner',0,0,-.26,4.13,2.43,.035,M,.016);type(tray,'FIELD',0,0,-.45,1.72,.3,.035,D).rotation.y=PI;
const lid=group(tray,'LEFT HINGE',-2.2,0,.265);rim(lid,'Clear cover rim',2.2,0,.079,4.4,2.71,.095,.156,S);const glass=new T.MeshStandardMaterial({color:0xd5e2ec,transparent:true,opacity:.13,depthWrite:false,roughness:.32});box(lid,'Acrylic',2.2,0,.135,4.27,2.56,.025,glass).castShadow=false;
for(let a of [-1,1]){disc(tray,'Pin',-2.2,a*.83,.248,.072,.57,G).rotation.x=PI/2;box(lid,'Catch',4.41,a*.63,.009,.084,.34,.31,G,.03)}
const brand=type(set,'FIELD',2,2.62,3.43,4.22,.68,.16,W);
const tape=group(set,'03 • Payload'),reels=[];
if(typeof subject==='function'){
 const item=subject(T);if(!item?.isObject3D)throw TypeError('subject must return a new Object3D');
 const bounds=new T.Box3().setFromObject(item,true),size=bounds.getSize(V());if(bounds.isEmpty()||!Number.isFinite(size.length())||size.length()===0)throw RangeError('Empty payload');
 const mount=group(tape,'Socket');mount.add(item);item.position.sub(bounds.getCenter(V()));mount.scale.setScalar(Math.min(4/size.x,2.3/size.y,.39/size.z));
}else if(subject==='chip'){
 box(tape,'Ceramic cartridge',0,0,0,3.96,2.29,.32,0x275e56,.09);
 box(tape,'Processor',0,0,.19,1.36,1.28,.056,K,.02);box(tape,'Die',0,0,.23,.93,.89,.022,0xebba62,.01);
 for(let i=-7;i<=7;i++)for(const a of [-1,1]){box(tape,'Trace',a*1.19,i*.078,.168,1.045,.021,.011,0xf1cb86);box(tape,'Contact',a*1.79,i*.106,.177,.26,.059,.028,0xffdc91)}
}else if(subject==='reels'){
box(tape,'Injection moulding',0,0,0,4,2.3,.396,D,.062);box(tape,'Face',0,0,.2,3.95,2.25,.045,K,.022);box(tape,'Dust gate',0,.976,.222,3.97,.29,.068,M,.029);type(tape,'VHS',-.99,.983,.263,.285,.112,.014,W);type(tape,'05',.97,.98,.264,.18,.105,.014,W);
for(let a of [-1,1]){let x=a*1.232;box(tape,'Viewing well',x,.06,.219,1,1.02,.081,M,.04);disc(tape,'Spool bed',x,.06,.266,.469,.024,D);let q=group(tape,'Reel '+a,x,.06,.284);reels.push(q);disc(q,'Reel plate',0,0,0,.38,.035,S);ring(q,'Bead',0,0,.021,.33,.012,W);disc(q,'Hub',0,0,.03,.13,.04,M,10);disc(q,'Core',0,0,.051,.068,.018,K,8);for(let i=0;i<8;i++)disc(q,'Port',.218*Math.sin(i*PI/4),.218*Math.cos(i*PI/4),.022,.04,.012,D,10);for(let b of [-1,1])disc(tape,'Fastener',a*1.86,b*.777,.233,.032,.02,S,10)}
for(let j=0;j<8;j++)for(let a of [-1,1])box(tape,'Grip',0,a*(.62+.024*j),.23,3.65,.01,.014,M);box(tape,'Label',0,.05,.235,1.32,.94,.03,S,.012);box(tape,'Print',0,.166,.26,1.23,.572,.026,D);type(tape,'01',-.36,.271,.286,.393,.21,.02,W);type(tape,'E-120',-.32,-.295,.26,.46,.103,.019,D);for(let j=0;j<18;j++)box(tape,'Bars',-.55+j*.064,.013,.28,.026,.066+.29*(j/17)**3,.013,W);
}else throw RangeError('Unknown payload');
// The player is a real tunnel, not a solid body with a dark sticker.
const chassis=group(set,'04 • Portable video',13.6,7.2,0),deck=group(chassis,'Top assembly',0,0,.5);box(chassis,'Lower pan',0,0,.088,7.1,4.7,.28,D,.13);for(let a of [-1,1]){box(chassis,'Side chassis',a*2.82,0,.92,1.42,4.68,1.62,D,.113);box(chassis,'Guides',a*2.08,0,.51,.099,4.64,.51,G,.026);for(let j=0;j<7;j++)box(chassis,'Vent',a*(2.3+j*.117),-2.337,.711,.057,.09,.46,K,.02);for(let b of [-1,1])disc(chassis,'Foot',a*2.92,b*1.79,-.13,.31,.21,M)}
box(chassis,'Back stop',0,1.91,.62,4.31,.72,.93,D,.07);box(chassis,'Bridge',0,0,1.36,7.07,4.66,.749,M,.1);box(deck,'Top panel',0,0,1.29,7.15,4.75,.238,W,.118);box(chassis,'Slot lip',0,-2.346,.263,4.1,.13,.083,G,.031);
for(const side of [-1,1])box(chassis,'Mouth',side*2.8,-2.44,.81,1.42,.32,1.52,D,.113);
box(chassis,'Shade',0,-2.351,1.36,4.13,.032,.74,K,.015);
box(tape,'Lower bevel',0,-1.144,-.03,3.91,.017,.29,S,.008);
const display=group(deck,'Round CRT',-.55,.2,1.412);disc(display,'Housing',0,0,.07,1.612,.145,M,96);disc(display,'Black glass',0,0,.16,1.535,.092,K,96);ring(display,'Bezel',0,0,.193,1.533,.067,W);ring(display,'Seal',0,0,.208,1.455,.017,G);box(display,'LCD',0,0,.215,2.246,1.265,.026,D,.012);type(display,'PLAY',0,.91,.213,.227,.072,.014,S);for(let j=0;j<25;j++)box(display,'Progress',-.522+j*.0435,-.912,.218,.018,.05,.02,S);
for(let side of [-1,1]){box(chassis,'Loading sill',side*2.56,-2.39,.77,.86,.24,.98,D,.065);for(let i=0;i<5;i++)box(chassis,'Intake',side*(2.31+i*.125),-2.52,.8,.057,.045,.59,K,.015)}
const play=mesh(display,'Play',new T.CylinderGeometry(.136,.136,.018,3).rotateX(PI/2).rotateZ(PI/2),W,0,0,.244);
const portal=group(display,'Aperture / depth study',0,0,.233);box(portal,'Panel',0,0,0,2.23,1.252,.009,K);
for(let i=0;i<31;i++)box(portal,'Spectrum',.067*(i-15),-.28,.017,.04,.06+.34*Math.sin(i*.33)**2,.015,i%4?S:W);
type(portal,'FIELD',0,.21,.025,1.74,.42,.001,W);
for(let [x,y,r] of [[2.12,1.13,.55],[-2.64,.04,.265],[-2.235,-.96,.146],[-2.6,-1.77,.211]]){disc(deck,'Washer',x,y,1.436,r,.062,M);disc(deck,'Knob',x,y,1.55,r*.84,.218,D);box(deck,'Pointer',x,y+r*.44,1.668,.035,r*.56,.024,W);ticks(deck,x,y,1.425,r*1.19,40,r*.145,G)}
for(let i=0;i<3;i++){const x=1.44+.496*i;box(deck,'Key bed',x,-.57,1.425,.452,.609,.121,M,.054);box(deck,'Keycap',x,-.57,1.525,.373,.504,.15,i===1?S:D,.06);if(i===1)for(let a of [-1,1])box(deck,'Pause',x+.045*a,-.57,1.61,.033,.146,.02,D);else if(i===0)box(deck,'Stop',x,-.57,1.61,.129,.129,.02,W);else disc(deck,'Start',x,-.57,1.61,.1,.02,W,3).rotation.z=PI/2}
box(deck,'Meter',1.94,-1.162,1.421,1.661,.21,.061,D,.03);for(let i=0;i<13;i++)disc(deck,'LED',1.228+i*.118,-1.162,1.46,.036,.034,S,12);for(let i=0;i<5;i++)for(let j=0;j<4;j++)disc(deck,'Speaker',-2.885+i*.096,-.709-j*.096,1.42,.026,.026,K,8);for(let i=0;i<4;i++)disc(deck,'Panel bolt',i%2?3:-3,i<2?-2.16:2.16,1.417,.039,.024,M,10);
const palm=group(set,'05 • Pixel pointer');const rows=['  ##         ',' #WW#        ',' #WW#        ',' #WW#        ',' #WW###      ',' #WW#WW###   ',' #WW#WW#WW## ',' #WW#WW#WW#W#','##WWWWWWWWWW#','#WWWWWWWWWWW#',' #WWWWWWWWWW#','  #WWWWWWWWW#','   #WWWWWWW# ','    #WWWWWW# ','    #######  '];
rows.forEach((s,j)=>{for(let i=0;i<s.length;i++)if(s[i]!==' ')box(palm,'Voxel',(i-2.5)*.1,-j*.1,0,.1,.1,.185,s[i]==='#'?K:W,.009)});
const tab=group(set,'06 • Leader tab');box(tab,'Grip',.142,0,0,.92,.48,.11,S,.052);disc(tab,'Button',-.043,0,.063,.173,.074,K);disc(tab,'Arrow',-.043,0,.115,.086,.037,W,3).rotation.z=-PI/2;for(let i=0;i<3;i++)box(tab,'Grip rib',.22+i*.077,0,.061,.04,.305,.029,D);
const strip=group(set,'07 • Articulated leader'),parts=[];
for(let j=0;j<25;j++){const g=group(strip,'Link '+j);box(g,'Cell',0,0,0,1.04,.267,.035,G);for(let a of [-1,1]){box(g,'Rail',0,.204*a,0,1.03,.042,.034,D);box(g,'Bridge',0,.172*a,0,.31,.072,.031,D)}parts.push(g)}
const handleKeys=[[0,-.29,.18,.13],[57,-.29,.18,.13],[65,-3.49,.47,.23],[70,-3.11,.31,.31],[80,-4.98,.1,.31],[82,-4.71,.1,.28],[86,-2.83,.07,.32],[91,-3.21,.08,.23],[96,-3.41,.37,.25],[102,-3.43,.42,.41],[112,-4.93,.17,.48],[117,-4.81,-.12,.69],[120,-3.95,-.59,.88],[123,-2.17,-.54,1.43],[127,-.28,.09,2.88]];
const fingerKeys=[[0,-3.08,-.89,1.05,-26],[6,-4.96,-.24,1.26,-8],[16,-9.74,.71,.89,7],[24,-9.42,.64,.68,-9],[30,-9.68,.93,.39,-4],[34,-9.19,.74,.32,-9],[40,-7.08,.04,.46,-25],[50,-4.42,-.81,.45,-31],[55,-4.27,-.9,.32,-11],[65,-3.06,.13,.46,-17],[71,-2.98,.13,.55,-32],[80,-4.98,.1,.55,-31],[88,-4.3,-1.34,1.18,-41],[96,-3.04,.08,.49,-14],[104,-3.2,.12,.62,-26],[112,-4.93,.17,.72,-40],[117,-4.81,-.12,.94,-43],[120,-4.09,-.68,1.18,-53],[123,-3.24,-2.41,1.27,-42],[130,-2.63,-4,2,-82],[171,8,-6.1,1.6,-65],[179,13.38,-3.36,1.51,42],[186,10.81,-1.12,.83,57],[193,10.98,-.092,.63,41],[202,10.95,.065,.62,41],[209,10.96,1.59,.62,36],[212,10.93,2.29,.625,34],[214,10.9,2.31,.63,34],[218,10.15,-.75,.78,25],[225,10.55,-1.94,.98,24],[233,10.4,-3.9,.78,21]];
const caseKeys=[[0,.77,.1,.51,0,0,0],[99,.77,.1,.51,0,0,0],[112,.53,.17,.56,0,0,5],[117,.32,.19,.87,3,0,11],[123,.85,.21,2.3,5,7,10],[128,1.97,.39,3.24,4,2,-1],[132,2.17,.35,3.51,-4,56,14],[133,2.18,.33,3.58,-4,96,20],[137,2.16,.28,3.64,-10,177,5],[141,2.09,.22,3.61,1,262,-18],[146,2,.23,3.66,6,352,-5],[154,2,.28,3.61,0,360,-3],[162,2,.28,3.61,0,360,0],[174,1.79,-2.36,2.07,-17,371,19]];
const transport=[[162,2,.28,3.61,0,0,0],[164,2.04,.28,4.19,0,0,1],[166,2.66,.27,4.74,1,3,-1],[170,5.38,-.41,4.29,10,6,-10],[174,7.04,-1.53,2.94,-4,8,-8],[178,9.08,-1.96,1.49,-6,4,-4],[182,9.85,-.89,.75,-2,0,0],[185,10,-.13,.575,0,0,0],[196,10,1.09,.575,0,0,0],[202,10,1.29,.575,0,0,0],[208,10,2.26,.575,0,0,0],[212,10,3.85,.575,0,0,0],[218,10,4.64,.575,0,0,0]];
const retreat=[[110,-7,0,0,0],[117,-5.85,.1,-1.7,-1],[120,-4,.21,-6.3,-4],[122,-2.65,.57,-10.63,-7],[124,.27,1.14,-20.4,-10],[126,7.4,4.8,-40,-14],[129,8.51,5,-65,-17]];
function move(o,list,t){let [x,y,z,a,b,c]=sample(list,t);o.position.set(x,y,z);o.rotation.set(a*rad,b*rad,c*rad,'ZXY')}
function update(t){const q=pose(t,rail);cam.position.copy(q.pos);cam.lookAt(q.focus);cam.rotateZ(q.roll);cam.updateMatrixWorld();
const fade=(a,b)=>{let v=Math.max(0,Math.min(1,(t-a)/(b-a)));return v*v*(3-2*v)};
const [bx,by,bz,br]=sample(retreat,t);board.position.set(bx,by,bz);board.rotation.z=br*rad;board.rotation.x=PI*.49*fade(124.5,127);board.rotation.y=PI*.5*fade(126,129);move(tray,caseKeys,t);lid.rotation.y=-2.94*fade(157.5,164.5);
if(t<=162){tape.position.copy(tray.position);tape.quaternion.copy(tray.quaternion)}else {move(tape,transport,t);tape.position.x+=sample([[165,0],[172,1.9],[181,3.6]],t)[0];tape.position.y+=sample(travelY,t)[0]}
const growth=fade(142,150);brand.scale.set(.001+1.10*growth,.001+1.09*fade(143,148),.001+.999*growth);brand.rotation.y=-.72*(1-fade(146,153));brand.rotation.z=-.17*(1-growth);brand.position.y=1.53+.81*fade(143,148);brand.position.z=2.58+growth*.77-1.18*fade(162,175);brand.position.y-=2.12*fade(162,175);brand.rotation.z+=.31*fade(162,175);
spool.rotation.z=-t*.024;for(let i=0;i<reels.length;i++)reels[i].rotation.z=fade(200,250)*PI*(i?2:3);
const [x,y,z,r]=sample(fingerKeys,t);palm.position.set(x+3.6*fade(134,177),y+sample(travelY,t)[0],z);palm.rotation.z=r*rad;palm.rotation.x=-.11;const s=sample([[0,1.02],[16,.92],[30,.94],[80,1.08],[115,1.02],[124,.97],[126,.001],[175,.001],[180,.83],[185,.9],[218,.82],[230,.001]],t)[0];palm.scale.setScalar(s);
const v=fade(29,52);select.scale.set(Math.max(v,.001),Math.max(.001,v),1);select.position.z=-.13+.169*fade(29,31);
const swap=fade(34,50);english.scale.x=1-.999*swap;english.position.x=2.445*swap;english.position.z=.138-.55*fade(48,50);chinese.position.x=-1.6*(1-swap);chinese.position.z=-.31+.631*fade(34,37)-.124*fade(47,51);chinese.scale.set(.001+.999*swap,.54+.46*fade(33,46),1);
const grip=fade(186,193)*(1-fade(211,218));palm.position.lerp(V(13.71,Math.min(4.45,tape.position.y-.72),.939-.21*fade(210,212)),grip);palm.rotation.z+=grip*.08;
const [tx,ty,tz]=sample(handleKeys,t);tab.position.set(tx,ty,tz);tab.rotation.z=.14*Math.sin(t*.51);const e=fade(54,63)*(1-fade(122,126));tab.scale.setScalar(.001+e*.999);
if(t>54&&t<120)palm.position.lerp(tab.position.clone().add(V(-.04,0,.251)),(fade(57,65)*(1-fade(80,83))+fade(89,96)*(1-fade(117,120))));
const base=V(-2.17,0,-.006).applyQuaternion(tray.quaternion).add(tray.position),start=V(.51,0,0).applyQuaternion(tab.quaternion).multiplyScalar(e).add(tab.position);
const bulge=.003+.20*(1-fade(66,74))+.165*Math.exp(-Math.pow((t-86)/5,2))+.14*Math.exp(-Math.pow((t-124)/2,2));
function at(w){const a=start.clone().lerp(base,w);a.y+=bulge*Math.sin(w*PI*1.5)*Math.sin(w*PI);a.z+=bulge*.78*Math.sin(w*PI);return a}
for(let j=0;j<parts.length;j++){let a=at(j/25),b=at((j+1)/25),f=parts[j],u=b.clone().sub(a);f.position.copy(a).lerp(b,.5);f.quaternion.setFromUnitVectors(V(1,0,0),u.clone().normalize());f.scale.set(Math.max(.00001,u.length()*e),.001+e,.001+e)}
play.scale.setScalar(.001+fade(217,222)*(1-fade(234,237)));portal.scale.setScalar(.001+.999*fade(234,238));portal.position.z=.178+.063*fade(234,238);
set.updateMatrixWorld(true);return q}
const accent=[select.getObjectByName('Area'),tab.getObjectByName('Grip'),...portal.children.filter(m=>m.name==='Spectrum')];
const paint=new T.MeshStandardMaterial({color:0xff753e});for(const o of accent)o.material=paint;
let lastText,lastInk;
function style(text='FIELD',color='#ff753e'){
 if(text!==lastText){lastText=text;const [a,b]=text.split('|');for(const [draw,id] of labels)draw(id==='INPUT'?a:(b||a))}
 if(color!==lastInk){paint.color.set(color);lastInk=color}
}
batch(set);update(0);return {set,cam,update,style,tray,lid,tape,palm,board,deck:chassis,display,portal,tab}}


const preset={id:74,name:'载体接力一镜到底',seconds:9,text:'BUILD|SHIP',hint:'用 | 分隔起点与终点。第一次拉动回弹，第二次牵出载体；盒子翻面后摄影机接力追入槽口，再推入圆窗。'};
function create(options={}){
 const world=rig(options),scene=new T.Scene(),width=options.width||960;
 scene.add(world.set,new T.HemisphereLight(0xf2f7ff,0x9aa8bd,1.78));
 for(const [x,y,z,c,power] of [[-9,-14,26,0xfff8ea,1.65],[2,8,4,0xc8ddff,1.13]]){const key=new T.DirectionalLight(c,power);key.position.set(x,y,z);scene.add(key)}
 scene.background=new T.Color(0x10121a);
 const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(width,Math.round(width*9/16),false);
 function draw(ctx,seconds,text=preset.text,color='#fc4b19'){
  world.style(text,color);const key=world.update(Math.min(270,Math.max(0,seconds*30)));gl.render(scene,world.cam);
  ctx.save();ctx.resetTransform();ctx.drawImage(gl.domElement,0,0,ctx.canvas.width,ctx.canvas.height);ctx.restore();return key;
 }
 function dispose(){const all=new Set();scene.traverse(o=>{if(o.isInstancedMesh)all.add(o);if(o.geometry)all.add(o.geometry);for(const m of [o.material].flat())if(m){all.add(m);for(const tex of Object.values(m))if(tex?.isTexture)all.add(tex)}});for(const o of all)o.dispose();gl.dispose();gl.forceContextLoss()}
 return {draw,world,dispose};
}
G.YouizHandoff={create,rig,pose,shots,sample,preset};
})(globalThis);
