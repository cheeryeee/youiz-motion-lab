// F1100–1619. Units on the contact sheet are 3.2 x 1.8 per exposure.
export function create(T,alt=false){
  const scene=new T.Scene(),cam=new T.PerspectiveCamera(32,16/9,.025,130);
  const pi=Math.PI,cos=Math.cos,sin=Math.sin,cl=x=>Math.max(0,Math.min(1,x)),smooth=x=>cl(x)**2*(3-2*cl(x));
  const V=(...a)=>new T.Vector3(...a),paper=0xf8f6f3,ink=0x19203a,blue=0x303872,silver=0xb4bdca,dark=0x111321;
  function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
  const group=(p,...a)=>add(p,new T.Group(),...a),cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,24,16),cyl=new T.CylinderGeometry(1,1,1,48),mats=new Map();
  function mesh(p,g,c,...a){if(!c.isMaterial&&!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.61}));return add(p,new T.Mesh(g,c.isMaterial?c:mats.get(c)),...a)}
  function box(p,c,x,y,z,w,h,d=.018,r=0){let o=mesh(p,cube,c,x,y,z);o.scale.set(w,h,d);o.rotation.z=r;return o}
  function egg(p,c,x,y,z,w,h=w,d=w,r=0){let o=mesh(p,ball,c,x,y,z);o.scale.set(w,h,d);o.rotation.z=r;return o}
  function disk(p,c,x,y,z,r,d=.04){let o=mesh(p,cyl,c,x,y,z);o.scale.set(r,d,r);o.rotation.x=pi/2;return o}
  function ring(p,c,x,y,z,r,d=.01){return mesh(p,new T.TorusGeometry(r,d,6,64),c,x,y,z)}
  function stroke(p,c,z,w,...pts){for(let i=2;i<pts.length;i+=2){let x=pts[i-2],y=pts[i-1],a=pts[i],b=pts[i+1];box(p,c,(x+a)/2,(y+b)/2,z,Math.hypot(b-y,a-x)+w*.5,w,w,Math.atan2(b-y,a-x))}}
  function frame(p,c,x,y,z,w,h,b=.014){stroke(p,c,z,b,x-w/2,y-h/2,x+w/2,y-h/2,x+w/2,y+h/2,x-w/2,y+h/2,x-w/2,y-h/2)}
  // Batch only fixed local parts; hinges, eyes and free glass remain separate.
  const whiteMat=new T.MeshStandardMaterial({roughness:.61});
  function batch(p){for(let g of [cube,ball,cyl]){let a=p.children.filter(o=>o.geometry===g&&o.material.isMeshStandardMaterial&&!o.material.transparent);if(a.length<3)continue;
    const b=new T.InstancedMesh(g,whiteMat,a.length);a.forEach((o,i)=>{o.updateMatrix();b.setMatrixAt(i,o.matrix);b.setColorAt(i,o.material.color);p.remove(o)});p.add(b)}}
  function label(p,text,x,y,z,h,c){const seg=['012345','12','01643','01623','5612','05623','056432','012','0123456','501623'],lines=[[-3,5,3,5],[3,5,3,0],[3,0,3,-5],[-3,-5,3,-5],[-3,-5,-3,0],[-3,0,-3,5],[-3,0,3,0],[-3,0,3,5],[-3,0,3,-5],[0,-6,0,6],[-3,-5,3,5]];
    const q=group(p,x,y,z);q.scale.setScalar(h/10);[...text].forEach((a,i)=>{let k=(i-(text.length-1)/2)*9;
      if(a==='.')box(q,c,k,-4.6,0,1.7,1.7,.85);else for(let j of (seg[a]??({P:'01546',K:'5478',S:'05623','$':'056239','/':'a',A:'015462',B:'56423',M:'5412',F:'0546'}[a]||''))){let [l,m,r,s]=lines[parseInt(j,16)];stroke(q,c,0,1.38,k+l,m,k+r,s)}});batch(q);return q}
  scene.background=new T.Color(0xe5e7f2);scene.add(new T.HemisphereLight(0xfafaff,0xb3b3cf,1.75));
  const key=add(scene,new T.DirectionalLight(0xfff4e6,2.15),-4,9,6);add(scene,new T.DirectionalLight(0xc8deff,1.1),4,3,-4);
  const studio=group(scene),board=group(scene),wall=group(studio),reel=group(studio);
  // Curved wall with a raking lattice of daylight, independent of shadow maps.
  let pos=[],idx=[];for(let i=0;i<=22;i++){let a=cl((i-1)/20)*pi/2;for(let x of [-55,75])pos.push(x,i===22?40:4-10*cos(a),i===0?40:1-10*sin(a));let k=i*2;if(i)idx.push(k-2,k-1,k,k,k-1,k+1)}
  let bg=new T.BufferGeometry();bg.setAttribute('position',new T.Float32BufferAttribute(pos,3));bg.setIndex(idx);
  const light=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{gain:{value:1}},vertexShader:'varying vec3 q;void main(){q=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:
  'varying vec3 q;uniform float gain;void main(){vec2 p=vec2(q.x+.55*q.z+1.3*q.y,q.z+.45*q.x-.53*q.y);vec2 v=abs(fract(p/vec2(2.8,7.4))-.5);float k=smoothstep(.02,.105,v.x)*smoothstep(.045,.14,v.y);gl_FragColor=vec4(mix(vec3(.49,.54,.69),vec3(.87,.89,.98),k)*gain,1.);\n#include <colorspace_fragment>\n}'});mesh(wall,bg,light);
  const palettes=[[0x342a29,0xc28f74,0xee7772,0xffd7b9,0xffedcf],[0x101629,0x38465c,0xb47991,0x772638,0xff9932]];
  function portrait(p,right=false){let skin=right?0xd68a78:0xf6b28b,hair=right?0x151527:0x382029,hood=right?0xe6b4bd:0xffe9c9;
    box(p,right?0x26344d:0x201d24,0,0,-.04,3.2,1.8,.07);
    if(right)for(let i=0;i<24;i++)egg(p,i%3?0xffb556:0xff4480,(i%2?1:-1)*(1.06+.44*sin(i*72)**2),-.77+1.5*sin(i*35)**2,0,.02+.055*cos(i)**2,.055,.018);
    const head=group(p,right?-.04:.20,right?.02:.04,.02),eyes=[];
    egg(p,hood,0,-.74,.07,1.14,.155,.13);egg(head,hood,0,0,.07,.93,.875,.21);
    if(!right)for(let i=0;i<24;i++){let a=i*pi/12;egg(head,i%2?hood:0xefceab,.842*cos(a),.776*sin(a),.145,.114,.097,.095,a)}
    egg(head,hair,0,0,.16,.767,.826,.226);egg(head,skin,0,-.035,.251,.571,.693,.248);
    for(let s of [-1,1]){
      egg(head,hair,s*.556,.105,.37,.14,.58,.082,s*.24);
      for(let j=0;j<4;j++)egg(head,j%2?hair:0x512f36,s*(.19+j*.06),.548-j*.052,.423+j*.006,.245,.089,.061,-s*(.44+j*.13));
      if(!alt){let eye=group(head,.234*s,.076,.484);eyes.push(eye);eye.rotation.z=s*.08;
        egg(eye,0x462631,0,.012,0,.144,.083,.028);egg(eye,0xffefe2,0,-.009,.016,.136,.073,.023);
        egg(eye,0x64372b,-.023,.003,.037,.07,.075,.019);egg(eye,dark,-.022,.013,.052,.043,.056,.011);egg(eye,paper,-.044,.044,.062,.018);
        egg(head,hair,s*.23,.237,.477,.153,.028,.021,s*.16);egg(head,0xf28c7b,.339*s,-.10,.453,.089,.039,.012,s*.12);batch(eye)}
      else{disk(head,blue,.73*s,0,.28,.178,.144);disk(head,0x68ebe2,.73*s,0,.37,.104,.064)}
    }
    if(alt){egg(head,ink,0,.054,.492,.623,.25,.09);for(let s of [-1,1]){const e=group(head,s*.225,.058,.58);eyes.push(e);egg(e,0x7bfff5,0,0,0,.05,.101,.027)}box(head,silver,0,-.34,.51,.41,.17,.06);for(let i=-2;i<3;i++)box(head,ink,i*.073,-.34,.55,.03,.112)}
    else{egg(head,skin,-.02,-.115,.483,.071,.079,.081);egg(head,0xa94749,0,-.314,.481,.133,.052,.023);egg(head,0xf57f73,0,-.345,.49,.106,.03,.02);egg(head,0x642f33,0,-.307,.503,.113,.011,.008)}
    egg(head,right?0x8e3244:0x5b4745,0,-.707,.33,.73,.118,.16,.038);batch(head);batch(p);
    return t=>{let move=right?smooth((t-1450)/94):0;head.rotation.set(right?.22-.32*move:-.104+.02*sin(t*.08),right?-.21+.38*move:-.186+.046*sin(t*.067),right?-.1+.2*move:.052);head.position.y=right?-.03+.059*move:.022;
      for(let e of eyes)e.scale.y=1-.95*Math.exp(-(((t-(right?1497:1464))/2.2)**2))}}
  function landscape(p,i){box(p,0x95cce8,0,0,-.045,3.2,1.8,.065);disk(p,0xffefbd,-.71,.39,.008,.249);box(p,0xc1b96d,0,-.48,.035,3.2,.824,.06);for(let j=-4;j<=4;j++)egg(p,i%2?0x798457:0x9ca676,j*.319,-.27,.065,.32,.16+.15*sin(j+i)**2,.047);box(p,dark,.31,-.086,.115,.139,.617,.08);egg(p,ink,.31,.304,.125,.122);batch(p)}
  function skyline(p,fine=false){box(p,0xc3d7e4,0,0,-.045,3.2,1.8,.07);disk(p,0xffebc9,-.78,.55,.001,.243);
    for(let j=0;j<3;j++)for(let i=0;i<16;i++){
      let h=.38+(.92-j*.26)*(.28+.72*sin(78*i+44*j)**2),x=(i-7.5)*.197,z=.045+j*.081,y=-.61+h/2;
      box(p,[0x9baaba,0x747e94,0x4c586b][j],x,y,z,.184,h,.075);box(p,0xe4dacc,x-.072,y,z+.041,.034,h,.012);
      if(fine)for(let k=0;k<Math.floor(h/.075);k++)box(p,k%5?0xa3bcc5:0xffddb4,x+.02,y+h/2-.042-k*.075,z+.043,.107,.018,.009)
    }
    for(let i=-22;i<=22;i++){let x=i*.071,y=-.372-x*x*.14;box(p,0x29354c,x,(y-.9)/2,.286,.074,y+.9,.062);box(p,paper,x,y,.31,.088,.023,.03,-.27*x)}batch(p)}
  // Separate gate, perforations, pressure plate and articulated exposures.
  function ribbonBase(last){const q=new T.Group();let w=last?1.2:3.425,x=last?-1.11:0;
    box(q,blue,x,0,-.133,w,2.32,.08);for(let s of [-1,1])for(let j=0;j<(last?5:14);j++)box(q,0xe2e8ff,-1.58+j*.244,s*1.036,-.085,.128,.127,.014);batch(q);return q}
  let gate=ribbonBase(false),tail=ribbonBase(true),cells=[],faceRun=[];
  for(let i=-9;i<=4;i++){let q=group(reel),base=gate.clone();q.add(base);let image=group(q);if(i===-4||i===-5)skyline(image);else if(i===-1||i===-8||i===-2||i>2)landscape(image,i);else faceRun.push(portrait(image,i<0));cells.push({q,i,base,image})}reel.add(tail);
  const gallery=group(studio);box(gallery,0x566184,0,1.09,0,85,.029,.027);
  for(let j=-6;j<=10;j++){let q=group(gallery,j*3.84,0,0);box(q,paper,0,0,-.11,3.51,2.07,.067);box(q,ink,0,1.035,.11,.145,.244,.04);if(j%3===0)skyline(q);else landscape(q,j);q.rotation.z=.047*sin(j*36)}
  const city=group(studio),cityPic=group(city);box(city,paper,0,0,-.131,3.354,1.98,.105);skyline(cityPic,true);city.scale.setScalar(2.23);
  const tag=group(city,-.996,.733,.365);box(tag,paper,0,0,0,1.12,.356,.095);label(tag,'1080P',0,0,.059,.203,blue);let back=group(tag);back.rotation.x=pi;label(back,'4K',0,0,.059,.226,blue);
  const counter=group(studio);box(counter,paper,0,0,0,4.55,3.79,.29);box(counter,silver,0,0,-.116,4.64,3.88,.186);
  box(counter,paper,-3.08,-.91,0,1.68,1.92,.24);box(counter,dark,-3.08,-.88,.142,.56,1.59);
  for(let i=0;i<9;i++)mesh(counter,cyl,0xb6bac5,-3.08,-1.57+i*.133,.168).scale.set(.24,.114,.24);
  label(counter,'1080P',-1.33,1.428,.179,.276,ink);label(counter,'$2/S',1.42,1.428,.179,.276,ink);label(counter,'S',-.653,-.83,.19,.313,ink);
  for(let j=0;j<16;j++)box(counter,ink,-1.94+j*.179,-1.508,.162,.048+.028*(j%3),.266);
  const flips=[];for(let i=0;i<2;i++){
    const x=i?.911:-1.453,w=i?2.39:1.23;box(counter,ink,x,0,.176,w,1.93,.047);
    for(let j=1;j<=8;j++){const plate=group(counter,x,0,.221);box(plate,dark,0,0,0,w-.065,1.81,.03);label(plate,i?'$'+j*2:String(j),0,0,.034,i?.735:1.02,paper);box(plate,0x343b52,0,0,.104,w-.046,.032);flips.push({plate,j,i})}}
  batch(counter);const marbles=Array.from({length:7},()=>egg(studio,0xb6bacf,0,0,0,.73));
  // The glass lies in its own XY plane. An irregular hole shares its vertices with the flying wedges.
  const pane=group(studio,2.85,-4.13,7.1);pane.rotation.set(-1.34,.045,.105);
  const glass=new T.MeshStandardMaterial({color:0xb7d9e6,transparent:true,opacity:.67,roughness:.22,side:T.DoubleSide,depthWrite:false});
  let rim=[],shards=[],outline=new T.Shape();outline.moveTo(-7,-6);outline.lineTo(9,-6);outline.lineTo(9,4);outline.lineTo(-7,4);outline.closePath();
  for(let i=0;i<32;i++){let a=i*pi/16,r=2.35+.35*sin(71*i)+.15*cos(5*i);rim.push(new T.Vector2(r*cos(a),r*sin(a)))}
  outline.holes.push(new T.Path(rim));mesh(pane,new T.ShapeGeometry(outline),glass);
  const intact=group(pane),cracks=group(pane);mesh(intact,new T.ShapeGeometry(new T.Shape(rim)),glass);
  for(let i=0;i<32;i++){let a=rim[i],b=rim[(i+1)%32],c=a.clone().add(b).multiplyScalar(1/3),q=group(pane,c.x,c.y,0);
    let shape=new T.Shape([new T.Vector2(),a,b].map(e=>e.clone().sub(c)));mesh(q,new T.ExtrudeGeometry(shape,{depth:.061,bevelEnabled:false}),glass);
    stroke(q,0xeaffff,.064,.021,-c.x,-c.y,a.x-c.x,a.y-c.y,b.x-c.x,b.y-c.y,-c.x,-c.y);batch(q);shards.push({q,c,i});
    stroke(cracks,0xf3ffff,.019,.034,a.x,a.y,b.x,b.y);if(!(i%3))stroke(cracks,paper,.024,.019,a.x,a.y,a.x*1.18+.2,a.y*1.18,a.x*1.44,a.y*1.44)}
  for(let j=-8;j<=10;j++){let v=j*.75,gap=Math.abs(v)<2.74?Math.sqrt(7.6-v*v):0;
    stroke(pane,0x88a6b7,.006,.013,v,-6,v,-gap);stroke(pane,0x88a6b7,.006,.013,v,gap,v,4);
    if(v<4){stroke(pane,0x88a6b7,.006,.013,-7,v,-gap,v);stroke(pane,0x88a6b7,.006,.013,gap,v,9,v)}}
  frame(pane,ink,1,-.71,.033,13.28,7.74,.102);frame(pane,silver,1,-1,.015,16,10,.063);
  for(let s of [-1,1]){stroke(pane,ink,.04,.074,s*2.93,-1.61,s*2.93,1.61,s*5.6,3.14);stroke(pane,ink,.04,.074,s*2.93,-1.61,s*5.6,-4.58)}
  ring(pane,ink,-4.32,.86,.066,.356,.047);stroke(pane,ink,.06,.08,-4.32,.51,-4.13,-.36,-4.77,-1.02,-4.13,-.36,-3.71,-1.19);stroke(pane,ink,.06,.08,-4.86,.08,-4.25,.24,-3.62,.76);batch(pane);batch(cracks);
  const doll=group(studio);egg(doll,blue,0,-.23,0,.67,.87,.54);egg(doll,0xd0d1f4,0,.8,0,1.09,1.04,.94);egg(doll,alt?ink:0xffc498,0,.72,.542,.85,.759,.58);
  for(let s of [-1,1]){egg(doll,ink,s*.465,-1.05,.33,.366,.68,.443,s*.36);egg(doll,paper,s*.9,-.123,0,.25,.683,.25,s*.93);egg(doll,alt?0x62ffff:ink,s*.315,.75,1.097,.077,.143,.043);egg(doll,blue,s*.99,.82,0,.217,.42,.32)}
  egg(doll,dark,0,.419,1.092,.094,.106,.041);if(alt)box(doll,blue,0,1.98,0,.47,.43,.44);batch(doll);
  // Contact sheets. The left relief repeats the exact film gate at the match cut.
  box(board,0xcac9cb,0,0,-1.32,45,32,.18);
  function sheet(x,y,w,h,z=-.98){let q=group(board,x,y,z);box(q,0x9797a3,.062,-.094,-.084,w+.065,h+.063,.044);box(q,paper,0,0,0,w,h,.054);
    box(q,0xaaa6a8,.26,h/2,.069,1.06,.331,.036,-.083);disk(q,ink,.26,h/2,.126,.075,.089);egg(q,silver,.242,h/2+.02,.164,.063);return q}
  let swatches=[],samples=[];
  for(let side=0;side<2;side++){let q=sheet(-8.15+side*5.03,5.96,4.78,3.57);let art=group(q,0,0,.138);art.scale.setScalar(1.34375);faceRun.push(portrait(art,!!side));
    label(q,side?'B 02':'A 01',-1.764,1.499,.064,.167,ink);
    for(let s of [-1,1])for(let v of [-1,1]){box(q,ink,s*2.17,v*1.22,.05,.234,.021);box(q,ink,s*2.17,v*1.22,.05,.021,.224)}
    palettes[side].forEach((c,i)=>{let x=(i-2)*.86;box(q,silver,x,-1.49,.048,.778,.027);let o=box(q,c,x,-1.49,.129,.823,.34,.05);let sample=ring(q,paper,[.06,.5,.16,-.45,1.18][i],[.639,-.11,-.43,.12,.63][i],1,.09,.012);swatches.push({o,i:i+side*5});samples.push(sample)});batch(q)}
  const plan=sheet(0,0,7.5,5);label(plan,'35 MM',-2.8,2.032,.081,.21,ink);box(plan,ink,0,1.809,.075,7,.018);
  frame(plan,ink,-.12,0,.077,4.95,2.95,.033);frame(plan,ink,-.12,0,.072,4.8,2.84);frame(plan,ink,-1.91,1.08,.07,.67,.455);
  for(let i=0;i<8;i++)ring(plan,ink,0,0,.076,.411+i*.128,.011);
  for(let s of [-1,1]){ring(plan,ink,s*2.93,.2,.075,.34);ring(plan,ink,s*2.93,.2,.075,.26);stroke(plan,ink,.079,.011,s*3.42,.2,s*2.5,.2);stroke(plan,ink,.079,.011,s*2.93,-.28,s*2.93,.68);for(let i=0;i<7;i++)box(plan,ink,s*3.12,-1.51+i*.067,.078,.671-i*.05,.015)}
  for(let j=0;j<10;j++)box(plan,silver,0,-1.32+j*.265,.057,4.9,.012);batch(plan);
  for(let [x,y,w,h] of [[-8.79,1.62,3.4,4.25],[-5.42,.31,2.46,3.26],[.81,5.29,3.13,4.34],[5.48,.8,2.88,4.21],[5.38,5.57,3.4,3.76],[-5.9,9.4,5,2.11],[-12.36,5.99,3.17,4.94]]){
    let q=sheet(x,y,w,h);q.rotation.z=.064*sin(x);if(x< -8||x>4){for(let j=-1;j<=1;j++){let pic=group(q,-.302,j*1.205,.156);pic.scale.setScalar(.611);landscape(pic,j);box(q,ink,w*.405,j*1.21,.108,.296,.051)}}else if(x>0){for(let i=0;i<8;i++)ring(q,ink,0,.31,.078,.26+.125*i);for(let i=-3;i<=3;i++)ring(q,ink,i*.35,-1.34,.078,.399).scale.x=.42}else for(let j=-7;j<=7;j++)box(q,silver,0,j*.169,.063,1.63+.331*sin(j),.029);batch(q)}
  for(let [x,y] of [[2.92,2.87],[-11.44,2.67],[-10.12,8.21]]){let q=group(board,x,y,-.792);q.rotation.z=.13;box(q,0xe3f529,0,0,0,1.24,1.24,.035);label(q,'F2',0,.24,.058,.214,ink);stroke(q,ink,.051,.034,-.42,-.33,.42,-.103)}
  const body=group(board),lens=group(board);box(body,ink,-.12,0,-.505,4.95,2.56,.73);box(body,silver,-.12,1.18,-.48,4.98,.65,.8);box(body,silver,-.12,-1.34,-.48,4.98,.27,.8);box(body,0x343c49,-2.2,-.15,-.065,.82,1.98,.25);
  for(let i=0;i<13;i++)box(body,ink,-2.51+i*.05,-.15,.062,.023,1.72,.02);
  for(let [x,w] of [[-1.92,.77],[-1.14,.25]]){box(body,0x343c49,x,1.15,-.035,w,.4,.18);box(body,ink,x,1.15,.06,w*.78,.28,.04)}
  for(let [x,r] of [[-1.92,.29],[1.78,.24],[.83,.46]]){mesh(body,cyl,silver,x,1.64,-.45).scale.set(r,.34,r);for(let j=0;j<32;j++)box(body,ink,x+r*cos(j*pi/16),1.64,-.45+r*sin(j*pi/16),.022,.27,.022)}
  for(let j=0;j<8;j++)box(body,silver,1.75,-.45+j*.07,-.12,.65,.022,.08);disk(body,paper,1.48,.55,-.105,.085,.09);
  for(let [z,r,d,c] of [[-.025,1.13,.2,0x343c49],[.16,1.19,.128,silver],[.247,1.105,.148,ink],[.364,1.23,.025,paper],[.38,.93,.027,silver]])ring(lens,c,0,0,z,r,d);
  disk(lens,0x414758,0,0,.219,1.12,.115);disk(lens,0x101627,0,0,.29,.307,.046);
  for(let j=0;j<60;j++){let a=j*pi/30;box(lens,j%5?silver:paper,1.106*cos(a),1.106*sin(a),.403,j%5?.037:.09,.012,.013,a);if(j%8===0)stroke(lens,ink,.288,.018,.308*cos(a),.308*sin(a),.922*cos(a+.47),.922*sin(a+.47))}
  batch(body);batch(lens);
  function update(t){
    const e=(a,b)=>smooth((t-a)/(b-a)),cut=t>=1434;
    function rail(rows){let i=0;while(i<rows.length-2&&rows[i+1][0]<t)i++;let a=rows[i],b=rows[i+1],f=e(a[0],b[0]);return a.slice(1).map((k,j)=>k+(b[j+1]-k)*f)}
    function view(x,y,z,d,p=0,a=0,r=0){cam.position.set(x+d*sin(a)*cos(p),y+d*sin(p),z+d*cos(a)*cos(p));cam.lookAt(x,y,z);cam.rotateZ(r);cam.updateMatrixWorld()}
    studio.visible=!cut;board.visible=cut;faceRun.forEach(fn=>fn(t));
    if(!cut){let [x,y,d,offset,p]=rail([[1100,-13,.35,23,17.1,.225],[1168,0,-1.06,20,14.6,.23],[1218,.65,-1.09,17.8,15.54,.217],[1240,2,-.53,15,18,.1],[1262,3,0,14.9,13.9,.039],[1286,4,0,14.6,12,.02],[1308,10.5,0,17.3,8,.084],[1350,15.84,0,16.3,5.8,.063],[1405,18,0,8.65,.55,0],[1434,18.7,0,2.98,0,0]]);
      view(x,y-2.63*(e(1143,1172)-e(1187,1220)),0,d,p,0,.049*(1-e(1100,1186)));gallery.position.set(0,4.52+8*e(1104,1140)-8.33*e(1218,1260)-1.13*e(1350,1403),-5.5);light.uniforms.gain.value=.59+.41*e(1100,1124);
      reel.position.x=x+offset;let bend=(1-e(1100,1168))*.87+.51*(1-e(1375,1408));
      for(let {q,i,base,image} of cells){let end=i===-3,a=i*.91+t*.064; q.position.set(i*3.42,bend*.37*sin(a),bend*cos(a));q.rotation.set(0,bend*.245*sin(a),bend*.09*cos(a));q.visible=(t>=1239||i< -3)&&Math.abs(offset+i*3.42)<d*.59+3;if(end){tail.position.copy(q.position);tail.rotation.copy(q.rotation)}}tail.visible=t<1239;
      pane.visible=t<1254;pane.position.x=2.85+1.37*e(1175,1222)+17*e(1219,1254);intact.visible=t<1172;cracks.visible=t>=1171;
      let u=(t-1172)/16;for(let {q,c,i} of shards){let v=u*(.9+.26*cos(i*5));q.visible=u>=0&&u<3;q.position.set(c.x*(1+1.16*v),c.y*(1+1.05*v),v*(6+2*sin(i*24))-3.4*v*v);q.rotation.set(v*i,v*4,v*3*sin(i))}
      doll.visible=t>=1165&&t<1188;doll.position.set(2.85+.047*(t-1172),-2.86-(t-1172)*(t<1172?1.45:.54),7.1);doll.rotation.set(.14*(t-1172),-.43,-.98-.108*(t-1172));
      city.visible=t>=1206&&t<1312;city.position.set(x-13*(1-e(1206,1259))-14*e(1284,1312),-.22*(1-e(1210,1262)),4.31);city.rotation.y=.34*(1-e(1214,1267))-.35*e(1280,1308);tag.rotation.x=pi*e(1265,1277);
      counter.visible=t>=1294&&t<1422;counter.position.set(14+1.15*e(1351,1405)-8*e(1405,1422),0,2.21);counter.rotation.y=-.115*(1-e(1340,1400));
      for(let {plate,j,i} of flips){let f=cl((t-1316-i)/53)*7+1-j;plate.visible=Math.abs(f)<.5||f===-.5;plate.rotation.x=pi*f;plate.position.z=.221+.94*Math.abs(sin(pi*f))}
      marbles.forEach((o,i)=>{let f=(t-1308)/13-i+.3;o.visible=t>1280&&f<1;o.position.set(10.92+Math.min(0,f)*2.23,f<0?-1.6+Math.abs(sin(pi*f))*1.93:.28-f*3,1.73)});
    }else{
      let [x,y,z,d,p,a,r]=rail([[1434,-8.15,5.96,-.842,2.98*1.34375,0,0,0],[1447,-7.77,5.96,-.842,5.41,.01,-.02,0],[1486,-5.635,5.82,-.84,10.84,.046,-.045,.021],[1558,-5.635,5.74,-.84,10.57,.018,-.026,.01],[1599,-2.81,2.47,.05,18.41,.07,-.21,-.036],[1620,-1.66,1.37,.38,15.3,.12,-.22,-.07]]);view(x,y,z,d,p,a,r);
      swatches.forEach(({o,i})=>{let v=e(1502+i*4,1512+i*4);o.visible=v>0;o.rotation.x=(1-v)*pi/2;o.position.y=-1.49+.26*(1-v);let s=samples[i];s.visible=t>1492+i*2&&v<1;s.position.y=[.639,-.11,-.43,.12,.63][i%5]-v*.67});
      for(let o of [body,lens]){let k=e(o===lens?1603:1608,1619);o.visible=k>0;o.scale.setScalar(k);o.position.z=-.845*(1-k);o.rotation.y=.44*(1-k)}
    }
  }
  update(1100);return {scene,cam,update}
}
