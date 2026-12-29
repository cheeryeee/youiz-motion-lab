import assert from 'node:assert/strict';
import {create,V} from './rig';
import {compass} from './compass';
for(const artwork of [undefined,compass]){
 const {scene,cam,card,board,pages,update}=create({artwork});
 const rows=[];let minMargin=Infinity;
 function sample(f){
  update(f);assert.equal(card.parent,board.parent);assert.equal(pages.children.length,66);
  assert(card.scale.distanceTo(V(1,1,1))<1e-8);
  const uv=card.position.clone().project(cam);
  const needle=card.getObjectByName('Needle');assert.equal(!!needle,!!artwork);
  if(f===477)assert.equal(new Set(pages.children.map(o=>o.getWorldPosition(V()).toArray().join(','))).size,66);
  if(f>=560&&f<=572){
   const corners=[[-2,-1.125],[2,-1.125],[2,1.125],[-2,1.125]];
   for(const [x,y] of corners){const p=card.localToWorld(V(x,y,0)).project(cam);
    assert(p.z>-1&&p.z<1);minMargin=Math.min(minMargin,(p.x*Math.sign(x)-1)*160,(p.y*Math.sign(y)-1)*90)}
  }
  if(!artwork&&f>=688&&f<=690){const veil=scene.getObjectByName('Exposure pulse');assert(veil.children[0].material.transparent&&veil.children[0].material.opacity<.8)}
  return [uv.x,uv.y,cam.position.z,card.position.z,board.position.y,needle?.rotation.z||0,...cam.quaternion.toArray(),...card.quaternion.toArray()];
 }
 for(let f=377;f<=780;f++){rows[f]=sample(f);assert(rows[f].every(Number.isFinite))}
 for(let f=780;f>=377;f--)assert.deepEqual(sample(f),rows[f]);
 assert(minMargin>0);assert(rows[527][0]>.25&&rows[535][0]<-.25&&rows[545][0]>.07);
 assert(rows[558][2]>rows[522][2]&&rows[558][3]-rows[522][3]>rows[558][2]-rows[522][2]);
 if(artwork)assert.notEqual(rows[560][5],rows[650][5]);
 console.log(artwork?'compass':'portrait','404 frames x forward/reverse, min surface margin:',minMargin);
}
