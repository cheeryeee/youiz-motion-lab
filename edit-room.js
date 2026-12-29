// Youiz / Edit Room 1.0 — Three r160 + space/glyphs.js. Time in seconds.
// Source cues: 0–9.82 / 281.42–289.86 / 417.97–422.60. No media or network required.
(function(G){'use strict';
function release(gl,scene,env,reflection){
 const items=new Set();
 for(const root of [scene,env])root.traverse(o=>{
  if(o.geometry)items.add(o.geometry);
  for(const m of [o.material,o.userData.mat].flat())if(m){items.add(m);if(m.map)items.add(m.map)}
  o.shadow?.dispose();
 });
 items.forEach(o=>o.dispose());reflection.dispose();gl.dispose();gl.forceContextLoss();
}
function slate(g,text,accent){
 g.fillStyle='#181b21';g.fillRect(0,0,1920,1080);g.fillStyle=accent;
 for(let j=0;j<19;j++)for(const y of [40,978])g.fillRect(24+100*j,y,69,62);
 g.font='900 240px system-ui';g.textAlign='center';g.textBaseline='middle';g.fillText(text,960,540,1550);
}
function makeRig({marks=[], keyNames=['CUT','PLAY'], displayImage, title=['国产','AI','剪辑'], levels, width=1280}={}){
const rms=levels?.length ? levels : Array.from({length:256},(_,i)=>Math.round(196*Math.abs(Math.sin(.19*i)*Math.cos(.72*i))));
const T=THREE,PI=Math.PI,TAU=PI*2,S=Math.sin,C=Math.cos,cl=x=>Math.max(0,Math.min(1,x)),ramp=(t,a,b)=>cl((t-a)/(b-a)),ease=(t,a,b)=>{const x=ramp(t,a,b);return x*x*(3-2*x)},lerp=(a,b,x)=>a+(b-a)*x;
const gl=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance',alpha:false});gl.setSize(width,Math.round(width*9/16),false);gl.outputColorSpace=T.SRGBColorSpace;gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.10;gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;
const sc=new T.Scene(),cam=new T.PerspectiveCamera(34,16/9,.05,95);sc.background=new T.Color(0xe9e6dd);
const env=new T.Scene();env.background=new T.Color(0x41434a);for(const [x,y,z,w,h,v] of [[0,9,1,22,3,4],[-5,3,4,2,11,7],[8,-1,2,1,18,8],[4,3,7,7,4,1.4],[0,-4,-2,15,2,1.5],[0,2,-9,5,10,2]]){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(v,v,v)}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)}let pm=new T.PMREMGenerator(gl);const reflection=pm.fromScene(env,.026);sc.environment=reflection.texture;pm.dispose();
sc.add(new T.HemisphereLight(0xf5f7ff,0xe4d4c2,.82));let sun=new T.DirectionalLight(0xfff5e9,2.26);sc.add(sun,sun.target);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-8,right:8,top:6,bottom:-6,near:.3,far:32});sun.shadow.bias=-.00018;sun.shadow.normalBias=.009;
for(let [c,k,x,y,z] of [[0xdeeaff,1.16,4,2,-3],[0xffebda,.39,4,-4,2]]){const a=new T.DirectionalLight(c,k);a.position.set(x,y,z);sc.add(a)}
const mat=(color,m=.17,r=.31)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r}),flat=c=>new T.MeshBasicMaterial({color:c,toneMapped:false});
const ink=mat(0x181c24,.48,.31),rub=mat(0x090c12,.08,.68),white=mat(0xf4ecdc,.14,.26),gray=mat(0xbfc3c3,.46,.35),silver=mat(0xe6e7ed,.96,.19),steel=mat(0x737785,.94,.24),red=mat(0xff4011,.23,.27),red2=mat(0xb51c00,.28,.24),blue=mat(0x2459ed,.33,.26),acid=flat(0xdbff65),hot=flat(0xff5021),black=flat(0x0f1317),light=flat(0xf8f8f3);
const group=(p,x=0,y=0,z=0)=>{let a=new T.Group();p.add(a);a.position.set(x,y,z);return a};let count=0;const geometry=new Map();function geo(key,make){if(!geometry.has(key))geometry.set(key,make());return geometry.get(key)}
function item(p,g,m,x,y,z,shade=true){let a=new T.Mesh(g,m);p.add(a);a.position.set(x,y,z);a.castShadow=shade;a.receiveShadow=shade;count++;return a}
function rounded(w,h,r){r=Math.min(w*.499,h*.499,r);let a=w/2,b=h/2,s=new T.Shape();s.moveTo(-a+r,-b);s.lineTo(a-r,-b);s.quadraticCurveTo(a,-b,a,-b+r);s.lineTo(a,b-r);s.quadraticCurveTo(a,b,a-r,b);s.lineTo(-a+r,b);s.quadraticCurveTo(-a,b,-a,b-r);s.lineTo(-a,-b+r);s.quadraticCurveTo(-a,-b,-a+r,-b);return s}
function slab(p,m,x,y,z,w,h,d,r=.06,b=.021){let k=[w,h,d,r,b].join('/');return item(p,geo(k,()=>{let v=Math.min(w*.2,h*.2,d*.45,b);if(r===0)return new T.BoxGeometry(w,h,d);let s=rounded(w-2*v,h-2*v,Math.max(.001,r-v));let g=new T.ExtrudeGeometry(s,{depth:d-2*v,bevelThickness:v,bevelSize:v,bevelSegments:3,curveSegments:7,bevelEnabled:v>0});g.translate(0,0,-d/2+v);return g}),m,x,y,z)}
function disc(p,m,x,y,z,r,d,n=52){let a=item(p,geo('d'+[r,d,n],()=>new T.CylinderGeometry(r,r,d,n)),m,x,y,z);a.rotation.x=PI/2;return a}
function ring(p,m,x,y,z,r,d,n=64){return item(p,geo('r'+[r,d,n],()=>new T.TorusGeometry(r,d,10,n)),m,x,y,z)}
function cable(p,m,points,r=.041){let c=new T.CatmullRomCurve3(points.map(a=>new T.Vector3(...a)));return item(p,new T.TubeGeometry(c,Math.max(64,points.length*3),r,10,false),m,0,0,0)}
function art(w,h,f){let c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c}
function tex(c){let a=new T.CanvasTexture(c);a.colorSpace=T.SRGBColorSpace;a.anisotropy=Math.min(8,gl.capabilities.getMaxAnisotropy());return a}
function decal(p,c,x,y,z,w,h,r=0,transparent=true){let g=geo('p'+[w,h,r],()=>{if(!r)return new T.PlaneGeometry(w,h);let q=new T.ShapeGeometry(rounded(w,h,r),10),uv=q.attributes.uv;for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)/w+.5,uv.getY(j)/h+.5);return q});return item(p,g,new T.MeshBasicMaterial({map:tex(c),toneMapped:false,transparent,depthWrite:!transparent}),x,y,z,false)}
const label=(p,str,x,y,z,w,h,color='#202329',face='bold 80px Consolas')=>decal(p,art(Math.min(1800,Math.ceil(w/h*106)),110,(b,W,H)=>{b.font=face;b.fillStyle=color;b.textAlign='center';b.textBaseline='middle';b.fillText(str,W*.5,55,W*.98)}),x,y,z,w,h);
function screw(p,x,y,z,r=.061){disc(p,steel,x,y,z,r*1.2,.03);disc(p,silver,x,y,z+.018,r,.025);slab(p,rub,x,y,z+.036,r*1.48,r*.28,.012,.008,.002).rotation.z=S(x*14+y)*2}
function pad(p,x,y,z,w,h){decal(p,art(192,192,(b)=>{let a=b.createRadialGradient(96,96,5,96,96,96);a.addColorStop(0,'#0a142094');a.addColorStop(.64,'#10162845');a.addColorStop(1,'#10181000');b.fillStyle=a;b.fillRect(0,0,192,192)}),x,y,z,w,h)}
const floorMap=tex(art(1024,1024,(g,w,h)=>{g.fillStyle='#e4e2da';g.fillRect(0,0,w,h);for(let i=0;i<32;i++){g.fillStyle=i%8?'#8e969c37':'#8e969c5a';g.fillRect(i*32,0,1,h);g.fillRect(0,i*32,w,1);for(let j=0;j<32;j+=8)if(!(i%8)){g.fillStyle='#4145489a';g.fillRect(i*32-8,j*32-1,17,2);g.fillRect(i*32-1,j*32-8,2,17)}}let k=19;for(let i=0;i<55000;i++){k=k*16807%2147483647;let x=k%1024;k=k*16807%2147483647;g.fillStyle=i%2?'#251f180c':'#ffffff46';g.fillRect(x,k%1024,1.75,1.75)}}));floorMap.wrapS=floorMap.wrapT=T.RepeatWrapping;floorMap.repeat.set(12,5);let floor=item(sc,new T.PlaneGeometry(84,35),new T.MeshStandardMaterial({map:floorMap,roughness:.83,metalness:0}),20,0,-.58);floor.castShadow=false;
const tables=[];function station(x){const p=group(sc,x,0,0);tables.push(p);return p}
function rail(p,x,y,w){slab(p,ink,x,y,-.54,w,.052,.045,.01);for(let i=0;i<w*5;i++)slab(p,i%10?steel:red,x-w/2+i*.2,y+.11,-.55,.014,i%5?.078:.17,.015,0)}
function roller(p,x,y,z,r,end=red){const a=group(p,x,y,z);disc(a,rub,0,0,-.08,r,.17);disc(a,silver,0,0,.036,r*.99,.063);disc(a,ink,0,0,.095,r*.91,.064);ring(a,steel,0,0,.137,r*.81,.021);for(let j=0;j<6;j++){let v=TAU*j/6;disc(a,end,C(v)*r*.59,S(v)*r*.59,.148,r*.18,.036);disc(a,rub,C(v)*r*.59,S(v)*r*.59,.17,r*.125,.017)}disc(a,silver,0,0,.171,r*.26,.12);disc(a,ink,0,0,.255,r*.11,.05,6);return a}
function film(p,x,y,z,w,h){let a=group(p,x,y,z);let s=rounded(w,h,.04);for(let k=0;k<Math.floor(w/.26)-1;k++)for(let dy of [-1,1]){let hole=new T.Path();let u=-w/2+.16+k*.26,v=dy*(h/2-.105);hole.moveTo(u,v-.05);hole.lineTo(u,v+.05);hole.lineTo(u+.144,v+.05);hole.lineTo(u+.144,v-.05);hole.closePath();s.holes.push(hole)}item(a,new T.ExtrudeGeometry(s,{depth:.049,bevelEnabled:false,curveSegments:3}),ink,0,0,0);for(let j=0;j<w-1;j+=1.18)slab(a,steel,-w*.5+.62+j,0,.05,1.085,h-.40,.012,.025,.004);return a}
const first=station(0);rail(first,0,2.14,10);label(first,'01   /   ROUGH CUT',-2.88,1.68,-.55,2.45,.25);label(first,'30 FPS    ●    REC',2.83,1.68,-.55,2.38,.25,'#e53a18');const words=group(first,-.35,.57,-.11);let letters=[];
for(let [text,x,size,col,side] of [[title[0],-2.43,1.33,'#151a22','#555962'],[title[1],.06,1.69,'#fc4213','#b3220e'],[title[2],2.43,1.33,'#14181d','#494c55']]){let o=GlyphMesh.make({text,color:col,side,finish:'metal',spacing:text==='AI'?-46:0,thick:24,bevel:1.24});o.scale.setScalar(size);o.position.x=x;words.add(o);o.traverse(k=>{if(k.isMesh){k.castShadow=k.receiveShadow=true;count++;letters.push(k)}})}
const strip=film(first,-1.68,-1.03,-.12,7.5,.91),strip2=film(first,4.08,-1.03,-.12,3.84,.91);const scissor=group(first,2.14,-1.1,.23);let blades=[];for(let sign of [-1,1]){const b=group(scissor,0,0,sign*.072);blades.push(b);const sh=new T.Shape();sh.moveTo(-.105,.52);sh.lineTo(.115,.53);sh.lineTo(.123,-.14);sh.lineTo(-.04,-1.41);sh.quadraticCurveTo(-.11,-1.49,-.12,-1.32);sh.closePath();item(b,new T.ExtrudeGeometry(sh,{depth:.065,bevelThickness:.016,bevelSize:.014,bevelSegments:2}),silver,0,0,0);slab(b,red,0,.55,.02,.196,.39,.15,.08);let loop=ring(b,red,0,1,.041,.325,.112);loop.scale.y=1.17}disc(scissor,steel,0,0,.17,.142,.08);screw(scissor,0,0,.24,.081);
const keys=station(10);pad(keys,.14,-.22,-.566,10,6);slab(keys,rub,0,0,-.22,7.57,4.39,.56,.39,.1);slab(keys,white,0,.04,.049,7.48,4.31,.43,.38,.095);slab(keys,steel,0,.1,.273,6.87,3.17,.103,.28);slab(keys,ink,0,.1,.338,6.75,3.08,.1,.28);let caps=[];
for(let [i,name,mark] of [[-1,keyNames[0],marks[0]],[1,keyNames[1],marks[1]]]){let b=group(keys,1.686*i,.1,.4);caps.push(b);slab(b,gray,0,0,.134,3.11,2.81,.414,.27,.094);slab(b,white,0,0,.365,3.03,2.75,.303,.26,.09);decal(b,art(800,800,(ctx)=>{ctx.beginPath();ctx.roundRect(0,0,800,800,180);ctx.clip();if(mark)ctx.drawImage(mark,0,0,800,800);else{
 ctx.fillStyle=i<0?'#191e26':'#f6491d';ctx.fillRect(0,0,800,800);ctx.fillStyle='#faf6ec';
 if(i<0){for(let j=0;j<3;j++)ctx.fillRect(178,192+156*j,[448,305,390][j],93)}
 else{ctx.beginPath();ctx.moveTo(268,178);ctx.lineTo(642,400);ctx.lineTo(268,622);ctx.fill()}
}}),0,.266,.522,1.68,1.68);label(b,name,0,-.836,.525,2.66,.407,'#131922','bold 82px Arial');slab(keys,rub,i*2.46,-1.774,.294,.55,.105,.059,.05);slab(keys,i===1?hot:steel,i*2.46,-1.774,.334,.425,.054,.048,.025);for(let k of [-1,1])screw(keys,3.421*i,k*1.834,.282,.074)}
label(keys,'YOU / AI      •      TOOL SELECT',0,-1.776,.27,3.92,.24);const cur=group(sc,0,0,1.4);let arrow=new T.Shape();[[0,0],[.11,-.92],[.328,-.677],[.535,-1.042],[.722,-.927],[.486,-.55],[.85,-.53]].forEach(([x,y],i)=>i?arrow.lineTo(x,y):arrow.moveTo(x,y));arrow.closePath();item(cur,new T.ExtrudeGeometry(arrow,{depth:.117,bevelEnabled:true,bevelSize:.039,bevelThickness:.03,bevelSegments:3}),ink,0,0,0);item(cur,new T.ExtrudeGeometry(arrow,{depth:.015,bevelEnabled:false}),hot,0,0,.157);
const cablePath=[[13.64,.07,-.18],[14.1,.07,-.18],[14.7,-.2,-.35],[15.34,-.81,-.22],[16.09,-.71,.02],[16.10,.18,.17],[15.49,.49,.045],[15.22,-.41,-.28],[16.31,-1.56,-.37],[18.46,-2.04,-.37],[18.79,-1.48,-.05]];let curve=new T.CatmullRomCurve3(cablePath.map(a=>new T.Vector3(...a)));item(sc,new T.TubeGeometry(curve,132,.107,16,false),red,0,0,0);const pulse=item(sc,new T.SphereGeometry(.175,32,16),acid,0,0,0);for(let j=0;j<6;j++)slab(keys,ink,3.72+j*.07,.07,-.17,.05,.35-j*.014,.36,.023);
const sound=station(20);let mic=group(sound,-1.4,.05,.12);pad(sound,-1.4,0,-.547,4.74,5.6);mic.rotation.z=-.128;
slab(mic,ink,0,-1.16,.1,2.15,.39,.36,.19,.1);disc(mic,steel,0,-1.4,.07,.28,.43);slab(mic,red,0,-1.58,.2,.42,.64,.44,.14,.11);
for(let i of [-1,1]){slab(mic,red,i*1.023,-.44,.225,.218,1.81,.378,.105,.07);disc(mic,steel,i*1.023,.21,.471,.175,.19);screw(mic,i*1.023,.21,.6,.106)}
slab(mic,steel,0,.416,.285,1.72,2.78,1.04,.817,.368);slab(mic,rub,0,.416,.737,1.48,2.51,.233,.71,.109);for(let j=-8;j<=8;j++){let y=j*.135,l=1.552-.66*Math.pow(Math.abs(j)/8,4);slab(mic,silver,0,.416+y,.87,l,.079,.123,.038,.034)}slab(mic,silver,0,.42,.942,.173,2.454,.119,.068,.046);disc(mic,ink,0,.25,1.014,.241,.076);disc(mic,hot,0,.25,1.059,.141,.04);ring(mic,silver,0,.25,1.073,.183,.017);
const consoleBox=group(sound,1.94,.0,0);slab(consoleBox,rub,0,0,-.27,3.68,3.89,.47,.24);slab(consoleBox,white,0,0,.019,3.63,3.87,.45,.24,.089);slab(consoleBox,steel,0,.72,.264,3.22,1.67,.088,.19);slab(consoleBox,rub,0,.72,.317,3.12,1.565,.072,.14);let volumes=[];
for(let k=0;k<47;k++)volumes.push(slab(consoleBox,k<27?hot:light,-1.408+.061*k,.756,.379,.036,.91,.036,.018,.007));label(consoleBox,'VOICE  /  01',-.811,-.408,.25,1.66,.225);let dial=group(consoleBox,.973,-.976,.347);disc(dial,steel,0,0,0,.601,.16);disc(dial,ink,0,0,.188,.509,.34);ring(dial,silver,0,0,.362,.473,.018);slab(dial,hot,0,.354,.38,.046,.23,.047,.01);
let taps=[];for(let k=0;k<3;k++){slab(consoleBox,ink,-1.216+k*.598,-1.055,.259,.562,.743,.135,.078);let b=group(consoleBox,-1.216+k*.598,-1.055,.349);taps.push(b);slab(b,!k?red:white,0,0,.081,.507,.659,.289,.093,.054);if(!k)disc(b,light,0,0,.24,.093,.027);else label(b,k===1?'II':'▶',0,0,.241,.31,.28,'#151923','bold 77px Microsoft YaHei')}
for(let i of [-1,1])for(let j of [-1,1])screw(consoleBox,i*1.62,j*1.73,.254,.043);
const edit=station(29.25);pad(edit,.1,-.15,-.561,11,6.3);slab(edit,ink,0,0,-.258,8.41,4.22,.56,.26,.11);slab(edit,gray,0,0,-.073,8.33,4.12,.27,.21,.06);slab(edit,ink,0,0,.059,8.14,3.95,.104,.188);let clips=[],clipText=['01   /   TITLES','02   /   VIDEO','03   /   VOICE'];let clipC=[blue,white,red];
for(let i=0;i<3;i++){let y=.956-i*.941;slab(edit,rub,0,y,.148,7.59,.856,.116,.11);let b=group(edit,0,y,.293);clips.push(b);let w=[4.61,3.82,6.88][i];slab(b,clipC[i],0,0,0,w,.749,.245,.112,.042);if(i===2){for(let j=0;j<77;j++){let h=.073+.396*Math.abs(S(j*.3)*C(j*1.8));slab(b,light,-3.23+j*.085,0,.132,.043,h,.02,.016,.006)}}else{label(b,clipText[i],-.62,0,.138,2.15,.298,i?'#131721':'#ffffff');for(let j=0;j<4;j++)slab(b,i?ink:light,w*.5-.85+j*.185,0,.135,.081,.32,.02,.02,.008)}for(let x of [-1,1]){disc(edit,steel,x*3.79,y,.213,.113,.114);screw(edit,x*3.79,y,.29,.056)}}
for(let i=0;i<53;i++)slab(edit,i%5?steel:white,-3.68+i*.141,1.605,.14,.019,i%5?.11:.27,.031,0);label(edit,'03    EDIT     /     30 FPS',-1.95,-1.661,.133,3.103,.236,'#f6f6e8');label(edit,'00:00:07:15',2.59,-1.662,.134,1.67,.26,'#dcff69');let head=group(edit,0,0,.713);slab(head,acid,0,.105,0,.045,2.996,.052,.018);slab(head,acid,0,1.633,0,.36,.262,.089,.069);let drums=[roller(edit,-4.55,.724,.18,.786,red),roller(edit,4.55,-.416,.18,.888,white)];
for(let i=-1;i<=1;i++){let y=i*.52;cable(sc,i===0?red:steel,[[23.76,y,-.167],[24.21,y,-.167],[24.63,y+.31,.059],[25.21,y+.31,.039]],.084);cable(sc,i===1?red:ink,[[33.34,y,-.206],[34.38,y,-.242],[34.96,y+.52,-.236],[36.04,y+.52,-.15]],.088)}
const pc=station(39.32);const display=group(pc,0,.24,0);pad(pc,0,-.1,-.565,11,7.5);slab(display,ink,0,0,-.01,7.07,4.49,.965,.344,.148);slab(display,white,0,0,.412,7,4.422,.807,.36,.152);slab(display,steel,0,.074,.829,6.58,3.877,.161,.241,.055);slab(display,ink,0,.074,.911,6.498,3.781,.151,.211,.048);
const screen=art(1920,1080,(g,w,h)=>{if(displayImage)g.drawImage(displayImage,0,0,w,h);else slate(g,'YOUIZ','#ff5428')});let disp=decal(display,screen,0,.074,.999,6.20,3.4875,.106,false);label(display,'CUT   /   STUDIO',0,-1.99,.822,1.48,.194);slab(display,hot,2.834,-1.989,.83,.44,.081,.052,.039);for(let i=0;i<9;i++)slab(display,ink,-3.04+.102*i,-1.994,.826,.041,.136,.039,.018);
const kb=group(pc,-.32,-2.661,.23);kb.rotation.x=.29;slab(kb,steel,0,0,0,5.45,1.256,.23,.144,.059);slab(kb,rub,0,0,.097,5.38,1.17,.121,.106);let keyDown=[];for(let j=0;j<3;j++)for(let k=0;k<15;k++){if(j===2&&k>4&&k<=9)continue;let wide=j===2&&k===4;let b=slab(kb,(k===14?red:(k===0?gray:white)),-2.427+.346*k+(wide?.865:0),.352-j*.352,.216,wide?2.02:.319,.312,.219,.053,.038);keyDown.push(b)}
let mouse=group(pc,3.534,-2.415,.098);mouse.rotation.z=-.29;slab(mouse,ink,0,0,-.093,.857,1.317,.289,.42,.13);slab(mouse,white,0,0,.145,.84,1.317,.433,.405,.188);slab(mouse,steel,0,.397,.36,.032,.446,.02,.011);slab(mouse,red,0,.302,.416,.117,.32,.133,.052);cable(pc,rub,[[3.691,-1.838,.02],[4.017,-1.27,-.24],[3.97,-.519,-.227],[3.418,-.281,-.14]],.042);
const points=[
[0,-.47,.10,9.12,-1.83,-1.34,-.092],[.72,.08,-.015,9.76,-.86,-.89,-.024],[1.12,2.55,-.389,9.83,.59,-.85,.054],[1.74,9.54,-.02,9.31,1.1,-1.26,.04],[2.29,10.05,.01,8.75,.49,-.68,-.01],[2.99,10.52,.045,8.53,-.47,-.67,-.021],[3.42,11.86,.091,6.37,-1.25,-.91,-.073],[3.89,15.48,-.389,6.56,-1.64,-1.98,-.21],[4.38,18.79,.06,8.41,-1.72,-.46,-.12],[5.04,20.05,.025,8.92,-.58,1.07,-.017],[5.69,21.48,-.08,8.65,1.29,.63,.048],[6.43,28.41,.14,10.86,2.47,-1.61,.092],[6.96,29.22,.08,10.48,1.06,-1.21,.046],[7.63,30.48,.00,9.83,-.43,-.89,-.031],[8.38,38.62,-.22,11.71,-2.07,-1.14,-.093],[8.92,39.31,-.32,11.68,-.67,-1.3,-.022],[9.35,39.4,.19,9.052,-.23,-.4,.009],[9.82,39.32,.314,6.70355,0,0,0],[10,39.32,.314,6.70355,0,0,0]];
function path(t,k){let j=0;while(j<points.length-2&&points[j+1][0]<t)j++;let a=points[j],b=points[j+1],l=points[Math.max(0,j-1)],r=points[Math.min(points.length-1,j+2)],h=b[0]-a[0],x=cl((t-a[0])/h);const slope=(a,b,c)=>{let v=(b[k]-a[k])/Math.max(.0001,b[0]-a[0]),w=(c[k]-b[k])/Math.max(.0001,c[0]-b[0]);return v*w<=0?0:2*v*w/(v+w)};return lerp(a[k],b[k],x*x*(3-2*x))+h*x*(1-x)*((1-x)*slope(l,a,b)-x*slope(a,b,r))}
let prior='';
const frame=(t,text='YOUIZ',accent='#ff5428')=>{
 if(text+'|'+accent!==prior){
   if(!displayImage){slate(screen.getContext('2d'),text,accent);disp.material.map.needsUpdate=true}
   red.color.set(accent);hot.color.set(accent);prior=text+'|'+accent;
 }
 const [x,y,z,dx,dy,roll]=[1,2,3,4,5,6].map(k=>path(t,k));cam.position.set(x+dx,y+dy,z);cam.lookAt(x,y,0);cam.rotateZ(roll);sun.position.set(x-4.7,7.8,11);sun.target.position.set(x,0,0);for(let g of tables)g.visible=Math.abs(g.position.x-x)<15.8;
 const close=ease(t,.28,.64),open=ease(t,.67,1.22);scissor.scale.setScalar(.79);scissor.rotation.z=PI+.2-.20*close+.85*open;scissor.position.y=-1.65+.27*close-.18*open;scissor.position.x=2.14+.8*open;blades.forEach((b,i)=>b.rotation.z=(i?1:-1)*(.53-.474*close+.34*open));strip2.position.x=4.08+1.49*ease(t,.61,1.5);strip2.position.y=-1.03+.72*ease(t,.65,1.69);strip2.rotation.z=.149*open;strip.position.x=-1.68-.43*open;
 letters.forEach((b,i)=>{let v=ease(t,.015+i*.034,.529+i*.032);b.position.z=.12+.41*(1-v);b.rotation.x=(v-1)*.339});
 const click=ease(t,2.68,2.86)-ease(t,2.92,3.22);caps[1].position.z=.43-.212*click;caps[0].position.z=.393+.059*S(3*t);cur.position.set(7.52+4.669*ease(t,1.41,2.59)+1.05*ease(t,3.09,3.88),-2.58+2.80*ease(t,1.75,2.58)-1.13*ease(t,3.06,3.82),1.33-.54*click);cur.rotation.z=.09+.1*click;cur.scale.setScalar(.76+.05*S(t*5));cur.visible=t>1.06;pulse.position.copy(curve.getPointAt(ramp(t,3.16,4.61)));pulse.visible=t>3.16&&t<4.61;
 mic.rotation.z=-.126+.215*ease(t,4.08,5.43);mic.position.z=.137+.11*S(5*t);dial.rotation.z=.95-ease(t,4.43,5.5)*3.6;volumes.forEach((v,k)=>{v.scale.y=.109+1.22*rms[(Math.floor(t*25)+k-19+rms.length)%rms.length]/255});taps.forEach((v,j)=>{v.position.z=.349-.1*Math.max(0,S((t-4.34-j*.25)*11))});
 clips.forEach((v,j)=>{const q=ease(t,5.87+.32*j,6.87+.32*j);v.position.x=[-1.18,1.56,-.154][j]-(1-q)*(j===1?-1.88:1.62);v.position.z=.293+(1-q)*1.31;v.rotation.z=(j-1)*.28*(1-q)});head.position.x=-3.57+7.05*ease(t,6.49,7.91);drums[0].rotation.z=-t*2.7;drums[1].rotation.z=t*2.42;keyDown.forEach((v,i)=>{v.position.z=.209-.073*Math.max(0,S(t*11+i*4))**6});gl.render(sc,cam);return gl.domElement};
