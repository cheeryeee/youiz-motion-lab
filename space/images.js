// Still-image assets stay local; only decoded pixels enter the compositor.
(function(G){'use strict';
const limit=16*1024*1024, types=['image/png','image/jpeg','image/webp','image/svg+xml'];
let bank=new Map(), serial=0;
const validId=id=>typeof id==='string'&&/^[a-z0-9_-]{1,64}$/i.test(id);
function validate(layer,raw){
 if(!validId(raw.image)||layer.kind==='pin')throw Error('图片图层引用无效');
 layer.image=raw.image;
 for(const [k,fallback,min,max] of [['opacity',100,0,100],['angle',0,-180,180],['radius',0,0,200],['border',0,0,60]]){
  let v=raw[k]??fallback;if(!Number.isFinite(v)||v<min||v>max)throw Error('图片参数超出范围：'+k);layer[k]=v;
 }
}
function svgSource(text){
 if(/<!DOCTYPE|<!ENTITY/i.test(text))throw Error('请使用不带外部声明的静态 SVG');
 let xml=new DOMParser().parseFromString(text,'image/svg+xml'),root=xml.documentElement;
 if(root.localName!=='svg'||xml.querySelector('parsererror,script,foreignObject,iframe,animate,animateTransform,animateMotion,set,video,audio'))throw Error('仅支持有效的静态 SVG');
 for(let node of xml.querySelectorAll('*')){
  for(let a of node.attributes){if(/^on/i.test(a.name)||a.localName==='base'||(a.localName==='href'&&!a.value.trim().startsWith('#')))throw Error('SVG 请移除脚本与外链，或转成 PNG')}
 }
 if(/@import|url\(\s*['"]?(?![\s'"#])/i.test(text))throw Error('SVG 不支持外部素材');
 const vb=(root.getAttribute('viewBox')||'').trim().split(/[ ,]+/).map(Number);
 let w=parseFloat(root.getAttribute('width')),h=parseFloat(root.getAttribute('height'));
 if(vb.length===4&&vb[2]>0&&vb[3]>0){w=vb[2];h=vb[3]}
 if(!(w>0&&h>0))throw Error('请为 SVG 指定宽高或 viewBox');
 if(!root.hasAttribute('viewBox'))root.setAttribute('viewBox','0 0 '+w+' '+h);
 let scale=2048/Math.max(w,h);root.setAttribute('width',Math.max(1,Math.round(w*scale)));root.setAttribute('height',Math.max(1,Math.round(h*scale)));
 return new Blob([new XMLSerializer().serializeToString(root)],{type:'image/svg+xml'});
}
async function decode(blob){
 if(!blob.size||blob.size>limit||!types.includes(blob.type))throw Error('请选不超过 16 MB 的 PNG、静态 SVG、JPEG 或 WebP');
 if(blob.type==='image/svg+xml')blob=svgSource(await blob.text());
 let url=URL.createObjectURL(blob),img=new Image();
 try{img.src=url;await img.decode();if(!img.naturalWidth||img.naturalWidth*img.naturalHeight>24000000)throw Error('图片超过 2400 万像素');return img}
 catch(e){throw Error(e.name==='EncodingError'?'图片无法解码，请检查文件格式':e.message)}finally{URL.revokeObjectURL(url)}
}
const encode=f=>new Promise((resolve,reject)=>{let r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('图片读取失败'));r.readAsDataURL(f)});
async function add(file,screen=false){
 let type=types.includes(file.type)?file.type:({png:types[0],jpg:types[1],jpeg:types[1],webp:types[2],svg:types[3]})[(file.name||'').split('.').pop().toLowerCase()];
 if(!type)throw Error('不支持该图片类型');let f=file.slice(0,file.size,type),img=await decode(f),data=await encode(f);
 let id;do{id='img'+(++serial)}while(bank.has(id));let item={id,data,screen};bank.set(id,{item,img});return id;
}
function ids(shots){return new Set(shots.flatMap(s=>(s.layers||[]).map(l=>l.image).filter(Boolean)))}
function snapshot(shots){let used=ids(shots);for(let key of bank.keys())if(!used.has(key))bank.delete(key);return [...used].map(id=>bank.get(id).item)}
async function prepare(project){
 const next=new Map(),assets=project.images??[],needed=ids(project.shots);if(!Array.isArray(assets)||assets.length>2400)throw Error('图片资源格式错误');
 for(let a of assets){if(!a||!validId(a.id)||next.has(a.id)||typeof a.data!=='string'||a.data.length>limit*1.34)throw Error('图片数据无效');if(!needed.has(a.id))continue;
  let header=/^data:(image\/(?:png|jpeg|webp|svg\+xml));base64,/.exec(a.data);if(!header)throw Error('项目只接受内嵌图片');
  let raw=atob(a.data.slice(header[0].length)),bytes=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
  let img=await decode(new Blob([bytes],{type:header[1]}));next.set(a.id,{item:{id:a.id,data:a.data,screen:!!a.screen},img});
 }
 for(let id of needed)if(!next.has(id))throw Error('项目缺少图片：'+id);return ()=>{bank=next};
}
function draw(g,l){let entry=bank.get(l.image);if(!entry)throw Error('未加载图片：'+l.image);let im=entry.img,w=l.size,h=w*im.naturalHeight/im.naturalWidth;
 g.rotate(l.angle*Math.PI/180);g.globalAlpha*=l.opacity/100;g.imageSmoothingQuality='high';
 if(l.border){let b=l.border;g.fillStyle='white';g.beginPath();g.roundRect(-w/2-b,-h/2-b,w+2*b,h+2*b,l.radius+b);g.fill()}
 if(l.radius){g.beginPath();g.roundRect(-w/2,-h/2,w,h,l.radius);g.clip()}
 g.drawImage(im,-w/2,-h/2,w,h);
}
function label(id){let item=bank.get(id)?.item;return !item?'图片':item.screen?'截图':item.data.startsWith('data:image/svg')?'SVG':item.data.slice(11,24).split(';')[0].toUpperCase()}
G.MGImages={source:id=>bank.get(id)?.img,validate,add,prepare,snapshot,draw,label};
})(globalThis);
