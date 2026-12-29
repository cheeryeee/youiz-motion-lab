import * as T from 'three';
export const pi=Math.PI,V=(...a)=>new T.Vector3(...a),m=(x,y,u)=>x+(y-x)*u,R=(a,b,t)=>{const u=Math.max(0,Math.min(1,(t-a)/(b-a)));return u*u*(3-2*u)},sin=Math.sin,cos=Math.cos;
export function rail(t,keys){let i=0;while(i<keys.length-2&&t>keys[i+1][0])i++;const a=keys[i],b=keys[i+1],u=R(a[0],b[0],t);return a.slice(1).map((x,k)=>m(x,b[k+1],u))}
export function point(cam,x,y,z,tx,ty,tz,roll=0){cam.position.set(x,y,z);cam.up.set(0,1,0);cam.lookAt(tx,ty,tz);cam.rotateZ(roll)}
export function kit(){const cache=new Map(),cube=new T.BoxGeometry(),sphere=new T.SphereGeometry(1,20,14);
function put(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>put(p,new T.Group(),...a),flat=c=>new T.MeshBasicMaterial({color:c});
function shape(p,g,c,...a){if(!c?.isMaterial&&!cache.has(c))cache.set(c,new T.MeshStandardMaterial({color:c,roughness:.68}));const o=put(p,new T.Mesh(g,c?.isMaterial?c:cache.get(c)),...a);return o}
function box(p,c,x,y,z,w,h,d){const o=shape(p,cube,c,x,y,z);o.scale.set(w,h,d);return o}
function ball(p,c,x,y,z,w,h=w,d=w){const o=shape(p,sphere,c,x,y,z);o.scale.set(w,h,d);return o}
function rod(p,c,a,b,r){const u=V(...a),v=V(...b),o=shape(p,new T.CylinderGeometry(r,r,1,10),c);o.scale.y=u.distanceTo(v);o.position.lerpVectors(u,v,.5);o.quaternion.setFromUnitVectors(V(0,1,0),v.sub(u).normalize());return o}
function wire(p,c,pts,r=.015){return shape(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>V(...a))),20,r,6,false),c)}
function hoop(p,c,x,y,z,r,d=.02){return shape(p,new T.TorusGeometry(r,d,8,48),c,x,y,z)}
function actor(p,alt=false){let hair=alt?0x992e24:0x271724,skin=alt?0xae6041:0xf5ba88,ink=0x221620,coat=alt?0x0a7982:0x9e2036;const root=group(p),head=group(root),bang=group(head),brows=[],eyes=[],pupils=[],silver=group(head),mech=group(root);
ball(root,coat,0,-1.51,0,1.19,.61,.52);ball(root,skin,0,-.84,0,.25,.6,.26);for(let s of [-1,1]){box(root,0xffdfbf,s*.46,-1.25,.404,.146,.67,.092).rotation.z=s*-.53;ball(head,skin,s*.672,-.045,0,.145,.21,.1);for(let j=0;j<5;j++)ball(head,0xffd787,s*.735+.051*sin(j*1.257),-.226+.05*cos(j*1.257),.122,.035);ball(head,0xfef1b8,.732*s,-.344,.122,.037,.073,.035)}
ball(head,skin,0,0,0,.717,.912,.667);ball(head,hair,0,.144,-.207,.822,.966,.697);ball(head,hair,0,.59,-.012,.791,.53,.605);ball(head,skin,0,-.081,.642,.068,.1,.098);const mouth=ball(head,0x721f31,0,-.341,.613,.133,.035,.026);
for(let s of [-1,1]){const eye=group(head,.286*s,.086,.611);eye.rotation.y=s*.36;eyes.push(eye);ball(eye,0xffeee0,0,0,0,.164,.081,.045);const pupil=group(eye);pupils.push(pupil);ball(pupil,alt?0x266b74:0x61351e,0,0,.039,.073,.077,.017);ball(pupil,ink,0,-.004,.051,.046,.056,.014);ball(pupil,flat(0xfffbdf),-.022,.032,.066,.016);wire(eye,ink,[[-.169,-.01,.005],[-.095,.062,.039],[.051,.077,.049],[.17,.008,0]],.013);const brow=group(head,.289*s,.257,.594);brow.rotation.y=s*.36;wire(brow,hair,[[-.145,0,0],[0,.04,.013],[.16,0,0]],.023);brows.push(brow);
 for(let j=0;j<8;j++){const f=j/8;const pts=[[s*(.06+f*.25),1.01-f*.12,.197],[s*(.472+f*.146),.694,.487-f*.185],[s*(.69+f*.06),.191,.331-f*.47],[s*(.664+f*.134),-.28,.206-f*.59],[s*(.753+f*.1),-.89-f*.31,.191-f*.55]];wire(bang,j===2?0x8b4830:hair,pts,j<2?.019:.047);wire(silver,j%2?0xe7e4ff:0x9b9cb9,pts.map(([x,y,z])=>[x*.93,y,z+.035]),.065)}
 ball(mech,0x363055,s*.79,.09,-.035,.207,.382,.337);hoop(mech,0x9f75ff,s*.83,.09,.19,.186,.037);box(mech,0x756899,s*.68,-1.02,.12,.78,.29,.7).rotation.z=-s*.43}
ball(silver,0xb2b4d2,0,.68,.204,.76,.46,.526);for(let j=0;j<19;j++){const x=(j-9)*.067;wire(silver,j%3?0xdfdcff:0xaaaac9,[[x*.64,.96,.432],[x,.66,.69-x*x*.5],[x+.08,.36+.09*cos(j*2),.689-x*x*.66]],.044)}
if(alt){ball(head,hair,0,1.11,-.17,.43,.37,.39);for(let s of [-1,1])hoop(head,0x53291b,s*.292,.087,.705,.223,.018);box(head,ink,0,.116,.71,.156,.025,.02)}
function pose(t,angle,voice,robot=false){head.rotation.set(.031*sin(t*.071),angle,.049*sin(t*.045));mouth.scale.y=.018+voice*(.075+.057*sin(t*.67));mouth.scale.x=.129+.023*cos(t*.63);bang.visible=!robot;silver.visible=mech.visible=robot;mech.rotation.copy(head.rotation);const blink=1-.956*Math.pow(Math.max(0,cos((t-1802)*.094)),45);for(let i=0;i<2;i++){eyes[i].scale.y=blink;pupils[i].position.x=.042*sin(.038*t);brows[i].rotation.z=(i?1:-1)*(.08+.21*voice*sin(.14*t));brows[i].position.y=.244+.061*voice*cos(t*.181)}bang.rotation.z=sin(.09*t)*.034;silver.rotation.z=sin(.136*t)*.041}
return {root,head,pose,pupils}}
return {put,group,flat,shape,box,ball,rod,wire,hoop,actor}}
