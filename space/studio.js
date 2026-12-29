'use strict';const $=id=>document.getElementById(id),M=YouizMG,engine=M.create($('view')),names=M.models,el=(t,txt='')=>{let o=document.createElement(t);o.textContent=txt;return o},fmt=n=>String(n).padStart(2,'0'),say=s=>$('msg').textContent=s;
const demo=()=>[{id:30,camera:4,light:1,transition:1},{id:15,light:3,camera:2,transition:3,color:'#ff7036'},{id:44,background:'#dedee1',camera:4,light:4,transition:4},{id:36,light:0,camera:0,transition:1}].map(M.shot);
let shots=demo(),index=0,local=0,playing=true,loop=false,wire=false,busy=false,prev=performance.now(),style,refURL,video,report=[],dirty=true;const cur=()=>shots[index],total=()=>shots.reduce((a,b)=>a+b.duration,0),start=i=>shots.slice(0,i).reduce((a,b)=>a+b.duration,0),sec=n=>(n/1000).toFixed(2)+'s';
try{let a=localStorage.getItem('youiz.space.21');if(a&&a!=='db')shots=M.parse(JSON.parse(a));style=JSON.parse(localStorage.getItem('youiz.style.21'))}catch{}
const state=()=>({version:M.version,shots,images:MGImages.snapshot(shots),models:M.assets().map(a=>a.asset)}),project=()=>JSON.stringify(state());function persist(){cacheProject();report=[];$('report').replaceChildren();$('summary').textContent='项目已修改，请重新生成分镜表。';dirty=true}
function save(blob,name){let a=el('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000)}
const fields={text:'标签文字',color:'强调色',background:'背景色',material:'材质',light:'灯光',action:'附加动作',camera:'运镜',transition:'出镜转场',duration:'时长 / 毫秒',zoom:'大小倍率',yaw:'水平角度',pitch:'俯仰角度'};for(let [k,title] of Object.entries(fields)){let l=el('label',title),o=el(M.slots[k]?'select':'input');o.id=k;if(M.slots[k])M.slots[k].forEach((s,i)=>o.add(new Option(s,i)));else if(k==='text')o.maxLength=60;else if(['background','color'].includes(k))o.type='color';else{o.type='number';o.step=k==='zoom'?.05:k==='duration'?100:1;[o.min,o.max]=({duration:[500,30000],yaw:[-180,180],pitch:[-80,80],zoom:[.5,2]})[k]}
o.onchange=()=>{try{shots[index]=M.shot({...cur(),[k]:['text','background','color'].includes(k)?o.value:Number(o.value)});local=Math.min(local,cur().duration-1);persist();sync()}catch(e){say(e.message);o.value=cur()[k]}};l.append(o);$('form').append(l)}
function setPlay(b){playing=b;prev=performance.now();$('play').textContent=b?'暂停':'播放'}function sync(){$('alpha').checked=cur().transparent;$('view').classList.toggle('alpha',cur().transparent);panel.sync();let selected=M.assets()[cur().id-M.builtin-1];$('modelStatus').textContent=selected?details(selected):'GLB 直接选；glTF 请同时选中 .bin 和全部贴图。自动添加为新镜头，保留原镜头。';$('dropAsset').disabled=cur().id<=M.builtin;for(let k of Object.keys(fields))$(k).value=cur()[k];$('library').href=cur().id<=M.builtin?'../#preset='+cur().id:'../';$('heading').textContent=fmt(index+1)+' / '+names[cur().id-1].name;$('scrub').max=total()-1;$('timeline').replaceChildren();shots.forEach((s,i)=>{let b=el('button',fmt(i+1)+' '+names[s.id-1].name);b.append(el('span',sec(s.duration)+' · '+M.slots.camera[s.camera]));b.classList.toggle('on',i===index);b.onclick=()=>{setPlay(false);jump(i,s.duration*.5)};$('timeline').append(b)});$('timeline').scrollLeft=Math.max(0,$('timeline').children[index].offsetLeft-$('timeline').offsetLeft-120);for(let o of $('models').children)o.classList.toggle('on',+o.dataset.id===cur().id);dirty=true}
function jump(i,t=0){index=i;local=t;sync()}function seek(t){t=Math.max(0,Math.min(total()-1,t));let i=0;while(i<shots.length-1&&t>=shots[i].duration)t-=shots[i++].duration;if(i!==index)jump(i,t);else local=t;dirty=true}
function paint(){let n=engine.render(cur(),local);$('tri').textContent=n.toLocaleString()+' TRI';$('scrub').value=start(index)+local;$('clock').textContent=sec(start(index)+local)+' / '+sec(total());dirty=false}
function tick(t){if(!busy){if(playing){let d=Math.max(0,t-prev);if(loop)local=(local+d)%cur().duration;else seek((start(index)+local+d)%total());dirty=true}if(dirty)paint()}prev=t;requestAnimationFrame(tick)}
function list(){let q=$('search').value.trim().toLowerCase();$('models').replaceChildren();for(let m of [...names.slice(M.builtin).reverse(),...names.slice(0,M.builtin)]){if(!(fmt(m.id)+m.name).toLowerCase().includes(q))continue;let b=el('button');b.append(el('span',fmt(m.id)),m.name);b.dataset.id=m.id;b.classList.toggle('on',m.id===cur().id);b.onclick=()=>{changeModel(m.id);persist();jump(index,playing?0:cur().duration*.5);say('已替换当前镜头。点击＋复制可追加下一镜。')};$('models').append(b)}$('count').textContent=q?$('models').childElementCount+' / '+names.length:M.builtin+' 内置'+(names.length>M.builtin?' + '+(names.length-M.builtin)+' 导入':'')}$('search').oninput=list;
$('alpha').onchange=e=>{setPlay(false);cur().transparent=e.target.checked;$('view').classList.toggle('alpha',cur().transparent);persist();say(cur().transparent?'棋盘格代表透明区域，保存画面为透明 PNG。':'已使用镜头背景色。')};$('play').onclick=()=>setPlay(!playing);$('loop').onclick=()=>$('loop').classList.toggle('on',loop=!loop);$('wire').onclick=()=>{engine.setWire(wire=!wire);$('wire').classList.toggle('on',wire);dirty=true};$('scrub').oninput=e=>{setPlay(false);seek(+e.target.value)};document.onkeydown=e=>{if(busy||/INPUT|SELECT|BUTTON/.test(e.target.tagName))return;if(e.code==='Space'){e.preventDefault();setPlay(!playing)}if(e.key.startsWith('Arrow')){e.preventDefault();setPlay(false);seek(start(index)+local+(e.key==='ArrowRight'?1:-1)*1000/30)}};
let drag;$('view').onpointerdown=e=>{setPlay(false);if(panel.pick(e))return;drag=[e.clientX,e.clientY,cur().yaw,cur().pitch];$('view').setPointerCapture(e.pointerId)};$('view').onpointermove=e=>{if(!drag)return;cur().yaw=Math.max(-180,Math.min(180,Math.round(drag[2]-(e.clientX-drag[0])*.4)));cur().pitch=Math.max(-80,Math.min(80,Math.round(drag[3]+(e.clientY-drag[1])*.4)));$('yaw').value=cur().yaw;$('pitch').value=cur().pitch;dirty=true};$('view').onlostpointercapture=()=>{drag=null;persist()};$('view').onwheel=e=>{e.preventDefault();cur().zoom=+Math.min(2,Math.max(.5,cur().zoom-.05*Math.sign(e.deltaY))).toFixed(2);$('zoom').value=cur().zoom;persist()};$('reset').onclick=()=>{Object.assign(cur(),{zoom:1,yaw:0,pitch:0});persist();sync()};
for(let k of ['left','right','add','remove'])$(k).onclick=()=>{setPlay(false);let i=index;if(k==='add'){if(shots.length===100)return say('最多 100 镜');shots.splice(i+1,0,M.shot(cur()));i++}else if(k==='remove'){if(shots.length===1)return say('至少保留一镜');shots.splice(i,1);i=Math.min(i,shots.length-1)}else{let j=i+(k==='left'?-1:1);if(!shots[j])return;[shots[i],shots[j]]=[shots[j],shots[i]];i=j}persist();jump(i,shots[i].duration/2)};
$('remember').onclick=()=>{style=Object.fromEntries([...Object.keys(M.slots),'color','background'].map(k=>[k,cur()[k]]));try{localStorage.setItem('youiz.style.21',JSON.stringify(style))}catch{}say('已保存这一套搭配，可切换镜头后套用。')};$('apply').onclick=()=>{if(!style)return say('请先保存搭配');shots[index]=M.shot({...cur(),...style});persist();sync();say('搭配已应用，保留模型与文字。')};$('save').onclick=()=>save(new Blob([project()],{type:'application/json'}),'Youiz-2.1.json');$('png').onclick=()=>{setPlay(false);paint();$('view').toBlob(b=>save(b,'Youiz-'+fmt(index+1)+'-'+Math.round(local)+'.png'))};$('load').onchange=async e=>{try{let f=e.target.files[0];if(!f)return;await restoreProject(JSON.parse(await f.text()));persist();say('已载入 '+shots.length+' 镜')}catch(err){say(err.message)}finally{e.target.value=''}};$('demo').onclick=()=>{if(!confirm('示例会替换当前镜头序列，请先导出要保留的项目。继续？'))return;shots=demo();persist();jump(0);setPlay(true)};


$('form').onfocusin=()=>setPlay(false);$('search').onfocus=()=>setPlay(false);
$('ref').onchange=async e=>{let f=e.target.files[0];if(!f)return;setPlay(false);if(refURL)URL.revokeObjectURL(refURL);video=el('video');video.muted=true;video.preload='auto';video.src=refURL=URL.createObjectURL(f);try{await waitFor(video,'loadeddata');$('summary').textContent=f.name+' · '+sec(video.duration*1000)+' · 从 0 秒开始与项目对齐';report=[];$('report').replaceChildren()}catch{video=null;$('summary').textContent='视频无法解码，请使用本机浏览器支持的格式'}e.target.value=''};
function waitFor(v,name){return new Promise((ok,no)=>{let timer=setTimeout(fail,6000);function done(){end();ok()}function fail(){end();no(Error('视频读取失败'))}function end(){clearTimeout(timer);v.removeEventListener(name,done);v.removeEventListener('error',fail)}v.addEventListener(name,done);v.addEventListener('error',fail)})}
async function scan(all){if(busy)return;busy=true;setPlay(false);document.querySelector('main').inert=true;let t=performance.now(),dest=$('report'),sum=$('summary'),rows=[],failed=0;report=[];dest.replaceChildren();engine.setWire(false);try{let set=all?names.map(m=>M.shot({id:m.id})):shots;for(let [i,s] of set.entries()){let j=0;for(let q of [.15,.5,.85]){let ms=s.duration*q,stamp=all?ms:start(i)+ms,error='',score=null,tri=0,ref=!all&&video&&stamp<video.duration*1000;let c=el('canvas');c.width=ref?576:288;c.height=ref?108:162;let g=c.getContext('2d',{willReadFrequently:true});try{tri=engine.render(s,ms);if(!tri)throw Error('无三角面');if(ref){let wait=waitFor(video,'seeked');video.currentTime=stamp/1000;await wait;g.drawImage(video,0,0,192,108);g.drawImage($('view'),192,0,192,108);let a=g.getImageData(0,0,192,108).data,b=g.getImageData(192,0,192,108).data,d=g.createImageData(192,108),k=0;for(let x=0;x<a.length;x+=4){let n=(Math.abs(a[x]-b[x])+Math.abs(a[x+1]-b[x+1])+Math.abs(a[x+2]-b[x+2]))/3;k+=n;d.data.set([15+1.8*n,18+.65*n,23+.2*n,255],x)}g.putImageData(d,384,0);score=+(k/20736).toFixed(2)}else g.drawImage($('view'),0,0,288,162)}catch(e){failed++;error=e.message}let title=fmt(s.id)+' '+names[s.id-1].name+' · '+(all?Math.round(q*100)+'%':sec(stamp))+(score===null?'':' · MAE '+score)+' '+error,b=el('button',title);b.append(el('br'),c);b.onclick=()=>{if(all){changeModel(s.id);persist();jump(index,cur().duration*q)}else seek(stamp);$('view').scrollIntoView({block:'center'})};rows.push({score,b});report.push([i+1,s.id,stamp.toFixed(1),tri,score??'',error?'FAIL':'OK']);j++}sum.textContent='检查中 '+(i+1)+' / '+set.length;await new Promise(ok=>requestAnimationFrame(ok))}
rows.sort((a,b)=>(b.score??-1)-(a.score??-1));dest.replaceChildren(...rows.map(x=>x.b));sum.textContent=set.length+' 项 / '+report.length+' 帧 · 异常 '+failed+' · '+((performance.now()-t)/1000).toFixed(2)+' 秒。'+(all?'点图替换当前模型。仅检测渲染异常，不代表视觉合格。':video?'左参考 / 中引擎 / 右差异热图，按 RGB 平均绝对差降序。超出视频范围仅显示引擎画面。':'点击画面跳回对应时间。')}finally{engine.setWire(wire);document.querySelector('main').inert=false;busy=false;dirty=true}}
$('scan').onclick=()=>scan(false);$('test').onclick=()=>scan(true);$('csv').onclick=()=>{if(!report.length){$('summary').textContent='请先生成分镜表或巡检';return}save(new Blob(['shot,model,time_ms,triangles,RGB_MAE,result\r\n'+report.map(a=>a.join(',')).join('\r\n')]),'Youiz-report.csv')};

// Store a single atomic snapshot in IndexedDB when a project carries local assets.
let pending=Promise.resolve(),db;
function openDB(){return db??=new Promise((ok,no)=>{let req=indexedDB.open('youiz-space-assets-21',1);req.onupgradeneeded=()=>req.result.createObjectStore('projects');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
async function store(value){let d=await openDB();return new Promise((ok,no)=>{let t=d.transaction('projects',value?'readwrite':'readonly'),os=t.objectStore('projects'),r=value?os.put(value,'current'):os.get('current');t.oncomplete=()=>ok(r.result);t.onabort=t.onerror=()=>no(t.error)})}
function cacheProject(){let data=state();data.shots=data.shots.map(s=>M.shot(s));pending=pending.then(async()=>{if(data.models.length||data.images.length){await store(data);localStorage.setItem('youiz.space.21','db')}else{let old=localStorage.getItem('youiz.space.21');localStorage.setItem('youiz.space.21',JSON.stringify(data));if(old==='db')await store(data)}}).catch(()=>say('自动保存失败，请立即导出项目备份。'))}
function lock(on){busy=on;document.querySelector('main').inert=on;if(on)setPlay(false);else dirty=true}
function details(a){return a.name+' · '+a.mesh+' 网格 · '+a.tris.toLocaleString()+' 三角面 · '+a.maps+' 张底色贴图 · '+a.animations.length+' 条动画'+(a.animations.length?'（播放第一条）':'')}
function updateLibrary(){list();$('test').textContent='巡检 '+M.builtin+' 项'+(names.length>M.builtin?' + '+(names.length-M.builtin)+' 个导入模型':'')}
async function restoreProject(data){let incoming=data.models??[],set=[];if(!Array.isArray(incoming)||incoming.length>100||!['2.0','2.1'].includes(data.version)||!Array.isArray(data.shots)||data.shots.length<1||data.shots.length>100)throw Error('无效的 2.0 / 2.1 项目');for(let s of data.shots){if(!Number.isInteger(s.id)||s.id<1||s.id>M.builtin+incoming.length)throw Error('镜头缺少对应模型');M.shot({...s,id:1})}lock(true);try{let commitImages=await MGImages.prepare(data);for(let a of incoming)set.push(await ModelIO.unpack(a));M.replaceModels(set);shots=M.parse(data);commitImages();index=0;local=0;$('search').value='';updateLibrary();jump(0);if(set.length)say('已恢复 '+set.length+' 个模型')}catch(e){for(let m of set)if(!M.assets().includes(m))m.dispose();throw e}finally{lock(false)}}
$('modelFile').onchange=async e=>{let fs=Array.from(e.target.files);if(!fs.length)return;let status=$('modelStatus');lock(true);status.textContent='正在读取本机模型…';try{if(shots.length>=100||M.assets().length>=100)throw Error('项目最多 100 镜、100 个自定义模型');let a=await ModelIO.load(fs);M.replaceModels([...M.assets(),a]);shots.splice(index+1,0,M.shot({id:names.length,camera:4,light:0}));$('search').value='';updateLibrary();jump(index+1,1500);persist();status.textContent=details(a);say('已添加 '+a.name+'，点击播放或拖动旋转。导出项目会内嵌模型和贴图。');$('view').scrollIntoView({block:'center'})}catch(err){status.textContent='导入失败：'+err.message;say(status.textContent)}finally{e.target.value='';lock(false)}};
$('dropAsset').onclick=()=>{let id=cur().id;if(id<=M.builtin)return;let uses=shots.filter(s=>s.id===id).length;if(!confirm('移除 '+names[id-1].name+'？引用它的 '+uses+' 镜将替换为 VHS，原始文件不受影响。'))return;setPlay(false);let a=M.assets();a.splice(id-M.builtin-1,1);M.replaceModels(a);for(let s of shots)if(s.id===id){s.id=30;s.layers=s.layers.filter(l=>l.kind!=='pin')}else if(s.id>id)s.id--;updateLibrary();sync();persist();$('modelStatus').textContent='已从项目移除，磁盘文件未改动。'};
function changeModel(id){if(cur().id!==id)cur().layers=cur().layers.filter(l=>l.kind!=='pin');cur().id=id}
const panel=LayerPanel({$,el,cur,engine,paint,setPlay,persist,say,lock});
async function mixedDemo(){await restoreProject(CameraSample);jump(0,cur().duration*.54);loop=true;$('loop').classList.add('on');say('空间穿字示例 · 选中实体字调厚度，选中截图调 XYZ 旋转。')}
$('mixDemo').onclick=async()=>{if(!confirm('将替换当前项目，请先导出需要保留的内容。打开相机示例？'))return;try{await mixedDemo();persist()}catch(e){say(e.message)}};
// The fragment carries only a preset ID. Never overwrite a saved sequence on navigation.
function presetFromHash(hash) {
  const value = new URLSearchParams(hash.slice(1)).get('preset');
  if (!value || !/^[1-9][0-9]*$/.test(value)) return 0;
  const id = Number(value);
  return id <= M.builtin ? id : 0;
}
function clearHandoff() {
  $('handoff').hidden = true;
  history.replaceState(null, '', location.pathname + location.search);
}
function offerPreset(id) {
  setPlay(false);
  $('presetInfo').textContent = '动效库 · ' + fmt(id) + ' ' + names[id-1].name + '　保留已保存的项目';
  $('handoff').hidden = false;
  $('dismissPreset').onclick = clearHandoff;
  $('insertPreset').onclick = () => {
    if (shots.length >= 100) return say('最多 100 镜，请先整理镜头。');
    setPlay(false);
    shots.splice(index + 1, 0, M.shot({id}));
    jump(index + 1, 1500);
    persist();
    clearHandoff();
    say('已插入动效 ' + fmt(id) + '，原有镜头已保留。');
  };
}
(async () => {
  const id = presetFromHash(location.hash);
  try {
    const saved = localStorage.getItem('youiz.space.21');
    if (saved === 'db') {
      lock(true);
      const data = await store();
      if (!data) throw Error('未找到本机资产');
      await restoreProject(data);
    }
    if (saved && id) offerPreset(id);
    else if (!saved && id) {
      shots = [M.shot({id})];
      local = 1500;
      setPlay(false);
      say('来自动效库 · ' + fmt(id) + '　可直接编辑，或点击播放预览。');
    } else if (!saved) await mixedDemo();
  } catch (err) {
    say('自动恢复失败：' + err.message + '。请导入备份项目。');
  } finally {
    lock(false); updateLibrary(); sync(); prev = performance.now(); requestAnimationFrame(tick);
  }
})();
