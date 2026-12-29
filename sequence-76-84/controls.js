const isPair=()=>mode>=73,view={active:false,reset:true,x:.68,y:-.24,zoom:1.66};
let firstFrame=781,finalFrame=4728,paired=false;
const marks=[[0,'起点'],[130,'翻盒'],[175,'追带'],[203,'入仓'],[261,'推屏'],[377,'机箱'],[482,'倒飞'],[535,'飞纸'],[566,'转向'],[681,'展开'],[735,'输入'],...Series.beats.map(([f,k,title])=>[f,title])];
function setRunning(value){run=value;last=performance.now();el('play').textContent=run?'暂停':'播放'}
function currentFrame(){return Math.min(finalFrame,firstFrame+Math.max(0,Math.floor(t*.03+1e-6)))}
function cinema(){view.active=false;view.reset=true;view.x=.68;view.y=-.24;view.zoom=1.66;el('orbit').textContent='自由观察';el('orbit').classList.remove('on');el('stage').style.cursor='';lastRoomFrame=null}
function highlight(n){const c=Series.byFrame(n),i=c?c.id-1:n<270?73:74;
 if(el('marks').value!==''&&+el('marks').value!==n)el('marks').value='';
 const menu=el('menu'),btn=menu.children[i];if(!btn.classList.contains('on')){Array.from(menu.children).forEach((b,j)=>b.classList.toggle('on',i===j));menu.scrollTop=btn.offsetTop-menu.firstChild.offsetTop-80}
 el('roomInfo').textContent=(i+1)+' / F'+n;el('time').value=((n-firstFrame)/30).toFixed(2)+' / '+((finalFrame-firstFrame+1)/30).toFixed(2)+'s';
 if(c)el('note').textContent=c.hint;
}
function pairUI(kind){cinema();const show=kind!=='off';const newSet=mode>=75;paired=['series','both','cut'].includes(kind);(show?el('pairTools'):document.querySelector('article')).append(el('roomInfo'));el('pairTools').hidden=!show;el('roomInfo').hidden=!show&&mode<70;
 el('cargo').hidden=newSet||kind==='75';el('art').hidden=newSet||kind==='74';el('alt').hidden=el('orbit').hidden=!newSet;el('both').hidden=el('cut').hidden=newSet;el('series').hidden=!newSet;document.body.classList.toggle('flightOnly',newSet||kind==='75');if(!show)return;
 const c=Series.chapters[mode-75];[firstFrame,finalFrame]=newSet?(paired?[781,4728]:[c.start,c.end]):kind==='cut'?[240,300]:kind==='both'?[0,673]:kind==='74'?[0,269]:[377,780];
 el('seek').max=Math.ceil((finalFrame-firstFrame)*1000/30);el('seek').step='1';for(const id of ['series','both','cut'])el(id).classList.toggle('on',kind===id);
 el('marks').replaceChildren(new Option('镜头定位',''));for(const [n,label] of marks){let k=!newSet&&paired&&n>=377?n-107:n;if(k>=firstFrame&&k<=finalFrame)el('marks').add(new Option((Series.byFrame(n)?.id||'')+' '+label,k))}
 el('note').textContent=paired&&!newSet?'两段在第 9 秒直接相接。':desc[mode];t=0;el('seek').value=0;lastRoomFrame=null;setRunning(true);highlight(firstFrame);
}
function jump(n){setRunning(false);t=(Math.min(finalFrame,Math.max(firstFrame,n))-firstFrame)*1000/30;lastRoomFrame=null}
function togglePair(){if(!run&&currentFrame()===finalFrame)t=0;setRunning(!run)}
function frameDraw(now){if(run)t+=Math.max(0,now-last)*Number(el('speed').value);last=now;const duration=(finalFrame+1-firstFrame)*1000/30;if(t>=duration){if(paired)jump(finalFrame);else t%=duration}
 const tick=currentFrame(),n=mode<75&&paired&&tick>=270?tick+107:tick,text=el('copy').value||'YOUIZ',color=el('color').value;const key=[mode,n,text,color,el('cargo').value,el('art').value,el('alt').value,view.active,view.x,view.y,view.zoom].join(':');if(lastRoomFrame===key)return;
 highlight(n);el('time').value=((tick-firstFrame)/30).toFixed(2)+' / '+((finalFrame-firstFrame+1)/30).toFixed(2)+'s';el('seek').value=Math.ceil((tick-firstFrame)*1000/30);
 if(n<270){relay??=YouizHandoff.create({subject:el('cargo').value,width:1280});relay.draw(ctx,n/30,text,color)}else Series.render(ctx,n,n<781?el('art').value==='compass':el('alt').value==='B',view);lastRoomFrame=key;
}
for(const id of ['both','cut','series'])el(id).onclick=()=>pairUI(id);
el('prevFrame').onclick=()=>jump(currentFrame()-1);el('nextFrame').onclick=()=>jump(currentFrame()+1);
el('marks').onchange=e=>{if(e.target.value!==''){cinema();jump(+e.target.value)}};
el('art').onchange=()=>jump(currentFrame()<270?459:currentFrame());el('alt').onchange=()=>{cinema();jump(currentFrame())};el('cargo').onchange=()=>{resetRelay();jump(currentFrame()>=270?175:currentFrame())};
el('orbit').onclick=()=>{setRunning(false);if(view.active)return cinema();view.active=view.reset=true;el('orbit').textContent='返回电影机';el('orbit').classList.add('on');el('stage').style.cursor='grab'};
const stageEl=el('stage');let drag=null;stageEl.onpointerdown=e=>{if(!view.active)return;stageEl.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,view.x,view.y]};stageEl.onpointermove=e=>{if(!drag||!view.active)return;view.x=drag[2]-(e.clientX-drag[0])*.009;view.y=Math.max(-1.54,Math.min(1.54,drag[3]-(e.clientY-drag[1])*.009))};stageEl.onlostpointercapture=()=>drag=null;stageEl.onwheel=e=>{if(view.active){e.preventDefault();view.zoom=Math.min(15,Math.max(.04,view.zoom*Math.exp(e.deltaY*.001)))}};
addEventListener('keydown',e=>{if(!isPair()||e.target.matches('select,input:not([type=range]),textarea')||e.altKey||e.ctrlKey||e.metaKey)return;if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();jump(currentFrame()+(e.key==='ArrowLeft'?-1:1))}if(e.code==='Space'){e.preventDefault();if(!e.repeat)togglePair()}});