return {frame,screen,path,points,dispose:()=>release(gl,sc,env,reflection),status:()=>('Three r'+T.REVISION+' | '+count+' meshes | '+gl.info.render.triangles+' triangles')}
}

// CUT/01 — tabletop film editor. All geometry in world units; front plate faces +Z.
function makeDeck(width=1280){
 const T=THREE, PI=Math.PI,U=PI*2,stage=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.1,90),gl=new T.WebGLRenderer({alpha:true,antialias:true,preserveDrawingBuffer:true,powerPreference:'high-performance'});
 gl.setSize(width,Math.round(width*9/16),false);gl.setClearColor(0,0);gl.toneMapping=T.ACESFilmicToneMapping;gl.toneMappingExposure=1.19;gl.outputColorSpace=T.SRGBColorSpace;
 const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();p.add(o);o.position.set(x,y,z);return o};
 const body=group(stage),base=group(body),lid=group(body),controls=group(body),spools=[],hardware=[],parts=[];
 function light(color,intensity,x,y,z){let l=new T.DirectionalLight(color,intensity);l.position.set(x,y,z);stage.add(l);if(x===-5){gl.shadowMap.enabled=true;gl.shadowMap.type=T.PCFSoftShadowMap;l.castShadow=true;l.shadow.mapSize.set(1536,1536);Object.assign(l.shadow.camera,{left:-5,right:5,top:5,bottom:-5,near:.4,far:23});l.shadow.normalBias=.013;l.shadow.bias=-.00025}}
 const env=new T.Scene();env.background=new T.Color(0x393a40);
 for(const [x,y,z,w,h,v] of [[0,8,0,14,4,4],[-6,3,3,2,9,6],[3,2,7,3,8,2.1],[8,2,-4,1,12,7],[0,-5,-2,6,2,2],[-1,0,-8,9,5,1.5]]){let m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(v,v,v)}));env.add(m);m.position.set(x,y,z);m.lookAt(0,0,0)}
 const pm=new T.PMREMGenerator(gl);const reflection=pm.fromScene(env,.035);stage.environment=reflection.texture;pm.dispose();
 stage.add(new T.HemisphereLight(0xf5fbff,0xdad0c6,.68));light(0xfff2da,2.1,-5,7,4);light(0xbadaff,1.3,5,3,-5);light(0xffffff,.38,3,-2,3);
 const mat=(color,m=.18,r=.36)=>new T.MeshStandardMaterial({color,metalness:m,roughness:r});
 const white=mat(0xe9e2d4,.2,.31),shell=mat(0xc6c2b9,.45,.27),ink=mat(0x191e23,.38,.35),rubber=mat(0x101215,.08,.57),al=mat(0xd9dde0,.94,.19),metal=mat(0x64676c,.89,.26),deep=mat(0x303238,.78,.26),orange=mat(0xff4b0b,.32,.27),blood=mat(0x79220a,.34,.39),bronze=mat(0xa18e71,.64,.42),glow=new T.MeshBasicMaterial({color:0xb8ff7f}),clay=mat(0xb9b4a9,.06,.69),wire=new T.MeshBasicMaterial({color:0x406d91,wireframe:true,transparent:true,opacity:.46}),plate=mat(0x2b3036,.35,.46);
 const cache=new Map();function geom(k,f){if(!cache.has(k))cache.set(k,f());return cache.get(k)}
 function mesh(p,geo,m,x=0,y=0,z=0){const o=new T.Mesh(geo,m);p.add(o);o.position.set(x,y,z);o.userData.mat=m;o.castShadow=o.receiveShadow=!!m.isMeshStandardMaterial;parts.push(o);return o}
 function box(p,m,x,y,z,w,h,d,b=.04){b=Math.min(b,w*.48,h*.48,d*.46);const geo=geom([w,h,d,b].join(':'),()=>{if(b<.002)return new T.BoxGeometry(w,h,d);const s=new T.Shape(),a=w/2-b*.48,c=h/2-b*.48,r=b*.62;s.moveTo(-a+r,-c);s.lineTo(a-r,-c);s.quadraticCurveTo(a,-c,a,-c+r);s.lineTo(a,c-r);s.quadraticCurveTo(a,c,a-r,c);s.lineTo(-a+r,c);s.quadraticCurveTo(-a,c,-a,c-r);s.lineTo(-a,-c+r);s.quadraticCurveTo(-a,-c,-a+r,-c);let g=new T.ExtrudeGeometry(s,{depth:d-b,bevelEnabled:true,bevelSize:b*.48,bevelThickness:b*.5,bevelSegments:3,curveSegments:4});g.center();return g});return mesh(p,geo,m,x,y,z)}
 function disc(p,m,x,y,z,r,d,n=64){let o=mesh(p,geom('d'+[r,d,n],()=>new T.CylinderGeometry(r,r,d,n)),m,x,y,z);o.rotation.x=PI/2;return o}
 function ring(p,m,x,y,z,r,t,n=88){return mesh(p,geom('o'+[r,t,n],()=>new T.TorusGeometry(r,t,8,n)),m,x,y,z)}
 function decal(p,x,y,z,w,h,paint,sw=640,sh=160){let c=document.createElement('canvas');c.width=sw;c.height=sh;let ctx=c.getContext('2d');paint(ctx,sw,sh);const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;let o=mesh(p,new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({transparent:true,map:tex,depthWrite:false,toneMapped:false}),x,y,z);o.userData.ink=true;return [ctx,tex]}
 function label(p,x,y,z,w,h,str,col='#222930',size=88){decal(p,x,y,z,w,h,(g,W,H)=>{g.fillStyle=col;g.font='900 '+size+'px Arial';g.textBaseline='middle';g.textAlign='center';g.fillText(str,W/2,H*.53,W*.96)},Math.max(240,Math.round(w/h*120)),120)}
 function screw(p,x,y,z){disc(p,rubber,x,y,z,.065,.028,20);disc(p,al,x,y,z+.016,.05,.025,20);box(p,ink,x,y,z+.03,.073,.012,.008,0).rotation.z=(x+y)*.6}
 box(base,ink,0,.06,-.12,6.08,4.15,1.05,.22);box(base,shell,0,.06,-.24,6.13,4.11,.68,.2);box(base,ink,0,.06,.14,6.15,4.14,.12,.045);
 for(let side of [-1,1]){box(base,orange,side*2.94,.055,-.08,.31,4.17,1.18,.13);for(let i=0;i<14;i++){let f=box(base,rubber,side*3.096,.22+i*.103,-.05,.02,.038,.58,.01)}for(let i=0;i<3;i++)box(base,metal,side*(1.15+i*.43),2.13,-.21,.27,.025,.64,.01);box(base,rubber,side*2.34,-2.068,-.13,.7,.22,.8,.08)}
 box(lid,ink,0,.06,.405,5.88,4.055,.18,.085);box(lid,white,0,.06,.495,5.84,4.01,.168,.078);
 box(lid,metal,0,.565,.582,5.46,2.83,.073,.035);box(lid,ink,0,.565,.62,5.39,2.75,.066,.03);box(lid,plate,0,.565,.653,5.25,2.63,.034,.016);
 for(let s of [-1,1])for(let h of [-1,1])screw(lid,2.794*s,.057+1.867*h,.59);
 for(let s of [-1,1]){
 let p=group(body,s*1.315,.60,.67),rot=group(p);spools.push([p,rot]);disc(p,rubber,0,0,.012,1.235,.076);ring(p,metal,0,0,.056,1.21,.026);
 disc(rot,metal,0,0,.103,1.144,.074);disc(rot,rubber,0,0,.245,1.074,.218);for(let i=0;i<7;i++)ring(rot,i%2?metal:deep,0,0,.35,.53+i*.071,.013);
 const reel=new T.Shape();reel.absarc(0,0,1.14,0,U,false);for(let i=0;i<6;i++){let t=i*U/6,cut=new T.Path();cut.absarc(.757*Math.cos(t),.757*Math.sin(t),.263,0,U,true);reel.holes.push(cut)}
 const foil=geom('reel',()=>new T.ExtrudeGeometry(reel,{depth:.064,bevelThickness:.014,bevelSize:.014,curveSegments:28,bevelSegments:2}));mesh(rot,foil,s===1?al:orange,0,0,.355);
 ring(rot,al,0,0,.427,1.136,.017);ring(rot,s===1?deep:blood,0,0,.436,1.061,.009);
 for(let i=0;i<6;i++){let a=(i+.5)*U/6;disc(rot,ink,.89*Math.cos(a),.89*Math.sin(a),.438,.043,.018,16);let mark=box(rot,s===1?ink:white,.963*Math.cos(a),.963*Math.sin(a),.446,.07,.019,.011,0);mark.rotation.z=a}
 disc(rot,ink,0,0,.451,.397,.088);disc(rot,metal,0,0,.501,.36,.055);ring(rot,al,0,0,.533,.33,.022);disc(rot,ink,0,0,.549,.307,.064);disc(rot,s===1?orange:white,0,0,.589,.236,.042);disc(rot,al,0,0,.623,.107,.065,6);disc(rot,rubber,0,0,.659,.055,.015,6);
 for(let a of [0,2*PI/3,4*PI/3]){const key=box(rot,metal,.284*Math.cos(a),.284*Math.sin(a),.596,.11,.045,.05,.016);key.rotation.z=a}
 for(let i of [-1,1])screw(lid,s*2.52,.57+i*1.175,.684);
 }
 for(let x of [-.26,.26]){disc(lid,metal,x,-.48,.75,.145,.16);disc(lid,al,x,-.48,.84,.117,.085);disc(lid,rubber,x,-.48,.89,.052,.012)}
 box(lid,orange,0,-.707,.715,.68,.047,.08,.02);
 box(controls,ink,-1.12,-1.39,.615,3.115,.79,.11,.05);box(controls,metal,-1.12,-1.39,.665,3.04,.727,.08,.036);box(controls,rubber,-1.12,-1.39,.718,2.968,.67,.05,.024);
 const [scope,tex]=decal(controls,-1.12,-1.39,.747,2.905,.605,()=>{},920,190);
 const play=group(controls,.965,-1.41,.635);box(play,blood,0,0,.017,.69,.678,.116,.055);box(play,orange,0,0,.113,.63,.612,.166,.069);const arrow=new T.Shape();arrow.moveTo(-.084,-.146);arrow.lineTo(.149,0);arrow.lineTo(-.084,.146);arrow.closePath();mesh(play,new T.ExtrudeGeometry(arrow,{depth:.013,bevelEnabled:false}),white,0,0,.20);
 const dial=group(controls,2.125,-1.38,.63);disc(dial,rubber,0,0,.035,.452,.081);disc(dial,al,0,0,.129,.42,.19);ring(dial,metal,0,0,.205,.392,.027);disc(dial,ink,0,0,.248,.366,.06);ring(dial,metal,0,0,.281,.314,.014);disc(dial,deep,0,0,.279,.27,.018);box(dial,orange,0,.277,.301,.031,.139,.018,.008);for(let i=0;i<32;i++){let t=i*U/32;box(dial,deep,.422*Math.cos(t),.422*Math.sin(t),.144,.018,.026,.14,.006).rotation.z=t}
 label(controls,-2.02,-.95,.599,1.27,.136,'CUT / 01    STUDIO');label(controls,-.17,-.95,.599,1.29,.111,'AI    •    EDIT SYSTEM');label(controls,.98,-.95,.599,.57,.116,'PLAY');label(controls,2.14,-.88,.599,.66,.094,'JOG');
 for(let i=0;i<9;i++)disc(lid,i<6?glow:orange,0,.16+i*.054,.699,.016,.032,10);
 function wave(t){const g=scope;g.fillStyle='#091112';g.fillRect(0,0,920,190);g.font='bold 69px Consolas';g.fillStyle='#eaf0dc';g.fillText('00:'+String(Math.floor(t)%60).padStart(2,'0')+':'+String(Math.floor((t*30+.00001))%30).padStart(2,'0'),21,89);g.fillStyle='#ff622d';g.font='bold 36px Consolas';g.fillText('EDT   /   30 FPS',22,151);for(let i=0;i<104;i++){let x=i/8+t*3.13,y=7+111*Math.abs(Math.sin(x)*Math.cos(x*2.9)*Math.sin(.32*x));g.fillStyle=i%8?'#c4efbe':'#ff713e';g.fillRect(362+5.1*i,94-y/2,3,y)}tex.needsUpdate=true}
 let style='';function skin(k){if(k===style)return;style=k;for(let o of parts){const orig=o.userData.mat;o.visible=!(o.userData.ink&&['clay','wire'].includes(k));o.material=k==='clay'?clay:k==='wire'?wire:k==='navy'?(orig===orange?navy:orig===white?mint:orig===plate?marine:orig):orig}}
 const navy=mat(0x184ee5,.37,.23),mint=mat(0x9aded7,.42,.33),marine=mat(0x072153,.5,.3);
 function draw(g,t,o={}){let {x=960,y=500,w=1040,rx=.2,ry=-.45,rz=-.055,explode=0,mode='normal',alpha=1}=o;skin(mode);body.rotation.set(rx,ry,rz,'YXZ');cam.position.set(0,0,6.2*1080/(2*w*Math.tan(PI*16/180)));cam.lookAt(0,0,0);cam.setViewOffset(1920,1080,960-x,540-y,1920,1080);cam.updateProjectionMatrix();lid.position.z=explode*.52;base.position.z=-explode*.61;controls.position.z=explode*1.22;
 spools.forEach(([p,r],i)=>{r.rotation.z=-t*(i?1.06:1.28)+.44*i;p.position.z=.67+explode*(1.69+.47*i);p.position.y=.60+explode*.15});dial.rotation.z=.5*Math.cos(t*1.6)-t*.39;play.position.z=.635-.076*Math.exp(-((t-1.19)**2)/.022);wave(t);
 gl.render(stage,cam);g.save();g.globalAlpha*=alpha;g.drawImage(gl.domElement,0,0,1920,1080);g.restore();return gl.info.render.triangles}
 return {draw,dispose:()=>release(gl,stage,env,reflection),meshes:parts.length,rev:T.REVISION,canvas:gl.domElement};
}

