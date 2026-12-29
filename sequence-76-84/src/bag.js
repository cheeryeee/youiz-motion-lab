// Shot 76. Y up; absolute frame numbers, including the flight rig's last pose.
export function create(T,alt=false){
  const scene=new T.Scene(), cam=new T.PerspectiveCamera(2*Math.atan(.45)*180/Math.PI,16/9,.025,85);
  const pi=Math.PI, tau=pi*2, {cos,sin,pow}=Math, V=(...a)=>new T.Vector3(...a);
  const sat=x=>Math.min(1,Math.max(0,x)), mix=(x,y,k)=>x+(y-x)*k;
  const ramp=(a,b,t)=>{let k=sat((t-a)/(b-a));return k*k*(3-2*k)};
  function track(t,keys){
    let j=1;while(j<keys.length-1&&t>keys[j][0])j++;
    const a=keys[j-1],b=keys[j],u=sat((t-a[0])/(b[0]-a[0]));
    return a.slice(1).map((v,i)=>mix(v,b[i+1],u));
  }
  let seed=76;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mats=new Map(), solid=(color,opt={})=>new T.MeshStandardMaterial({color,roughness:.74,...opt});
  function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
  const group=(p,...a)=>add(p,new T.Group(),...a);
  function mesh(p,g,m,...a){if(typeof m==='number'){if(!mats.has(m))mats.set(m,solid(m));m=mats.get(m)}return add(p,new T.Mesh(g,m),...a)}
  const cube=new T.BoxGeometry(), orb=new T.SphereGeometry(1,24,16), rod=new T.CylinderGeometry(1,1,1,12);
  function form(p,g,m,x,y,z,w,h,d){let o=mesh(p,g,m,x,y,z);o.scale.set(w,h,d);return o}
  const box=(p,m,...a)=>form(p,cube,m,...a), oval=(p,m,...a)=>form(p,orb,m,...a);
  const up=V(0,1,0), delta=V();
  function join(o,a,b,r){delta.subVectors(b,a);o.position.lerpVectors(a,b,.5);o.scale.set(r,Math.max(.001,delta.length()),r);o.quaternion.setFromUnitVectors(up,delta.normalize())}
  function wire(p,m,r,points){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(points),32,r,8),m)}
  function cord(p,m,r,n=20){const parts=Array.from({length:n},()=>mesh(p,rod,m));return fn=>{let a=fn(0);parts.forEach((o,i)=>{let b=fn((i+1)/n);join(o,a,b,r);o.scale.y+=.006;a=b})}}
  const ink=0x1a2032,cream=0xfff7e4,light=0xe2e7ff,acid=0xc1df3a,blue=alt?0x047888:0x283883;
  scene.background=new T.Color(0xe8edff);scene.add(cam);
  const hemi=add(scene,new T.HemisphereLight(0xfffaff,0xb5b9c3,1.65));
  const key=add(scene,new T.DirectionalLight(0xfff3dd,1.9),-6,9,4), rim=add(scene,new T.DirectionalLight(0xc8d5ff,.65),2,4,-4);
  const pool=add(scene,new T.PointLight(0x899cff,0,8),-3,3,1.9), flash=add(scene,new T.PointLight(0x94baff,0,8));
  // Locally generated print inks. The same four original motifs recur in the film negative.
  function texture(w,h,paint){const pixels=new Uint8Array(w*h*4);for(let j=0,k=0;j<h;j++)for(let i=0;i<w;i++){
    let [r,g,b,a=255]=paint(i/w,j/h,i,j);for(let c of [r,g,b,a])pixels[k++]=Math.max(0,Math.min(255,c));
  }const t=new T.DataTexture(pixels,w,h);t.colorSpace=T.SRGBColorSpace;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t}
  const shade=texture(64,64,(u,v)=>[255,255,255,255*pow(sat(1-4*((u-.5)**2+(v-.5)**2)),2)]);
  function shadow(x,z,w,d,a){let m=mesh(scene,new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({map:shade,transparent:true,opacity:a,color:0x030922,depthWrite:false}),x,.012,z);m.rotation.x=-pi/2;return m}
  const bagShade=shadow(.4,0,5.6,3.35,.53),contact=shadow(0,0,3.9,2.45,.83),footShade=shadow(-3,0,2.85,1.4,.7),paperShade=shadow(0,3.3,5.5,3.7,.41);
  const grid=texture(512,512,(x,y)=>{const d=Math.min(Math.abs(x-.5),Math.abs(y-.5)),l=Math.min(Math.abs(x*5%1-.5),Math.abs(y*5%1-.5));let k=240-39*(1-ramp(.031,.046,d))-23*(1-ramp(.026,.091,l))+rnd()*4;return [k-6,k-2,k+8]});
  grid.wrapS=grid.wrapT=T.RepeatWrapping;
  const floorGeo=new T.PlaneGeometry(40,36,40,72),p0=floorGeo.attributes.position;
  for(let i=0;i<p0.count;i++){const x=p0.getX(i),s=p0.getY(i),a=Math.min(pi/2,Math.max(0,(s-3)/3));p0.setXYZ(i,x,3*(1-cos(a))+Math.max(0,s-3-1.5*pi),-Math.min(s,3)-3*sin(a));floorGeo.attributes.uv.setXY(i,(x+.31*s)/6,(s-.19*x)/6)}
  floorGeo.computeVertexNormals();const floorMat=solid(0xffffff,{map:grid});mesh(scene,floorGeo,floorMat);
  function art(x,y,i){let n=rnd()*16;
    if(i===0){let k=sin(x*46+sin(y*3))*.13+sin(x*99+y*2)*.12+.68;
      if(y<.38&&x<.58)return [199+n,177+n,138+n];
      if(x>.61&&y<.36-.85*(x-.82)**2)return [214+n,173+n,123+n];
      if((x-.786)**2*42+(y-.63)**2*14<1)return x<.75&&y<.71?[185+n,110+n,64+n]:[35+n,22+n,17+n];
      return [305*k+n,208*k+n,60*k+n]}
    if(i===1){const j=Math.abs(x-.53),sky=y>.44+sin(x*12)*.06;if(sky)return [210+n,221+n,234+n];if(y<.36&&j<.02+(.36-y)*.82)return [112+n,112+n,115+n];let v=sin(x*215)+sin(x*46);return [37+n+v*14,51+n+v*12,50+n+v*16]}
    if(i===2){const k=(x>.61&&x<.82&&y>.19&&y<.91)?199:0;return [17+k+n,14+k*.86+n,19+k*.56+n]}
    const k=y<.34+.13*cos(5*x)?.36:y<.56+.16*sin(x*7)?.58:1;return [218*k+n,219*k+n,208*k+n];
  }
  const printMats=Array.from({length:4},(_,i)=>solid(0xffffff,{map:texture(256,144,(x,y)=>art(x,y,i))}));
  function print(p,w,h,i){let g=group(p);box(g,cream,0,0,0,w,h,.027);mesh(g,new T.PlaneGeometry(w*.93,h*.88),printMats[i],0,.009,.015);return g}
  const hero=print(scene,4.2,2.451,alt?1:0), relief=group(hero);
  for(let i=0;i<26;i++){let x=-1.88+i*.149,h=.4+rnd()*1.14;oval(relief,[0xd78c25,0xf6c959,0xa8621a][i%3],x,1.08-h/2,.022,.026,h/2,.014).rotation.z=.04*sin(i)}
  oval(relief,0xdba478,1.07,.19,.052,.438,.575,.03);oval(relief,0x2b1f21,1.24,.355,.08,.48,.596,.038);
  oval(relief,0x2b1f21,1.006,.722,.08,.362,.217,.033);oval(relief,0xcc8f63,.674,.13,.067,.106,.064,.018);
  oval(relief,ink,.703,.302,.079,.065,.023,.012);oval(relief,0xe1bf93,1.19,-.757,.081,.69,.318,.029);
  for(let i=0;i<3;i++)oval(relief,ink,.922,-.612-i*.156,.111,.026,.031,.012);relief.visible=!alt;
  // Hinged paper wings reveal the continuous cyclorama behind the departing table.
  const desk=group(scene,0,.031,3.38);desk.rotation.x=-pi/2;
  box(desk,0x205954,0,0,0,16,11,.045);
  for(let i=0;i<3;i++)box(desk,i===2?0xd3d9da:cream,0,0,.04+.021*i,9.56,6.45,.02).rotation.z=.137*(i-1);
  const kb=group(desk,-1.665,2.673,.14);kb.rotation.z=-.192;box(kb,ink,0,0,0,3.736,1.433,.09);
  for(let j=0;j<5;j++)for(let i=0;i<14;i++)box(kb,(i+4*j)%17===0?acid:(i<2||!j?0x689698:cream),-1.65+.254*i,-.52+.26*j,.077,.23,.23,.064);
  wire(desk,ink,.036,[V(-3.39,2.65,.145),V(-4.19,2.35,.143),V(-4.75,1,.142),V(-5.73,1.26,.13)]);
  for(let i=0;i<3;i++)oval(desk,[ink,0x727685,0x322958][i],3.3,2.26,.15+i*.055,.58-i*.09,.58-i*.09,.062);
  box(desk,0xe86426,3.425,-1.967,.156,2.13,.107,.114).rotation.z=.514;
  const clapper=group(desk,-3.86,-2.22,.143);clapper.rotation.z=-.36;box(clapper,ink,0,0,0,1.66,1.15,.06);box(clapper,cream,0,-.12,.05,1.56,.734,.026);
  for(let i=0;i<6;i++)box(clapper,cream,-.71+.27*i,.41,.06,.13,.23,.028).rotation.z=.59;
  for(let i=0;i<6;i++){let o=print(desk,i<4?1.03:1.66,1.05,i%4);o.position.set(i<4?-3.38+.49*(i%2):3.2,i<4?-.16-.16*i:.88-(i-4)*1.3,.205-.017*i);o.rotation.z=.16*sin(4*i)}
  const wings=[-1,1].map(s=>{let g=group(hero,s*2.09,0,-.052);box(g,floorMat,s*2.87,0,0,5.76,2.42,.023);return g});
  // Ink sketches on suspended stationery and loose cards.
  const sketch=Array.from({length:3},(_,k)=>solid(0xffffff,{side:T.DoubleSide,map:texture(96,112,(x,y)=>{
    x-=.5;y-=.51;let mark=false;
    if(k===0)mark=Math.abs(Math.hypot(x,y*1.18)-.32)<.014||Math.hypot(Math.abs(x)-.12,y-.065)<.035||Math.abs(y+.137-2*x*x)<.014&&Math.abs(x)<.19;
    if(k===1)mark=Math.abs(Math.abs(x)-.19)<.012&&y<.07&&y>-.28||Math.abs(y-.28+1.4*x*x)<.02&&Math.abs(x)<.21||Math.abs(sin(x*31))<.28&&Math.abs(x)<.23&&y>0&&y<.24-x*x;
    if(k===2)mark=Math.abs(Math.hypot(x,y*1.7)-.246)<.015||Math.abs(sin(35*x))<.34&&Math.abs(x)<.22&&y<-.1&&y>-.25||Math.abs(Math.abs(x)-.22)<.02&&y>.06&&y<.25;
    return mark?[59,65,91]:[224,228,246]
  })}));
  const lineY=x=>3.12+.005*x*x;wire(scene,ink,.009,[V(-10,lineY(-10),-3),V(0,lineY(0),-3),V(10,lineY(10),-3)]);
  const hung=[];
  for(let i=-6;i<=6;i++){const x=i*1.3,g=group(scene,x,lineY(x),-3);mesh(g,new T.PlaneGeometry(.58,.84),sketch[(i+6)%3],0,-.4,0);for(let s of [-1,1])box(g,ink,.188*s,0,.018,.034,.098,.045);hung.push(g)}
  for(let i=0;i<8;i++)print(scene,1.24,.78,i%4).position.set(4.2+i*1.47,1.98,-3.5);
  const papers=Array.from({length:28},(_,i)=>{
    const falling=i<15,fly=i>=21,x=(rnd()-.5)*10,z=3.2*rnd()-.66;
    const g=mesh(scene,new T.PlaneGeometry(.62,.84,3,5),sketch[i%3]);let pos=g.geometry.attributes.position;
    for(let j=0;j<pos.count;j++)pos.setZ(j,.07*pos.getY(j)**2+.03*sin(j%4));g.geometry.computeVertexNormals();
    return {g,x,z,falling,fly,start:falling?811+i*4:1010+(i-21)*5,twist:rnd()*tau};
  });
  const coin=mesh(scene,new T.CylinderGeometry(.194,.194,.045,32),solid(0xdde1ea,{metalness:.28,roughness:.28}));
  mesh(coin,new T.TorusGeometry(.158,.013,7,32),0x9faabe,0,.023,0).rotation.x=pi/2;
  // Radial cloth rings: body progressively gathers at the cord, then flares over a dark lining.
  const sack=group(scene), fabric=texture(512,256,(u,v,i,j)=>{
    const yarn=sin(i*2+j*.16)*13+sin(j*2)*10+rnd()*23;
    if([38,39,110,113,195,199,234,248].includes(j)&&i%6<4)return [161,179,229];
    return alt?[4+yarn,97+yarn,106+yarn]:[30+yarn,40+yarn,91+yarn]});
  const clothGeo=new T.PlaneGeometry(1,1,128,48),cloth=mesh(sack,clothGeo,solid(0xffffff,{map:fabric,side:T.DoubleSide,roughness:.82}));cloth.frustumCulled=false;
  const lining=oval(sack,0x080d25,0,0,0,1,1,1),tag=group(sack);
  box(tag,light,0,0,0,.294,.183,.024);box(tag,blue,0,0,.014,.265,.16,.012);
  for(let i=0;i<4;i++)box(tag,light,-.081+i*.055,.006,.024,.018,.068,.012).rotation.z=.37*(i-1);
  const cords=[-1,1].map(()=>({line:cord(sack,0xbfc8ec,.033),knot:oval(sack,light,0,0,0,.066,.081,.066)}));
  const profile=[[0,.83],[.07,1.21],[.21,1.42],[.37,1.59],[.47,1.62],[.57,1.56],[.72,1.23],[.78,1.07],[.82,1.14],[.88,1.06],[.96,1.23],[1,1.27]];
  const muzzle=V(),anchor=V();
  function drape(t,shut,load,blast){
    const punch=ramp(998,1008,t)-ramp(1008,1015,t), flutter=blast*sin(.53*t),rise=ramp(796,814,t);
    const h=2.02-.19*shut-.21*load-.71*punch+.15*flutter+.041*sin(.16*t),bend=-.38*load+.15*flutter;
    const width=1-.515*shut+.225*blast+.038*flutter;
    sack.position.y=-2.6*(1-rise);bagShade.visible=contact.visible=t>=804;
    const pos=clothGeo.attributes.position;
    for(let j=0;j<=48;j++){
      const v=1-j/48,neck=ramp(.36,.84,v),lip=ramp(.76,1,v),r0=track(v,profile)[0]*(1-.21*shut+neck*(width-1+.21*shut));
      for(let i=0;i<=128;i++){
        const a=tau*i/128,fold=sin((alt?8:11)*a+v*2+.46*sin(a*3)+.2*flutter),fine=sin(22*a+.52*sin(7*a)+v*3);
        const r=r0+(.047+neck*.093)*fold+(.02+lip*.075)*fine+.093*sin(5*a+9*v+flutter)*shut+.18*punch*sin(pi*v);
        const y=.025+v*h+v*(.043*fold+.065*lip*fine+.04*sin(3*a+v*7)+.096*blast*sin(a*4+t*.52));
        pos.setXYZ(j*129+i,bend*neck+r*sin(a),y,.77*r*cos(a));
      }
    }
    pos.needsUpdate=true;clothGeo.computeVertexNormals();
    lining.position.set(bend,.785*h,0);lining.scale.set(1.1*width,.084,.88*width);
    tag.position.fromBufferAttribute(pos,35*129+7);tag.position.z+=.035;tag.rotation.set(-.28,.31,-.09);
    muzzle.set(bend,h+.01,0);anchor.fromBufferAttribute(pos,9*129+109);
    cords.forEach(({line,knot},j)=>{const s=j*2-1,a=V().fromBufferAttribute(pos,9*129+(j?16:112));
      const point=u=>V(a.x+s*.046*sin(u*6+t*.11)+s*shut*u*.46,a.y-u*(.89-.49*shut)+shut*.33*sin(u*3.6),a.z+.58*sin(u*pi/2)+.07*u);
      line(point);knot.position.copy(point(1));
    });
  }
  // Original courier: padded flight cap and binocular goggles, or a long-eared automaton.
  const actor=group(scene),body=group(actor),head=group(body,0,1.095,0),boots=[],hands=[],legs=[],arms=[],eyes=[];
  const enamel=solid(alt?0xffad48:0xe7eaff,{roughness:.32}),glass=solid(0x4968ee,{roughness:.18,metalness:.16,emissive:0x172363});
  oval(body,ink,0,.019,0,.326,.259,.281);oval(body,enamel,0,.33,0,.388,.465,.282);
  oval(body,blue,0,.595,0,.416,.123,.328);box(body,ink,0,.22,.275,.185,.222,.047);box(body,acid,0,.242,.306,.089,.058,.02);
  oval(head,enamel,0,.095,-.05,.648,.646,.563);oval(head,alt?ink:0xf4c7a8,0,-.028,.209,.536,.457,.413);
  oval(head,0x8f414f,0,-.226,.578,.054,.061,.025);
  for(let s of [-1,1]){
    oval(head,ink,s*.583,.073,0,.118,.24,.221);oval(head,glass,s*.64,.071,0,.095,.165,.16);
    const eye=group(head,s*.216,-.024,.579);eyes.push(eye);oval(eye,alt?acid:ink,0,0,0,.074,.108,.043);oval(eye,cream,-.018,.047,.042,.022,.026,.013);
    if(alt){oval(head,enamel,s*.282,.812,0,.17,.486,.13).rotation.z=-s*.23;oval(head,ink,s*.29,.87,.088,.094,.323,.065).rotation.z=-s*.23}
    else {oval(head,ink,s*.255,.309,.396,.291,.21,.167);oval(head,light,s*.255,.325,.442,.277,.196,.166);oval(head,glass,s*.255,.326,.482,.247,.154,.157);oval(head,light,s*.255-.059,.369,.633,.018,.072,.009).rotation.z=-.48}
    const shoe=group(actor);boots.push(shoe);oval(shoe,ink,.061,-.093,.052,.309,.096,.221);oval(shoe,enamel,.059,0,.04,.296,.163,.209);oval(shoe,blue,-.025,.117,0,.168,.079,.167);
    const hand=group(actor);hands.push(hand);oval(hand,ink,0,0,0,.139,.155,.144);oval(hand,enamel,-.052,.062,.077,.081,.082,.08);
    legs.push([mesh(actor,rod,ink),mesh(actor,rod,ink),oval(actor,ink,0,0,0,.126,.126,.126)]);
    arms.push([mesh(actor,rod,enamel),mesh(actor,rod,blue),oval(actor,enamel,0,0,0,.128,.128,.128)]);
  }
  if(!alt){wire(head,light,.031,[V(0,.659,0),V(-.075,.809,0),V(-.199,.886,.01)]);oval(head,acid,-.201,.89,0,.064,.064,.064)}
  const tetherRoot=group(scene),tether=cord(tetherRoot,0xabb9ef,.019,26),end=V();
  function pose(t,load,blast){
    actor.visible=footShade.visible=t>=935;tetherRoot.visible=t>=951;
    const [x,y,z,a]=track(t,[[935,-7,.8,0,0],[946,-4.99,.88,0,-.22],[959,-2.94,.84,0,-.18],[968,-2.49,.87,0,-.13],[981,-2.61,.765,0,.04],[992,-2.82,.76,0,.4],[998,-2.785,.937,0,.56],[1006,-2.74,.828,0,.03],[1011,-2.76,.86,.06,-.12],[1016,-3.08,1.61,.16,.24],[1026,-3.19,1.91,.16,.5],[1042,-3.115,2.13,.08,.67],[1057,-4.1,2.89,0,1.56],[1070,-4.45,3.51,-.31,3.07],[1082,-4.66,2.28,-.5,5.15],[1092,-5.85,.75,-.56,6.35],[1099,-5,.85,-.61,tau]]);
    const run=1-ramp(953,963,t),stride=sin((t-940)*.5)*run,air=ramp(1010,1022,t)-ramp(1082,1093,t),grip=ramp(950,966,t)-ramp(1000,1007,t);
    actor.position.set(x,y+.115*Math.abs(stride),z);actor.rotation.z=air*a;body.rotation.z=a*(1-air);head.rotation.set(.166+.152*grip,.58-.45*air,.085*load);
    footShade.position.set(x,.013,z);footShade.material.opacity=.67-.55*air;
    for(let j=0;j<2;j++){
      const s=j*2-1;eyes[j].scale.y=1-.94*Math.max(0,1-Math.abs(t-1011)/3);
      const ankle=boots[j].position.set(s*.431+stride*s*.327+.075+.25*load,-y+.189+.224*Math.max(0,s*stride)+.37*load*j,-s*.19);
      ankle.lerp(V(s*.62,-.69+.164*s+.14*sin(.26*t+s),.21*s),air);boots[j].rotation.z=.38*s*air+.29*load*j;
      const [thigh,shin,knee]=legs[j],hip=V(s*.147,0,-s*.116);knee.position.lerpVectors(hip,ankle,.5).add(V(.18+.153*load,.025,.07));join(thigh,hip,knee.position,.127);join(shin,knee.position,ankle,.116);
      const shoulder=V(s*.25,.5,-s*.133).applyQuaternion(body.quaternion),wrist=hands[j].position;
      wrist.set(.28+s*.376-.32*s*stride,.378+.166*s,.292-s*.16).lerp(V(.405+s*.127-.12*load,.39+.151*load,.29-.092*s),grip).lerp(V(s*.903,.831+.15*sin(t*.31+s),.12),air);
      const [upper,lower,elbow]=arms[j];elbow.position.lerpVectors(shoulder,wrist,.5).add(V(-.085,-.132,.107));join(upper,shoulder,elbow.position,.127);join(lower,elbow.position,wrist,.104);
    }
    actor.updateMatrixWorld(true);hands[1].getWorldPosition(end);
    const release=ramp(1000,1006,t),slack=.34*(1-load)+.29*release;
    const tail=anchor.clone().lerp(end.clone().add(V(.42+air*.96,-.91+air*1.18,.11)),release);
    tether(u=>end.clone().lerp(tail,u).add(V(.133*release*sin(u*tau),-slack*4*u*(1-u)+.877*air*sin(u*pi)+.088*release*sin(8*u+t*.21),.063*sin(pi*u))));
  }
  // Luminous filaments fan out from the moving throat, not the world origin.
  const fountain=group(scene),colors=[0x88aaff,0xffaacd,0xd7e9ff,0x5889ff];
  const glow=(color,opacity)=>new T.MeshBasicMaterial({color,transparent:true,opacity,depthWrite:false,blending:T.AdditiveBlending});
  const rays=Array.from({length:26},(_,i)=>{
    let x=rnd()*7-4.4,z=2*rnd()-1,h=3+3*rnd(),path=[V(),V(x*.025,.49,z*.12),V(x*.27,h*.5,z*.53),V(x,h,z)];
    let mat=glow(colors[i%4],.43),o=wire(fountain,mat,.006+.016*rnd(),path);return o;
  });
  const halo=mesh(fountain,new T.TorusGeometry(.734,.033,9,64),glow(0xc4d8ff,.96));
  const sparkData=new T.BufferGeometry(),sparkPos=new T.BufferAttribute(new Float32Array(240*3),3);sparkData.setAttribute('position',sparkPos);
  const spark=add(fountain,new T.Points(sparkData,new T.PointsMaterial({color:0xe3efff,size:.032,map:shade,transparent:true,depthWrite:false,blending:T.AdditiveBlending})));spark.frustumCulled=false;
  const flare=add(fountain,new T.Sprite(new T.SpriteMaterial({map:shade,color:0x87aaff,blending:T.AdditiveBlending,transparent:true,depthWrite:false})));flare.scale.set(1.9,1.9,1);
  const star=oval(fountain,glow(0xffffff,1),0,.029,0,.146,.151,.146);
  // Continuous perforated stock along a path which doubles back in front of the lens.
  const negative=texture(1024,144,(u,v)=>{const x=u*4%1;
    if(v<.107||v>.893){let slot=x*10%1>.21&&x*10%1<.77&&Math.abs(Math.abs(v-.5)-.447)<.029;return [22,28,56,slot?0:255]}
    if(x<.034||x>.969)return [18,22,37];return art(x,(v-.107)/.786,Math.floor(4*u))});
  negative.wrapS=T.RepeatWrapping;
  const strip=new T.PlaneGeometry(1,1,320,5),film=mesh(scene,strip,new T.MeshBasicMaterial({map:negative,alphaTest:.45,side:T.DoubleSide}));film.frustumCulled=false;
  const route=new T.CatmullRomCurve3([V(0,1.8,0),V(-1.55,2.99,.15),V(-3.74,3.2,.38),V(-5.15,2.32,1.31),V(-4.53,1.62,2.52),V(-2.62,1.22,2.7),V(.6,1.01,2.48),V(3.14,1.27,2.32),V(5.52,1.16,2.51),V(7.91,1.48,2.27),V(11,1.06,2.21)]);
  const length=route.getLength(),stock=strip.attributes.position;
  for(let i=0;i<=320;i++){
    const u=i/320,p=route.getPointAt(u),edge=V(0,1,.24*sin(u*23)).applyAxisAngle(V(0,0,1),.13*sin(16*u));
    for(let j=0;j<=5;j++){const f=j*321+i,a=.5-j/5;stock.setXYZ(f,p.x+a*edge.x,p.y+a*edge.y,p.z+a*edge.z+.054*a*a);strip.attributes.uv.setX(f,u*length/6.14)}
  }
  // Reorder the strip by column so a draw range exposes complete transverse sections.
  const idx=[];for(let i=0;i<320;i++)for(let j=0;j<5;j++){const a=j*321+i;idx.push(a,a+321,a+1,a+321,a+322,a+1)}strip.setIndex(idx);
  function effects(t,blast){
    fountain.position.copy(muzzle);fountain.visible=blast>0;flash.position.copy(muzzle).add(V(0,.37,.45));flash.intensity=blast*(4.2+.67*sin(.84*t));
    rays.forEach((o,i)=>{let u=sat((t-1005-i%7)/15);o.geometry.setDrawRange(0,48*Math.floor(32*u));o.rotation.y=sin(i+t*.067)*.3;o.material.opacity=blast*(.29+.15*cos(.23*t+i))});
    halo.rotation.set(1.16,.22,.52+t*.03,'ZXY');halo.position.y=.156+.12*sin(t*.17);halo.material.opacity=blast*ramp(1011,1026,t);
    flare.material.opacity=blast;star.material.opacity=blast;spark.material.opacity=blast;
    for(let i=0;i<sparkPos.count;i++){const u=(i*.618+t*.032)%1,h=u*4.13;sparkPos.setXYZ(i,sin(19*i)*h*u*.67,h,cos(i*47)*u)}sparkPos.needsUpdate=true;
    const [meters]=track(t,[[1061,0],[1070,1.96],[1078,5.6],[1085,10],[1092,15.93],[1099,20.32]]);film.visible=meters>0;
    strip.setDrawRange(0,30*Math.floor(320*meters/length));negative.offset.x=-meters/6.14;
  }
  function update(t){
    const q=(a,b)=>ramp(a,b,t),shut=q(915,942),load=q(973,997)-q(998,1006),blast=q(1005,1012)-q(1070,1087),night=q(914,931)-q(1081,1104);
    const [cx,cy,cz,d,pitch]=track(t,[[780,0,.26,3.38,5.252,pi/2],[786,0,.58,3.3,5.18,1.23],[796,0,1.14,2.85,5.06,.63],[810,0,1.52,2.16,5.02,.254],[824,-.145,.81,0,5.48,.335],[844,-.1,.916,0,5.12,.24],[873,0,1.23,0,4.93,.224],[913,.36,1.045,0,4.94,.244],[945,-1.27,1.68,0,6.16,.139],[970,-1.105,1.49,0,4.98,.124],[998,-1.18,1.45,0,4.68,.098],[1011,-1.24,1.44,0,4.65,.095],[1023,-1.61,1.93,0,4.36,.053],[1042,-2.11,2.35,0,4.07,.052],[1058,-1.56,1.93,0,5.26,.103],[1070,-1.04,1.5,0,6.42,.147],[1084,.1,1.26,0,7.37,.171],[1092,1.84,1.2,0,7.34,.163],[1099,5.42,1.26,0,7.56,.163]]);
    cam.position.set(cx,cy+d*sin(pitch),cz+d*cos(pitch));cam.rotation.set(-pitch,0,0);
    const peel=q(781,793),land=q(810,824);desk.position.y=.031-peel*1.12;desk.position.z=3.38+peel*.97;desk.visible=t<794;
    wings.forEach((g,i)=>{g.rotation.y=(2*i-1)*(pi*.5*(1-q(781,788))+1.52*q(789,799));g.visible=t<799});
    hero.rotation.set(mix(-pitch,-pi/2,land),.06*sin(land*pi),-.069*land);
    hero.position.set(0,mix(cy,.055,land)+.45*sin(land*pi),mix(cz,2.98,land));
    paperShade.position.z=hero.position.z;paperShade.material.opacity=.16+.36*land;
    hemi.intensity=1.65-1.47*night;hemi.color.set(0xfffaff).lerp(new T.Color(0x7188ed),night);
    key.intensity=1.93-1.62*night;key.color.set(0xfff3dd).lerp(new T.Color(0x98abff),night);rim.intensity=.65+.18*night;pool.intensity=night*4.5;
    floorMat.color.set(0xffffff).lerp(new T.Color(0x404982),night);scene.background.set(0xe8edff).lerp(new T.Color(0x0b1126),night);
    drape(t,shut,load,blast);pose(t,load,blast);effects(t,blast);
    hung.forEach((o,i)=>{o.rotation.x=.058*sin(i+t*.061)+blast*.64*sin(.19*t+i);o.rotation.z=.085*sin(i+t*.048)});
    papers.forEach(({g,x,z,falling,fly,start,twist},i)=>{
      let u=sat((t-start)/(fly?45:31));g.visible=t>=800;
      if(falling){g.visible=t>=start&&u<1;g.position.set(x*(1-u)+.52*sin(u*6+twist),5.4-4.18*u,z*(1-u));g.rotation.set(.66*sin(7*u+twist),u*4+twist,twist*.33+u*3)}
      else if(fly){g.visible=t>=start&&u<1;g.position.set(-.16+x*u*1.56,1.64+8*u-6*u*u,z*u);g.rotation.set(7*u+twist,9*u,8*u+twist)}
      else{const lift=blast*(.16+.14*sin(i+t*.24));g.position.set((x<0?-1:1)*(1.95+Math.abs(x)*.54),.057+lift,z);g.rotation.set(-pi/2+lift,0,twist+lift)}
    });
    const spin=q(829,917);coin.visible=t>=821;coin.position.set(-1.7+4.41*spin,.067+.164*sin(pi*spin)+.21*Math.abs(sin(12*spin)),1.71);coin.rotation.set(.32,spin*8,1.38*sin(pi*spin));
    scene.updateMatrixWorld(true);
  }
  update(781);return {scene,cam,update};
}

