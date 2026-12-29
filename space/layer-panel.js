function LayerPanel({$,el,cur,engine,paint,setPlay,persist,say,lock}){
 let selected=0,owner,mode='';const kinds={solid:'3D 实体字',plane:'2.5D 空间层',back:'后景',front:'前景',pin:'标注'},fields={lText:'text',lColor:'color',lKind:'kind',lX:'x',lY:'y',lSize:'size',lDepth:'depth',lDelay:'delay',lAngle:'angle',lOpacity:'opacity',lRadius:'radius',lBorder:'border',lZ:'z',lRx:'rx',lRy:'ry',lRz:'rz',lThick:'thick',lBevel:'bevel',lSpacing:'spacing',lFont:'font',lFinish:'finish',lSide:'side',lMotion:'motion'};
 const list=()=>cur().layers,active=()=>list()[selected];
 function arm(v){mode=v;$('view').classList.toggle('picking',!!v);$('addPin').textContent=v?'取消选点':'＋指示线';$('layerHint').textContent=v?'请点击画面中的模型表面，按 Esc 取消。':'坐标基于 1280 × 720 · 入场 0 表示始终显示'}
 function sync(keepOptions=false){arm('');if(owner!==cur()){owner=cur();selected=0}selected=Math.max(0,Math.min(list().length-1,selected));let l=active();$('layerCount').textContent=list().length+' 层';if(!keepOptions){$('layerList').replaceChildren();list().forEach((v,i)=>$('layerList').add(new Option((v.visible?'':'隐藏 · ')+kinds[v.kind]+(v.image?' · '+MGImages.label(v.image):'')+' / '+v.text,i)))}$('layerList').value=selected;$('layerEdit').hidden=!l;$('toggleLayer').disabled=$('delLayer').disabled=!l;$('pickPin').hidden=l?.kind!=='pin';$('toggleLayer').textContent=l&&!l.visible?'显示':'隐藏';$('imageTools').hidden=!l?.image;$('raiseLayer').disabled=!l||selected===list().length-1;$('lowerLayer').disabled=!l||selected===0;let spatial=l?.kind==='solid'||l?.kind==='plane';$('solidTools').hidden=l?.kind!=='solid';$('spaceTools').hidden=!spatial;if(!l)return;$('lKind').querySelector('[value=solid]').disabled=!!l.image;$('fontBox').hidden=!!l.image;$('lDepth').parentElement.hidden=spatial;$('lMotion').querySelector('[value=flip]').disabled=l.kind!=='solid';if(spatial)$('layerHint').textContent='X / Y：画面坐标，100 px = 1 空间单位。Z 越大越靠近正面机位。';$('textLabel').textContent=l.image?'素材名':'文字';$('sizeLabel').textContent=l.image?'宽度 / px':'字号';$('lColor').parentElement.hidden=!!l.image;$('lSize').max=l.image?2600:520;for(let [id,k] of Object.entries(fields))$(id).value=l[k]??'';$('lKind').disabled=$('lDepth').disabled=l.kind==='pin'}
 function update(){persist();sync()}
 function add(l){if(list().length>=24){say('每镜最多 24 个平面图层');return}list().push(MGLayers.parse([l])[0]);selected=list().length-1;update()}
 $('mix').onfocusin=()=>setPlay(false);$('layerList').onchange=e=>{selected=+e.target.value;sync(true)};
 $('solidText').onclick=()=>add({kind:'solid',text:'人工智能',size:174,y:360,z:2.6,color:'#3253fc',ry:-16});$('planeText').onclick=()=>add({kind:'plane',text:'空间文字',size:148,y:360,z:2.5,ry:25});
 $('addText').onclick=()=>add({kind:'back',text:'YOUIZ',size:260,y:165});
 $('toggleLayer').onclick=()=>{active().visible=!active().visible;update()};$('delLayer').onclick=()=>{list().splice(selected,1);update()};
 $('addPin').onclick=()=>{setPlay(false);arm(mode?'':'add')};$('pickPin').onclick=()=>{setPlay(false);arm('move')};document.addEventListener('keydown',e=>{if(e.key==='Escape')arm('')});
 for(let [id,k] of Object.entries(fields))$(id).onchange=e=>{let value=e.target.value;try{let fallback=k==='kind'&&value==='plane'&&active().motion==='flip'?{motion:'still'}:{};list()[selected]=MGLayers.parse([{...active(),...fallback,[k]:['kind','color','text','font','side','finish','motion'].includes(k)?value:Number(value)}])[0];update()}catch(err){say(err.message);sync()}};
 function pick(e){if(!mode)return false;let r=$('view').getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;paint();let hit=engine.pick(x,y);if(!hit){$('layerHint').textContent='这里没有模型，请点击实体部分。';return true}if(mode==='move'){Object.assign(active(),hit);update()}else add({kind:'pin',text:'部件名称',x:x<.5?146:1134,y:Math.round(y*720),...hit});return true}
 async function importImage(file,screen=false){
  if(!file||document.querySelector('main').inert)return;
  if(list().length>=24)return say('每镜最多 24 层');
  lock(true);try{let image=await MGImages.add(file,screen);add({kind:'plane',z:2.8,ry:12,image,text:(screen?'截图':file.name||'图片').slice(0,60),size:screen?520:360,x:640,y:360});say('已加入'+MGImages.label(image)+' · 可切换前后景、调宽度和视差。')}catch(e){say(e.message)}finally{lock(false)}
 }
 for(let id of ['picture','screenFile'])$(id).onchange=async e=>{let f=e.target.files[0];await importImage(f,id==='screenFile');e.target.value=''};
 document.addEventListener('paste',e=>{let f=Array.from(e.clipboardData?.files||[]).find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();$('mix').open=true;importImage(f,true)}});
 $('captureLayer').onclick=()=>{setPlay(false);paint();$('view').toBlob(b=>{if(b)importImage(b,true)})};
 for(let [id,d] of [['raiseLayer',1],['lowerLayer',-1]])$(id).onclick=()=>{let j=selected+d;if(!list()[j])return;[list()[j],list()[selected]]=[active(),list()[j]];selected=j;update()};
 return {sync,pick};
}