const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const out=x=>1-(1-clamp(x))**4, mix=(a,b,q)=>a+(b-a)*q;
// 04:41.42 • analytic transforms, not a recording. Each face accepts a CanvasImageSource.
function pose(i,t){
 const k=out((t-.145*i)/.62),theta=Math.PI*smooth((t-.81-.44*i)/.83);
 const z=smooth((t-4.14-.115*(2-i))/1.06),exit=smooth((t-6.33-.091*(2-i))/.94);
 return {x:mix(mix(424+536*i,811+157*i,z),960,exit),
  y:mix(mix(597,649-i*56,z)+641*(1-k),565,exit),
  rotation:-( (i-1)*8*z-6*z+10*exit )*Math.PI/180,
  sx:Math.max(.008,Math.abs(Math.cos(theta)))*(1-.77*exit),sy:1-.77*exit,front:theta>Math.PI/2};
}
function cards(g,t,text,accent,{faces=[],cover}={}){
 g.fillStyle='#e8ece7';g.fillRect(0,0,1920,1080);
 const inks=['#191e24','#08695b','#204ffe'];
 for(let i=2;i>=0;i--){
  const p=pose(i,t);g.save();g.translate(p.x,p.y);g.rotate(p.rotation);g.scale(p.sx,p.sy);
  g.beginPath();g.roundRect(-239,-253,478,506,24);g.shadowColor='#07131633';g.shadowOffsetY=7;g.shadowBlur=13;
  g.fillStyle=p.front?'#fff':inks[i];g.fill();g.shadowColor='transparent';g.clip();
  g.textAlign='center';g.textBaseline='middle';
  if(!p.front){g.fillStyle='#f2f0e9';g.font='bold 190px monospace';g.fillText('0'+(i+1),0,0)}
  else if(faces[i])g.drawImage(faces[i],-239,-253,478,506);
  else{
   g.fillStyle=inks[i];g.fillRect(-223,-237,446,329);g.fillStyle=accent;
   g.save();g.translate(0,-73);g.rotate(.14*i-.18);
   for(let j=-2;j<=2;j++){g.beginPath();if(i===0)g.arc(49*j,0,37,0,Math.PI*2);else if(i===1)g.roundRect(j*60-19,-106+14*j*j,38,212-28*j*j,19);else g.roundRect(-121+j*18,j*43-13,242,26,13);g.fill()}
   g.restore();g.fillStyle='#16191f';g.font='900 54px system-ui';g.fillText(text.split('|')[i]||text.split('|')[0],0,170,405);
  }
  g.restore();
 }
 if(t>7.42){const k=out((t-7.42)/.52);g.save();g.translate(960,540);g.scale((40+1880*k)/1920,(40+1880*k)/1920);g.translate(-960,-540);
  if(cover)g.drawImage(cover,0,0,1920,1080);else slate(g,text.replaceAll('|','  '),accent);g.restore()}
}
function outro(g,k,deck,text,color){
 const q=out(k/1.2),x=1391-29*q,w=830-35*q;
 g.fillStyle='#e8e9e2';g.fillRect(0,0,1920,1080);g.fillStyle='#29313b32';
 for(let a=0;a<1920;a+=36)for(let b=0;b<1080;b+=36)g.fillRect(a,b,3,3);
 g.save();g.translate(x,506+w*.376);g.scale(w*.62,w*.075);
 const shade=g.createRadialGradient(0,0,0,0,0,1);shade.addColorStop(0,'#10192162');shade.addColorStop(1,'#10192100');g.fillStyle=shade;g.fillRect(-1,-1,2,2);g.restore();
 deck.draw(g,417.97+k,{x,y:506,w,ry:-.56+.136*k,rx:.214,rz:-.044});
 g.textAlign='left';g.textBaseline='middle';g.font='900 160px system-ui';
 text.split('|').slice(0,2).forEach((line,i)=>{let v=out((k-.07-.18*i)/.55);g.save();g.beginPath();g.rect(85,214+202*i,810,224);g.clip();g.fillStyle=i?color:'#16191f';g.fillText(line,106,334+202*i+(1-v)*215,752);g.restore()});
}
const presets=[
 {id:71,name:'剪辑台一镜到底',seconds:9.82,text:'YOUIZ',hint:'剪刀、双键台、线缆、话筒、轨道和屏幕。'},
 {id:72,name:'三卡翻面收束',seconds:8.44,text:'构思|拍摄|剪辑',hint:'用 | 分隔三个卡面标题。'},
 {id:73,name:'双卷盘回场',seconds:4.63,text:'下期|再见',hint:'用 | 分隔两行标题。'}
];
const chapters=[['全程',0,9.82],['剪刀',0,1.4],['双键台',1.4,3.2],['线缆跟拍',3.16,4.61],['调音',4.38,5.9],['轨道吸合',5.87,7.8],['推入屏幕',7.63,9.82]];
// const cut=YouizEditRoom.create({marks:[a,b],faces:[c,d,e]}); cut.draw(ctx,71,3.9); cut.dispose();
function create(options={}){
 let rig,deck;
 function draw(g,id,time,text,color='#fc4b19'){
  const scene=presets.find(p=>p.id===id);if(!scene)throw RangeError('Unknown preset '+id);
  const t=Math.max(0,Math.min(scene.seconds,time));text=text||scene.text;
  g.save();try{
   g.setTransform(g.canvas.width/1920,0,0,g.canvas.height/1080,0,0);
   if(id===71){rig??=makeRig(options);g.drawImage(rig.frame(t,text,color),0,0,1920,1080)}
   if(id===72)cards(g,t,text,color,options);
   if(id===73){deck??=makeDeck(options.width);outro(g,t,deck,text,color)}
  }finally{g.restore()}
 }
 return {draw,dispose(){rig?.dispose();deck?.dispose();rig=deck=null}};
}
G.YouizEditRoom={create,makeRig,makeDeck,pose,presets,chapters};
})(globalThis);
