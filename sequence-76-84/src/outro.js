// 84 | F4395–4728. Z normal to deck, cassette exits along -Y.
export function create(T,alt=false){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,16/9,.012,100),P=Math.PI,S=Math.sin,C=Math.cos;
 scene.background=new T.Color(0x06091a);const light=new T.DirectionalLight(0xfff8ee,2.58);light.position.set(5,4,9);scene.add(light,new T.HemisphereLight(0xdee7ff,0x64688b,1.75));
 const W=0xe9e9ec,M=0x828bac,D=0x212441,K=0x090d22,B=0x192f92,L=0xd3fa27,F=0x9c87ee;
 const flat=color=>new T.MeshBasicMaterial({color}),mats=new Map(),geos=new Map(),cache=(k,f)=>{if(!geos.has(k))geos.set(k,f());return geos.get(k)};
 function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
 const group=(p,...a)=>add(p,new T.Group(),...a);
 function mesh(p,g,c,...a){if(typeof c==='number'){if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.52,metalness:.13}));c=mats.get(c)}return add(p,new T.Mesh(g,c),...a)}
 function poly(p,pts,d,c,...a){let s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}),c,...a)}
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,20,12);
 function box(p,x,y,z,w,h,d,c,r=0){if(!r){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
  return mesh(p,cache([w,h,d,r].join(),()=>{let b=Math.min(d*.32,r*.32),a=w/2-b,e=h/2-b,s=new T.Shape();s.moveTo(-a+r,-e);s.lineTo(a-r,-e);s.quadraticCurveTo(a,-e,a,-e+r);s.lineTo(a,e-r);s.quadraticCurveTo(a,e,a-r,e);s.lineTo(-a+r,e);s.quadraticCurveTo(-a,e,-a,e-r);s.lineTo(-a,-e+r);s.quadraticCurveTo(-a,-e,-a+r,-e);return new T.ExtrudeGeometry(s,{depth:d-b*2,bevelSize:b,bevelThickness:b,bevelSegments:2,curveSegments:4}).center()}),c,x,y,z)}
 function disc(p,x,y,z,r,d,c,n=48){return mesh(p,cache('d'+[r,d,n],()=>new T.CylinderGeometry(r,r,d,n).rotateX(P/2)),c,x,y,z)}
 function orb(p,x,y,z,w,h,d,c){let o=mesh(p,ball,c,x,y,z);o.scale.set(w,h,d);return o}
 function ring(p,x,y,z,r,q,c){return mesh(p,cache('r'+[r,q],()=>new T.TorusGeometry(r,q,8,72)),c,x,y,z)}
 function ticks(p,x,y,z,r,n,len,c,arc=P*2,start=0){for(let i=0;i<n;i++){let a=start+i*arc/n;box(p,x-r*S(a),y+r*C(a),z,len*.17,len*(i%5?1:1.46),.006,c).rotation.z=a}}
 // Engraved vector lettering; no texture or platform font.
 const glyph={Y:'002240 2224',O:'103041433414030110',U:'000314344340',I:'0040 2024 0444',Z:'00400444',V:'002440',H:'0004 0242 4044',S:'400002424404',A:'0401204144 0242',E:'40000444 0232',L:'000444',D:'00043443413000',T:'0040 2024',R:'04003041423202 2244',P:'04003041423202',0:'00304143340400',5:'400002424404'};
 function word(p,str,x,y,z,h,c,bold=.15){let q=group(p,x,y,z),w=h*.8;[...str].forEach((ch,i)=>{if(!glyph[ch])return;for(let seg of glyph[ch].split(' ')){let last;for(let j=0;j<seg.length;j+=2){let a=(i-(str.length-1)/2)*w*1.39+(+seg[j]-2)*w/4,b=(2-seg[j+1])*h/4;a+=b*.16;if(last){let dx=a-last[0],dy=b-last[1];box(q,a-dx/2,b-dy/2,0,Math.hypot(dx,dy)+h*bold*.74,h*bold,.006,c).rotation.z=Math.atan2(dy,dx)}last=[a,b]}}});return q}
 const deck=group(scene),screen=group(deck,-.42,.31,1.88),white=flat(0xfffaff),lime=flat(L);
 box(deck,0,0,.03,7.18,4.74,.3,K,.15);box(deck,0,0,1.12,7.16,4.72,.71,D,.13);box(deck,0,0,1.52,7.27,4.8,.19,W,.22);
 for(let k of [-1,1]){
  box(deck,2.89*k,0,.63,1.41,4.74,1.18,K,.12);box(deck,k*2.095,0,.32,.087,4.68,.34,M);box(deck,k*2.87,-2.39,.56,1.3,.16,.92,D,.09);
  for(let i=0;i<6;i++){box(deck,k*(2.47+.144*i),-2.478,.6,.046,.018,.5,K);box(deck,k*(2.39+.127*i),-2.22,1.62,.037,.19,.012,K)}
  for(let b of [-1,1]){disc(deck,3.38*k,2.14*b,1.627,.055,.02,M);box(deck,3.38*k,2.14*b,1.641,.08,.013,.008,D).rotation.z=.65}
 }
 box(deck,0,1.99,.49,4.3,.48,.67,K);box(deck,0,-2.374,1.08,4.35,.071,.59,K,.065);
 const hatch=group(deck,0,-2.394,.84);box(hatch,0,-.019,-.322,4.17,.065,.65,D,.022);
 for(let i=0;i<3;i++)disc(screen,0,0,-.19+i*.061,1.82-.068*i,.115,[K,M,K][i],112);
 ring(screen,0,0,-.014,1.69,.066,white);ring(screen,0,0,-.04,1.79,.029,M);disc(screen,0,0,-.048,1.61,.071,flat(0x030616),112);
 box(screen,0,0,-.003,2.46,1.42,.045,D,.081);box(screen,0,0,.024,2.39,1.36,.024,flat(0x10142c),.052);
 const sky=group(screen,0,0,.044),sun=new T.PlaneGeometry(2.36,1.328,1,2),colors=[];for(let c of [0x172d48,0x5b6869,0xde903c])for(let i=0;i<2;i++)colors.push(...new T.Color(c).toArray());sun.setAttribute('color',new T.Float32BufferAttribute(colors,3));let sunset=mesh(sky,sun,new T.MeshBasicMaterial({vertexColors:true}));
 for(let j=0;j<2;j++){let ridge=[[-1.18,-.66],[1.18,-.66]];for(let i=59;i>=0;i--){let x=i*.04-1.18;ridge.push([x,-.32-.086*j+.044*C(6*x)+.019*S(i*4)+.19*Math.max(0,x-.52)])}poly(sky,ridge,.001,flat(j?0x03050a:0x0a101a),0,0,.002+j*.002)}
 const name=word(screen,'YOUIZ',0,0,.061,.228,white,.225),rays=[-1,1].map(k=>box(screen,0,.386*k,.063,1.55,.011,.006,k>0?white:lime));
 word(screen,'PLAY',0,.94,.013,.052,M);for(let i=-15;i<=15;i++)box(screen,i*.039,-1.02,.012,.011,i%5?.036:.067,.009,i<-5?W:M);
 for(let k of [-1,1])disc(screen,k*.66,.938,.008,.027,.02,flat(F));
 for(let [x,y,r] of [[-2.85,.42,.346],[-2.36,-.94,.212],[-2.93,-1.65,.246]]){disc(deck,x,y,1.68,r,.13,K);disc(deck,x,y,1.789,r*.86,.13,y<-1?0xff9e16:D);ticks(deck,x,y,1.631,r+.065,33,.057,D);box(deck,x,y+r*.38,1.862,.031,r*.69,.018,y<-1?K:M)}
 for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)disc(deck,-2.94+i*.111,-.57+j*.125,1.62,.035,.018,D,12);
 const knob=group(deck,2.34,1.03,1.633),handle=group(knob,0,0,.28);ticks(knob,0,0,.015,.802,43,.104,D,4.45,-2.17);disc(knob,0,0,.035,.696,.086,M);disc(knob,0,0,.115,.561,.144,K);disc(knob,0,0,.211,.493,.08,D,alt?8:64);box(handle,.273,0,.049,.754,.198,.17,K,.078);box(handle,.513,0,.141,.186,.029,.014,white);
 word(deck,'LEVEL',2.34,-.058,1.625,.077,D,.12);
 const buttons=[],meter=[];box(deck,2.34,-1.66,1.64,2.04,.236,.068,K,.036);
 for(let i=0;i<14;i++)meter.push(disc(deck,1.45+i*.137,-1.66,1.681,.048,.022,new T.MeshBasicMaterial(),18));
 // Keycaps rotate on individual trunnions; icons on their reverse sides are upright at π.
 for(let i=0;i<3;i++){
  let x=1.72+i*.62,p=group(deck,x,-.83,1.817),cap=group(p),old=group(cap,0,0,.082),rev=group(cap,0,0,-.082);rev.rotation.x=P;
  box(deck,x,-.83,1.651,.56,.743,.084,K,.042);box(deck,x,-.83,1.709,.512,.697,.064,M,.04);box(cap,0,0,0,.43,.59,.144,i===1?W:D,.041);box(rev,0,0,-.005,.436,.598,.023,i===1?D:W,.039);
  if(i===0)box(old,0,0,0,.124,.124,.016,W);if(i===1)for(let k of [-1,1])box(old,.039*k,0,0,.043,.166,.016,D);if(i===2)poly(old,[[-.067,-.09],[.081,0],[-.067,.09]],.017,W);
  if(alt)ring(rev,0,.059,.024,.166,.012,i===1?W:B);
  const icon=group(rev,0,.061,.017);
  if(i===0){box(icon,-.091,-.035,.007,.035,.117,.02,B,.009);poly(icon,[[-.059,-.09],[-.059,.025],[-.014,.074],[0,.139],[.032,.121],[.031,.044],[.105,.044],[.079,-.091]],.015,B)}
  if(i===1){poly(icon,[[-.083,-.1],[0,-.045],[.083,-.1],[.083,.121],[-.083,.121]],.014,W);poly(icon,Array.from({length:10},(_,j)=>{let r=j%2?.027:.056;return [r*S(j*P/5),.033+r*C(j*P/5)]}),.013,D,0,0,.015)}
  if(i===2){poly(icon,[[-.129,.033],[.124,.114],[.089,-.109],[.001,-.046],[.093,.082],[-.041,-.015]],.016,B);poly(icon,[[-.036,-.041],[-.025,-.112],[.009,-.07]],.016,B)}
  let led=box(rev,0,.233,.015,.128,.019,.014,K,.006),burst=group(p,0,.203,.111);ticks(burst,0,0,.021,.292,9,.053,[B,F,0x45cbfe][i],2.36,-1.05);buttons.push({p,cap,led,burst,on:flat([L,0xc29aff,0x40eaff][i])});
 }
 // Pixel cursor built from contiguous extruded runs, pivot at fingertip.
 const hand=group(scene),pixels=['...###..........','...#o#..........','...#o#..........','...#o#..........','...#o####.......','...#o#oo####....','...#o#oo#oo###..','...#o#oo#oo#oo#.','##.#oooooooooo#.','#o##oooooooooo#.','.#oooooooooooo#.','..#ooooooooooo#.','...#ooooooooo#..','....#oooooooo#..','.....########...'];
 pixels.forEach((s,j)=>{for(let i=0;i<s.length;){let a=i,c=s[i++];while(s[i]===c)i++;if(c!=='.')box(hand,((i+a-1)/2-4)*.032,-j*.032,c==='#'?0:.006,(i-a)*.032,.032,.036,c==='#'?K:W)}});
 const tape=group(scene),reels=[];box(tape,0,0,0,4.01,2.3,.33,K,.061);box(tape,0,0,.18,3.975,2.27,.056,0x171832,.032);box(tape,0,.969,.213,3.96,.321,.056,D,.021);word(tape,'VHS',-.982,.966,.251,.101,W);word(tape,'05',.981,.966,.251,.103,L);
 for(let k of [-1,1]){
  let x=k*1.253;box(tape,x,0,.225,1.028,1.028,.06,0x4c5369,.091);disc(tape,x,0,.266,.41,.024,D);ring(tape,x,0,.281,.393,.007,W);let reel=group(tape,x,0,.279);reels.push(reel);disc(reel,0,0,.015,.31,.028,W);disc(reel,0,0,.035,.142,.02,D,alt?6:12);disc(reel,0,0,.048,.049,.014,M);ticks(reel,0,0,.04,.145,8,.098,D);
  for(let i=0;i<8;i++)disc(reel,.234*C(i*P/4),.234*S(i*P/4),.038,.021,.014,D,10);box(reel,.268,0,.041,.086,.028,.015,L);
  for(let y of [-.99,.717])disc(tape,1.869*k,y,.222,.03,.02,M,10);
 }
 for(let i=-17;i<=17;i++)box(tape,.038*i,-.445,.217,.006,i%5?.026:.058,.008,W);
 const label=group(tape,0,0,.245);box(label,0,0,0,1.388,.803,.073,D,.023);box(label,0,0,.039,1.33,.75,.02,W,.015);box(label,0,.312,.056,1.296,.067,.009,D);box(label,0,.274,.059,1.298,.009,.009,L);
 for(let i=0;i<4;i++)box(label,.141+i*.068,-.016,.058,.059,.562,.009,[0xbcbde4,0x8385c7,0x4e52a2,D][i]).rotation.z=-.37;
 box(label,-.316,-.087,.062,.533,.055,.01,L);word(label,'YOUIZ',-.317,.018,.075,.099,D,.235);word(label,'VHS',-.135,.183,.068,.029,D);word(label,'STEREO',-.215,-.209,.068,.017,D,.13);word(label,'YOUIZ',-.49,.316,.064,.018,W);
 for(let [x,y,w] of [[-.34,.149,.497],[-.34,-.153,.489],[0,-.299,1.28]])box(label,x,y,.065,w,.006,.007,D);
 const buddy=group(label,.301,-.28,.085),skull=group(buddy,0,.373,.012),arm=group(buddy,.067,.25,.034),star=group(label,.512,.177,.084);
 orb(buddy,0,.188,0,.078,.115,.057,D);box(buddy,0,.159,.052,.14,.026,.019,W);orb(skull,0,0,0,.126,.134,.084,0xaaa2d8);orb(skull,0,-.014,.047,.098,.083,.064,0xffd8b3);box(skull,0,.065,.086,.149,.047,.02,B,.012);
 for(let k of [-1,1]){orb(skull,k*.041,-.011,.106,.012,.019,.009,D);orb(skull,k*.112,-.022,.024,.024,.043,.026,W);box(buddy,k*.041,.08,0,.066,.145,.055,D,.019);box(buddy,k*.041,.021,.019,.074,.041,.065,W,.011);if(alt)box(skull,k*.072,.133,0,.04,.106,.04,W,.016).rotation.z=-k*.32}
 orb(buddy,-.084,.197,0,.028,.07,.033,W);orb(arm,.049,0,0,.073,.029,.029,W);orb(arm,.117,0,.001,.033,.035,.031,D);
 poly(star,[[0,.044],[.012,.012],[.044,0],[.012,-.012],[0,-.044],[-.012,-.012],[-.044,0],[-.012,.012]],.011,B);
 // [frame, target xyz, camera distance, tilt from deck normal, roll].
 const rail=[
  [4395,-.42,.31,1.924,2.36,0,.035],[4408,-.56,.11,1.88,4.33,.078,.153],[4421,-.46,.11,1.73,6.35,.28,.218],[4442,.42,.02,1.65,7.61,.47,.197],
  [4450,.92,.36,1.69,6.69,.43,.11],[4465,2.06,.91,1.81,3.18,.35,-.144],[4472,2.24,.75,1.83,3.04,.29,-.202],[4477,2.25,-.035,1.81,3.22,.28,-.201],[4484,2.28,-.625,1.82,3.13,.26,-.196],
  [4495,2.18,-.88,1.84,2.76,.208,-.116],[4524,2.017,-.831,1.843,2.04,.17,-.042],[4539,2.34,-.83,1.84,2.12,.16,.006],[4561,2.651,-.839,1.84,2.19,.18,.071],
  [4568,2.44,-.851,1.81,2.65,.27,.063],[4581,.54,-1.09,1.35,6.46,.58,-.023],[4597,0,-2.211,1.04,6.55,.77,-.075],[4603,0,-2.54,.81,6.12,.67,-.049],[4617,0,-4.08,.644,4.67,.41,.026],[4624,0,-4.225,.677,4.45,.29,.028],
  [4644,0,-4.031,.745,2.78,.13,-.049],[4672,0,-4.33,.762,1.707,.035,.009],[4710,0,-4.359,.769,1.567,.012,.014],[4728,0,-4.332,.769,1.55,0,.007]
 ];
 const cursor=[[4442,4.29,-1.43,2.45,.61],[4458,2.85,1.058,2.102,.42],[4463,2.818,1.07,2.074,.32],[4475,2.112,1.478,2.08,.21],[4481,1.534,.02,2.246,.43],[4489,1.135,-1.204,2.179,.283],[4505,1.61,-.981,2.131,.392],[4515,1.758,-.861,1.978,.413],[4526,1.767,-.877,1.969,.41],[4535,2.351,-.857,1.967,.431],[4541,2.388,-.883,1.973,.448],[4556,2.987,-.887,1.963,.435],[4561,3.012,-.906,1.976,.464],[4576,4.57,-3.75,2.386,.616]];
 function sample(rows,t){let j=1;while(j<rows.length-1&&t>rows[j][0])j++;let a=rows[j-1],b=rows[j],l=rows[j-2]||a,r=rows[j+1]||b,d=b[0]-a[0],u=Math.max(0,Math.min(1,(t-a[0])/d));return a.slice(1).map((x,k)=>{let i=k+1,y=b[i],s=(y-x)/d;function vel(p,q){let v=(q[i]-p[i])/(q[0]-p[0]);return v*s>0?2*v*s/(v+s):0}return x+(y-x)*u*u*(3-2*u)+d*u*(1-u)*((1-u)*vel(l,a)-u*vel(b,r))})}
 // Consolidate only static siblings. Animated parts keep separate pivots.
 function batch(p){let bins=new Map();for(let o of p.children){if(!o.isMesh||meter.includes(o)||rays.includes(o))continue;let k=o.material.uuid+o.geometry.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)}for(let items of bins.values()){if(items.length<4)continue;let q=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);items.forEach((m,i)=>{m.updateMatrix();q.setMatrixAt(i,m.matrix)});p.remove(...items);p.add(q)}}
 for(let p of [hand,knob,tape,...reels,label,name,deck,screen,...buttons.map(b=>b.burst)])batch(p);
 function update(t){
  function f(a,b){let u=Math.min(1,Math.max(0,(t-a)/(b-a)));return u*u*(3-2*u)}
  let [x,y,z,d,h,r]=sample(rail,t);cam.position.set(x,y-d*S(h),z+d*C(h));cam.lookAt(x,y,z);cam.rotateZ(r);cam.updateMatrixWorld();
  sky.visible=t<4418;sunset.material.color.setScalar(1-.986*f(4398,4417));name.visible=t>=4413;name.position.z=.061+.08*(1-f(4413,4423));white.color.setScalar(1);
  rays.forEach((o,i)=>{let g=f(4396+i*2,4419);o.visible=t>=4396;o.position.set(-.37+.37*g,.32+((i?.386:-.386)-.32)*g,.067);o.rotation.z=-.39*(1-g);o.scale.x=.85+.7*g});
  let knobTurn=f(4462,4475);handle.rotation.z=2.03*knobTurn;
  for(let i=0;i<meter.length;i++){let level=4+8*knobTurn-11*f(4569,4597);meter[i].material.color.set(i<level?(i>9?0xa991ff:0xc3f1ff):0x0a1023)}
  hand.visible=t>=4442&&t<=4576;let [a,b,c,rot]=sample(cursor,t);if(t>=4463&&t<=4475){a=2.34+.481*C(handle.rotation.z);b=1.03+.481*S(handle.rotation.z)}
  let push=0;buttons.forEach(({p,cap,led,burst,on},i)=>{
   let turn=f(4475+4*i,4486+4*i),hit=[4520,4536,4556][i],down=f(hit-5,hit)-f(hit+1,hit+6);
   cap.rotation.x=P*turn;p.position.z=1.817+.255*S(P*turn)-.041*down;led.material=t>=hit?on:mats.get(K);burst.visible=t>=hit&&t<=hit+11;burst.position.y=.172+.101*f(hit,hit+11);push=Math.max(push,down);
  });hand.position.set(a,b,c-push*.047);hand.rotation.z=rot+knobTurn*(1-f(4475,4486))*.22;
  hatch.rotation.x=-1.52*f(4594,4603);tape.position.set(0,-.92-3.41*f(4601,4619),.441);reels.forEach((q,i)=>q.rotation.z=(i?1:-1)*(3.71*f(4600,4627)+.74*f(4627,4671)));
  let rise=f(4620,4646);buddy.position.y=-.28+.013*S((t-4644)*.19)*rise;buddy.rotation.z=.047*S(t*.12)*rise;skull.rotation.z=.107*S(t*.142);arm.rotation.z=-1.15+1.91*f(4650,4668)+.51*S((t-4666)*.38)*(f(4660,4673)-f(4698,4715))-2.04*f(4706,4725);star.rotation.z=P*f(4664,4691);
 }
 return {scene,cam,update};
}
