// Canvas 2D • 1280×720 • local milliseconds, deterministic scrubbing
function vibeScene(g,id,t,text,accent){
 const ramp=(a,b)=>{const x=Math.max(0,Math.min(1,(t-a)/(b-a)));return x*x*(3-2*x)};
 const ink='#101728',paper='#f6f4eb',mint='#bafa5b';
 function slab(x,y,w,h,r,c){g.fillStyle=c;g.beginPath();g.roundRect(x-w/2,y-h/2,w,h,r);g.fill()}
 function type(x,y,z,s,c){g.fillStyle=c;g.font='900 '+z+'px system-ui';g.fillText(s,x,y,Math.min(900,z*7))}
 function view(){slab(0,0,1280,720,0,accent);for(let j=1;j<=6;j++){g.beginPath();g.arc(0,0,108*j+t/12%108,0,Math.PI*2);g.strokeStyle='#ffffff4a';g.lineWidth=2;g.stroke()}slab(0,0,980,180,12,ink);type(0,0,114,text,paper)}
 g.save();g.textAlign='center';g.textBaseline='middle';g.translate(640,360);slab(0,0,1280,720,0,ink);
 if(id===0){
  const insert=ramp(150,900),z=1+2.2*ramp(1150,2230);g.scale(z,z);g.translate(0,-56+56*ramp(1150,2230));
  slab(0,311-194*insert,292,104,12,'#424d63');slab(0,312-194*insert,190,54,4,mint);type(0,312-194*insert,28,'INPUT   01',ink);
  slab(0,18,810,422,42,'#364156');slab(0,0,810,390,42,paper);slab(0,0,488,278,15,ink);
  for(let i=0;i<3;i++)slab(315,72-i*72,49,49,25,i===0&&t>=900?accent:ink);
  g.scale(.35,.35);g.globalAlpha=ramp(900,1100);view();
 }else if(id===1){
  const u=ramp(270,1910);for(let i=-3;i<=3;i++){const x=i*230*(1+u);slab(x,0,208,330,9,'#354158');slab(x,-16,180,208,3,'#738598')}
  g.translate(320*(1-u),-118*(1-u));g.rotate(.29*(1-u));const z=.16+.85*u;g.scale(z,z);slab(0,34,1370,876,8,paper);view();
 }else{
  const open=ramp(110,870),spread=ramp(940,2050);g.translate(0,-388*(1-open));slab(0,0,890,504,38,'#253248');
  for(let j=0;j<8;j++){let a=j*Math.PI/4,r=146+spread*(470+j*12);g.save();g.translate(r*Math.cos(a),r*.78*Math.sin(a));g.rotate(a*.1+spread*(j%2?1:-1));slab(0,8,101,101,18,'#05091a');slab(0,0,100,100,18,[mint,paper,accent,'#92cbff'][j%4]);type(0,0,42,String.fromCharCode(65+j),ink);g.restore()}
  slab(0,0,136,94,24,paper);type(0,0,17,Array.from(text).slice(0,6).join(''),ink);slab(0,277,890,70,10,'#465975');slab(0,277,224,12,6,mint);
 }
 g.restore();
}
