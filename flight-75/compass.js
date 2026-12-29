// A second all-geometry subject: no photography, fonts or network assets.
export function compass(card,T){
 const art=new T.Group();art.name='Compass';card.add(art);
 function draw(g,color,z){const m=new T.Mesh(g,new T.MeshBasicMaterial({color}));m.position.z=z;art.add(m);return m}
 draw(new T.PlaneGeometry(4,2.25),0x12423f,.01);
 draw(new T.RingGeometry(.76,.79,72),0xf5ede1,.024);
 for(let i=0;i<24;i++){
  const a=i*Math.PI/12,m=draw(new T.PlaneGeometry(.024,i%3?.07:.18),0x93c8b2,.026);
  m.rotation.z=a;m.position.set(-.64*Math.sin(a),.64*Math.cos(a),.026);
 }
 const arrow=new T.Shape();arrow.moveTo(0,.56);arrow.lineTo(-.14,-.31);arrow.lineTo(0,-.23);arrow.lineTo(.14,-.31);arrow.closePath();
 const needle=draw(new T.ShapeGeometry(arrow),0xf3aa4d,.05);needle.name='Needle';
 draw(new T.CircleGeometry(.053,32),0xfff7d6,.06);
 return t=>{needle.rotation.z=-.4+.8*Math.sin((t-558)/22)};
}
