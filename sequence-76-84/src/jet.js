export function wordmark(solid,letters,alt,blue,ink){
 const pi=Math.PI,C=Math.cos,S=Math.sin;
 solid(letters,[[-2,-1],[-.83,1],[-.15,1],[.26,-1],[-.37,-1],[-.45,-.59],[-1.21,-.59],[-1.44,-1]],.49,blue,[[-.97,-.16],[-.64,.49],[-.54,-.16]]);
 solid(letters,[[.13,1],[1.73,1],[1.63,.58],[1.23,.58],[.98,-.57],[1.42,-.57],[1.32,-1],[.42,-1],[.77,.58],[.23,.58]],.49,ink);
 solid(letters,Array.from({length:alt?12:8},(_,i)=>{let a=i*pi/(alt?6:4),r=i%2?.094:.225;return [1.44+r*C(a),r*S(a)]}),.5,0xff5924);
}
// 83 | F3814–4394. Drawing board in XY; aircraft nose along -Z.
export function create(T,alt=false){
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(35,16/9,.015,550),pi=Math.PI,V=(...a)=>new T.Vector3(...a),S=Math.sin,C=Math.cos;
 const clamp=x=>Math.max(0,Math.min(1,x)),lin=(t,a,b)=>clamp((t-a)/(b-a)),ease=(t,a,b)=>{let u=lin(t,a,b);return u*u*(3-2*u)},rand=i=>{let v=S(i*37.127+5)*4531;return v-Math.floor(v)};
 const group=(p,x=0,y=0,z=0)=>{let o=new T.Group();o.position.set(x,y,z);p.add(o);return o};
 const mats=new Map(),lit=c=>{if(typeof c==='object')return c;if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.57,metalness:.14}));return mats.get(c)};
 const flat=(color,opacity=1)=>new T.MeshBasicMaterial({color,opacity,transparent:opacity<1,depthWrite:opacity===1,side:T.DoubleSide});
 function mesh(p,g,m,x=0,y=0,z=0){let o=new T.Mesh(g,lit(m));p.add(o);o.position.set(x,y,z);return o}
 const cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,24,16);
 function box(p,x,y,z,w,h,d,m){let o=mesh(p,cube,m,x,y,z);o.scale.set(w,h,d);return o}
 function orb(p,x,y,z,w,h,d,m){let o=mesh(p,sphere,m,x,y,z);o.scale.set(w,h,d);return o}
 function ring(p,x,y,z,r,d,m){return mesh(p,new T.TorusGeometry(r,d,8,56),m,x,y,z)}
 function line(p,pts,r,m){return mesh(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),Math.max(10,pts.length*3),r,6),m)}
 function path(a,K=T.Shape){return new K(a.map(([x,y])=>new T.Vector2(x,y)))}
 function solid(p,a,d,m,hole){let s=path(a);if(hole)s.holes.push(path(hole,T.Path));return mesh(p,new T.ExtrudeGeometry(s,{depth:d,bevelSize:.012,bevelThickness:.012,bevelSegments:2}),m)}
 function frame(p,w,h,z,q,m){for(let k of [-1,1]){box(p,k*w/2,0,z,q,h,.01,m);box(p,0,k*h/2,z,w,q,.01,m)}}
 function view(x,y,z,a=0,b=0,c=0,roll=0){cam.position.set(x,y,z);cam.lookAt(a,b,c);cam.rotateZ(roll)}
 const light=new T.DirectionalLight(0xfff5eb,2.5),fill=new T.HemisphereLight(0xc4dcff,0x64687e,1.55),fire=new T.PointLight(0xff6327,0,18);light.position.set(-6,7,5);scene.add(light,fill,fire);
 const desk=group(scene),cockpit=group(scene),air=group(scene),skin=group(scene),dial=group(scene),burn=group(scene),night=group(scene),sets=[desk,cockpit,air,skin,dial,burn,night];
 const ink=0x131b3b,blue=0x203cb8,paper=flat(0xf7f6f1),rule=flat(0x96949e),navy=0x101623,hot=flat(0xffeda8),orange=flat(0xff6529,.38);
 box(desk,0,0,-.13,90,80,.2,paper);
 const logo=group(desk),letters=group(logo),shadows=[];
 wordmark(solid,letters,alt,blue,ink);
 // Oblique projection along the key light, independent of renderer shadow maps.
 for(let i=0;i<20;i++){let q=group(logo),m=flat(0x10132b,.12*(1-i/21));for(let o of letters.children){let obj=mesh(q,o.geometry,m);obj.scale.z=.001}shadows.push(q)}
 const registers=group(logo);for(let i=0;i<17;i++)frame(registers,4.6+i*.31,4.6+i*.31,.002+i*.0004,.012,rule);
 const dash=new T.InstancedMesh(cube,flat(0xffffff),580),dummy=new T.Object3D();desk.add(dash);dash.frustumCulled=false;
 for(let i=0;i<dash.count;i++)dash.setColorAt(i,new T.Color(i%6?0x606071:blue));
 const pages=group(desk,8,0,0),sheets=[];
 for(let j=0;j<5;j++){
  let p=group(pages);sheets.push(p);box(p,.21,-.14,-.045,7.33,4.75,.02,flat(0x1b1734,.17));box(p,0,0,0,7.36,4.76,.04,j===4?paper:flat(0xe6e8f6,.55));
  frame(p,6.93,4.32,.028,.016,rule);for(let i=-5;i<=5;i++){box(p,i*.55,0,.04,.009,4.2,.008,rule);box(p,0,i*.37,.042,7,.009,.006,rule)}
  for(let k of [-1,1]){for(let i=0;i<3;i++)ring(p,1.65*k,.82,.053,.35+i*.14,.012,blue);box(p,k*1.6,-.7,.05,2.2,.022,.01,blue).rotation.z=k*.41}
  frame(p,4.55,2.68,.058,.02,blue);
 }
 const film=group(pages,0,0,2.08);for(let k of [-1,1]){box(film,0,k*2.02,.035,7.36,.48,.077,paper);box(film,k*3.28,0,.034,.8,3.61,.08,paper);for(let i=-11;i<=11;i++)box(film,.245*i,k*2.04,.094,.115,.147,.03,navy);for(let i=-16;i<=16;i++)box(film,k*3.3,.105*i,.085,i%4?.067:.18,.018,.014,navy)}
 // Pilot: visor and ear cups turn with the head, harness stays with the seat.
 const body=group(cockpit,-.88,-.96,.09),head=group(body,0,1.44,.27),mouth=group(head,0,-.32,.644),glass=flat(0x240f29,.48);
 box(cockpit,0,0,-.48,6.47,3.83,.08,flat(0x141e2b));orb(body,-.28,.44,-.15,1.05,1.42,.27,navy);orb(body,0,-.27,.09,1.27,.86,.56,0x655979);
 orb(head,0,0,0,.78,.81,.65,alt?0x263764:0xcfcacc);orb(head,0,-.065,.31,.565,.647,.385,0xd48b70);
 const eyes=[];for(let k of [-1,1]){
  orb(body,k*.96,-.19,.15,.37,.55,.41,0xb8c0cc);line(body,[[.59*k,.38,.36],[.63*k,.09,.63],[.43*k,-.63,.65]],.113,0x34284b);
  orb(head,k*.695,-.06,.02,.18,.36,.32,0x382c56);ring(head,.76*k,-.05,.03,.236,.053,0x9ea5bf).rotation.y=pi/2;
  line(head,[[.73*k,-.1,.08],[.59*k,-.43,.35],[.31*k,-.58,.51]],.085,0x463860);
  eyes.push(orb(head,k*.224,.04,.661,.103,.044,.028,0x1b1020));line(head,[[k*.12,.128,.68],[k*.25,.17,.65],[k*.36,.16,.604]],.022,0x48232b);
  for(let i=0;i<6;i++)line(head,[[k*(.18+.051*i),.71,.12],[k*(.24+.047*i),.54,.46],[k*(.32+.034*i),.32,.54]],.043,0xcfbdac);
 }
 orb(head,0,-.1,.671,.08,.106,.104,0xb67561);orb(mouth,0,0,0,.157,.054,.037,0x47161c);orb(mouth,0,.022,.027,.137,.019,.017,0xffdec1);
 orb(head,0,.087,.516,.659,.302,.269,glass);line(head,[[-.63,.14,.52],[-.38,.3,.685],[.29,.31,.692],[.605,.16,.59]],.031,navy);
 box(head,.32,.21,.728,.17,.054,.013,flat(0xe4edff,.7));if(alt){for(let k of [-1,1])ring(head,k*.255,.061,.73,.198,.045,0x4ca8cc)}
 const arch=group(cockpit);line(arch,[[.14,-1.69,1],[1,-.28,1],[1.82,.68,.94],[2.72,1.41,.8]],.25,navy);line(arch,[[-2.77,1.27,-.18],[-2.22,1.43,-.18],[.3,.21,-.2],[2.71,-.58,-.2]],.101,navy);
 // Procedural cloud sea and curved atmospheric limb; noise sampled in world space.
 const skyMat=new T.ShaderMaterial({side:T.BackSide,uniforms:{mode:{value:0},clock:{value:0}},vertexShader:
 'varying vec3 v; void main(){v=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:
 `varying vec3 v;uniform float mode,clock;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
 void main(){vec3 d=normalize(v); float h=d.y+.13*d.x*d.x;vec2 uv=d.xz*4./max(.07,-h)+vec2(0.,clock);
 float a=0.,w=.54;for(int i=0;i<5;i++){a+=w*n(uv);uv=mat2(1.7,1.24,-1.24,1.7)*uv;w*=.5;}
 vec3 sky=mix(vec3(.19,.34,.52),vec3(.009,.054,.13),smoothstep(-.07,.29,h));
 vec3 land=mix(vec3(.013,.034,.072),vec3(.49,.59,.67),smoothstep(.29,.83,a));
 if(mode==1.)land=mix(vec3(.042,.027,.026),vec3(.41,.32,.27),a*a*2.);
 if(mode>=2.){sky=vec3(.002,.002,.009)+vec3(.035,.125,.35)*exp(-abs(h)*24.);land*=.42;}
 vec3 col=mix(land,sky,smoothstep(-.09,.025,h));if(mode>=2.)col+=vec3(.3,.59,.91)*exp(-abs(h+.02)*65.);
 gl_FragColor=vec4(col,1.);
 #include <colorspace_fragment>
 }`});
 const sky=mesh(scene,new T.SphereGeometry(310,32,20),skyMat),jet=group(air),steam=group(jet),flames=group(jet),clouds=group(air);
 // Delta planform, underwing intakes and paired afterburners.
 orb(jet,0,0,0,.77,.59,4.75,0x222c3a);orb(jet,0,.4,-1.43,.52,.54,1.29,0x172130);
 for(let k of [-1,1]){
  let wing=solid(jet,[[0,4.1],[k*(alt?4.9:3.65),alt?-.6:-2.27],[k*3.24,-3.34],[0,-2.81]],.16,0x1b2434);wing.rotation.x=-pi/2;
  orb(jet,k*.76,-.06,.79,.46,.425,2.87,0x222b38);let fin=solid(jet,[[0,0],[1.8,alt?2:1.05],[2.15,0]],.09,0x2b3543);fin.rotation.y=-pi/2;fin.rotation.z=.03;fin.position.set(k*1.17,.09,1.18);fin.rotateX(k*.31);
  ring(jet,k*.76,0,3.37,.36,.095,0x586071);orb(jet,k*.76,0,3.49,.31,.31,.21,hot);
  for(let j=0;j<3;j++)orb(flames,k*.76,0,4.08,.205+.1*j,.202+.1*j,1.22+.33*j,j?flat(0xff8965,.23):hot);
  let q=mesh(steam,new T.CylinderGeometry(.05,.83,170,9).rotateX(-pi/2),flat(0xf2f3ff,.54),k*.76,0,89);q.rotation.y=k*.022;
  for(let i=0;i<3;i++)line(jet,[[k*(.31+i*.09),.29,-3.4],[k*(1.7+i*.18),.21,-.12],[k*(2.86+i*.2),.18,2.49]],.013,0x495266);
 }
 const cloud=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshStandardMaterial({color:0xbdcedf,flatShading:true}),390);clouds.add(cloud);
 for(let i=0;i<390;i++){let j=Math.floor(i/5);dummy.position.set(rand(j)*150-75+rand(i+71)*6,-18+rand(j+47)*4+rand(i+17)*2,rand(j+37)*129-80+rand(i+284)*6);dummy.scale.set(2+rand(i)*4,1+rand(i+49)*2.5,2+rand(i+9)*4);dummy.updateMatrix();cloud.setMatrixAt(i,dummy.matrix)}
 const exhaust=group(air);for(let k of [-1,1])for(let i=0;i<5;i++){let m=i?flat(0xff7429,.13):hot;line(exhaust,[[k*.66,.32,-3.5],[k*1.41,.37,-.2],[k*3.04,.56,3.9]],.033+i*.073,m)}
 // Macro of recessed duct and leading-edge heat, distinct from dorsal view.
 orb(skin,1.95,-2.13,0,6.26,3.61,1.45,0x1a273b);orb(skin,-2.82,-1.12,.03,1.13,.91,.84,navy);
 box(skin,2.21,.48,1.16,2.57,.77,.21,0x090e16).rotation.z=-.094;orb(skin,1,.57,1.23,.4,.398,.152,0x01030b);
 const seams=group(skin);for(let pts of [[[-2.46,-.55,1.27],[-1.43,-.05,1.38],[-.45,.55,1.36]],[[.64,.8,1.38],[1.11,.98,1.41],[3.4,.76,1.35]]])for(let i=0;i<4;i++)line(seams,pts,.018+i*.044,i?flat(0xff6031,.13):hot);
 const instrument=group(dial);box(dial,0,0,-.54,7,5,.68,navy);ring(dial,0,0,0,2.96,.45,0x292830);
 const panel=flat(0x321619);box(instrument,0,0,0,3.36,2.8,.39,panel);
 for(let i=0;i<3;i++)line(instrument,[[0,1.25,.24],[1.19,1.25,.24],[1.48,.93,.24],[1.48,-.93,.24],[1.19,-1.25,.24],[-1.19,-1.25,.24],[-1.48,-.93,.24],[-1.48,.93,.24],[-1.19,1.25,.24],[0,1.25,.24]],.033+i*.052,i?orange:hot);
 for(let i=-1;i<=1;i++)for(let j=0;j<7;j++){if(j===(i===-1?1:5))continue;let x=i*.64+(j<3?0:j%2?-.193:.193),y=j<3?.4-j*.4:j<5?.2:-.2;box(instrument,x,y,.296,j<3?.43:.092,j<3?.092:.41,.09,hot)}
 const nozzle=group(burn,-1,0,0);nozzle.rotation.y=1.04;for(let i=0;i<7;i++)ring(nozzle,0,0,-.28*i,1.02+.047*i,.156,0x303644);for(let i=0;i<24;i++){let a=i*pi/12;box(nozzle,1.1*C(a),1.1*S(a),-.34,.15,.237,1.27,0x485064).rotation.z=a}
 for(let i=0;i<6;i++)orb(nozzle,0,0,2,.79+i*.121,.79+i*.121,2.6+i*.45,i?flat(0xffbc7e,.24):hot);
 const flare=mesh(scene,new T.PlaneGeometry(2,2),new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{power:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv-.5;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float power;void main(){float r=length(u*vec2(1.5,1.));gl_FragColor=vec4(1.,.86,.72,power*exp(-r*r*4.));}'}));flare.frustumCulled=false;flare.renderOrder=80;
 // Night valley. Its screen-space datum is also the physical CRT in shot 84.
 const dusk=new T.PlaneGeometry(2.36,1.328,1,2),colors=[];
 for(let c of [0x172d48,0x5b6869,0xde903c])for(let i=0;i<2;i++)colors.push(...new T.Color(c).toArray());dusk.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 const sunset=mesh(night,dusk,new T.MeshBasicMaterial({vertexColors:true}));box(night,0,0,-.038,3.42,2.1,.065,flat(0x040814));frame(night,2.39,1.35,.003,.014,0x25304d);
 const hills=group(night),spark=group(night),pearl=flat(0xffefcc);for(let j=0;j<2;j++){
  const ridge=[[-2,-.653],[2,-.653]];for(let i=100;i>=0;i--){let x=i*.04-2;ridge.push([x,-.32-.086*j+.044*C(6*x)+.02*rand(i+7*j)+.19*Math.max(0,x-.52)])}
  mesh(hills,new T.ShapeGeometry(path(ridge)),flat(j?0x03050a:0x0a101a),0,0,.003+j*.002);
 }
 orb(spark,0,0,0,.013,.005,.005,pearl);for(let j=1;j<5;j++)orb(spark,0,0,0,.019*j,.006*j,.003,flat(0xffbc88,.095));
 const streak=box(spark,1.1,0,0,2.2,.003,.002,flat(0xffc49e,.67)),mist=group(spark);for(let i=0;i<9;i++)line(mist,[[0,0,0],[-.09,.004*S(i),0],[-.17,.036*S(i*2),0],[-.29,.015*C(i),0],[-.86,0,0]],.002,flat(0xd9edff,.095));
 function batch(p){let bins=new Map();for(let o of p.children){if(!o.isMesh)continue;let k=o.material.uuid+o.geometry.uuid;if(!bins.has(k))bins.set(k,[]);bins.get(k).push(o)}for(let items of bins.values()){if(items.length<4)continue;let q=new T.InstancedMesh(items[0].geometry,items[0].material,items.length);items.forEach((m,i)=>{m.updateMatrix();q.setMatrixAt(i,m.matrix)});p.remove(...items);p.add(q)}}
 for(let p of [...sheets,film])batch(p);
 function update(t){
  let back=t>=4174&&t<4197||t>=4297&&t<4331,close=t>=4129&&t<4174;
  let set=t<4000?desk:t<4084||back?air:t<4129?skin:close?cockpit:t<4219||t>=4231&&t<4249?dial:t<4249||t>=4331&&t<4351?burn:night;
  for(let q of sets)q.visible=q===set;
  scene.background=new T.Color(set===desk?0xf7f6f1:0x030510);sky.visible=set===air||set===skin;
  light.intensity=set===desk?2.9:1.18;fill.intensity=set===desk?1.85:1.1;fire.intensity=0;flare.visible=false;
  let u=(a,b)=>ease(t,a,b),v=(a,b)=>lin(t,a,b);
  if(set===desk){
   let tilt=u(3818,3898),pull=u(3814,3847),travel=u(3903,3946),zoom=u(3949,3988),turn=u(3950,3985),x=1.27*u(3852,3887)+6*travel+.73*zoom;
   let dist=5.12+3.92*pull+2.98*tilt+11*travel-17.75*zoom,theta=(.36*pull+.39*tilt)*(1-turn);
   let z=2.05*zoom;view(x,-S(theta)*dist,z+C(theta)*dist,x,0,z,(.1*pull+.26*tilt)*(1-turn));
   letters.scale.z=.04+.96*u(3815,3906);registers.visible=t>=3834;registers.children.forEach((q,i)=>q.visible=i/4<1+16*(u(3841,3863)-u(3884,3905)+u(3912,3938)));
   shadows.forEach((q,i)=>{q.position.set(.184*i*pull,.019*i*pull,.012+i*.001);q.visible=t>3818});
   pages.visible=t>=3906;pages.position.x=8+4*(1-u(3906,3938));sheets.forEach((q,j)=>{let f=1-u(3908+5*j,3932+5*j);q.position.set((4-j)*-.31+5*f,.57*S(j*2)*(1-zoom),.14+.29*j+1.4*f);q.rotation.z=.055*(j-4)*(1-zoom)});
   film.visible=t>=3951;film.position.z=1.58+1.27*u(3952,3972);
   let burst=u(3835,3861)-u(3876,3908),spray=u(3906,3936)-u(3951,3967);dash.visible=burst+spray>.001;
   if(dash.visible){for(let i=0;i<dash.count;i++){let a=rand(i)*pi*2,r=1.61+((rand(i+70)+t*.009)%1)*8*burst;
    dummy.position.set(spray?1+rand(i)*15:r*C(a),spray?(rand(i+900)-.5)*8:r*S(a),.04+rand(i+39)*(spray?2.2:.48));dummy.rotation.set(0,0,spray?.09*S(i):a);dummy.scale.set((burst+spray)*(.05+.22*rand(i+5)),.023,.024);dummy.updateMatrix();dash.setMatrixAt(i,dummy.matrix)}dash.instanceMatrix.needsUpdate=true}
   cockpit.visible=t>=3960;cockpit.position.set(pages.position.x,0,film.position.z-.53);cockpit.scale.setScalar(1);if(t>=3960){fill.intensity=.63;light.intensity=.83}
  }
  if(close||cockpit.visible){
   if(close){cockpit.position.set(0,0,0);view(-.44,.38,3.95-.16*u(4129,4173),-.46,.38,.6);fire.position.set(.43,-.24,2.4);fire.intensity=3+.66*S(t*.24);light.intensity=.68}
   arch.visible=!close;head.rotation.set(close?.13*u(4135,4156):-.16*u(3966,3998),.39+.22*u(3977,3998)+.079*S(t*.13),.036*S(t*.086));mouth.scale.y=.88+.46*S(.42*t);eyes.forEach(o=>o.scale.y=.044*(1-.94*Math.exp(-((t-4150)**2)/12)));
  }
  if(sky.visible){skyMat.uniforms.clock.value=(t-4000)*.035;skyMat.uniforms.mode.value=t<4039?0:t<4084?1:2}
  if(set===air){
   jet.position.set(0,0,0);jet.rotation.set(0,0,0);steam.visible=flames.visible=clouds.visible=!back;exhaust.visible=back;clouds.position.z=(t-4000)*.35;
   if(t<4039){let f=v(4000,4038),d=29+69*f;view(0,14+f*4,d,0,0,0);jet.position.set(2+19*u(4000,4027),3+12*f,0);jet.rotation.set(.21,-.23,-.15+.14*f)}
   else if(t<4084){let f=v(4039,4083);view(0,118,.05);jet.rotation.y=-1.19;jet.position.set(12+61*f,0,-3-19*f);clouds.position.z=1.2*f}
   else{let second=t>=4297;view(0,.99,5.9-(second?.34:.2)*S(t*.12),0,second?-.03:.77,-6);exhaust.position.y=second?.25:0;exhaust.scale.x=second?1.23:1;fire.position.set(0,1.89,2.1);fire.intensity=second?3.2:1.3}
  }
  if(set===skin){let f=u(4084,4128);view(.13*f,0,6.58-.18*f,0,.25,0);seams.visible=t>=4095;seams.children.forEach((o,i)=>o.geometry.setDrawRange(0,Math.floor(o.geometry.index.count*u(4094+i,4118+i)/3)*3));fire.position.set(.23,-.28,2.33);fire.intensity=f*4.3}
  if(set===dial||set===burn){let second=t>4296,f=second?v(4331,4350):v(4197,4248);view(.05*S(t*.42),.024*S(t*.71),set===dial?6.1-1.1*f:6.7-1.41*f);panel.color.set(0x36171a).lerp(new T.Color(0xffebc8),Math.min(1,f*1.5));flare.visible=true;flare.material.uniforms.power.value=(set===dial?.21:.68)+f*.89+.05*S(t*.69);fire.position.set(.5,.2,2);fire.intensity=6+f*12}
  if(set===night){let last=t>=4351,f=last?v(4351,4394):v(4249,4296),retreat=u(4384,4404);view(0,0,2.09+.45*retreat,0,0,0,.06*retreat);sunset.material.color.set(last?0xffffff:0x91b0da);hills.position.x=last?0:-.31+.6*f;
   spark.position.set(last?-.456+.047*f:.204-1.16*(1-(1-f)**1.65),last?.366-.023*f:.224-.046*f,.012);spark.rotation.z=last?-.402:.06*f;mist.visible=last;streak.visible=!last;
  }
  sky.position.copy(cam.position);cam.updateMatrixWorld();
 }
 return {scene,cam,update};
}
