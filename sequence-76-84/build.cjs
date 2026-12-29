const fs=require('fs'),path=require('path'),assert=require('node:assert/strict');process.chdir(__dirname);
const modules=path.resolve('node_modules'),es=require(modules+'/esbuild');
const read=p=>fs.readFileSync(p,'utf8');
const base=path.resolve('..');const source=read(path.join(base,'index.html'));let html=source;
function sub(before,after){assert.equal(html.split(before).length,2,before);html=html.replace(before,()=>after)}
sub('01 — 74','01 — 84');sub('全部动效 · 74','全部动效 · 84');sub('74　载体接力','74–75　三维接力</option><option value="10">76–84　后续镜头');sub('hi=[74,22,28,36,44,50,58,70,73,74]','hi=[84,22,28,36,44,50,58,70,73,75,84]');
sub('lo=[1,1,23,29,37,45,51,59,71,74]','lo=[1,1,23,29,37,45,51,59,71,74,76]');
sub('YouizHandoff.preset];',"YouizHandoff.preset,{id:75,name:'飞纸追镜与工作台交接',seconds:13.467,text:'BUILD|SHIP',hint:'镜头穿出机箱，沿工位倒飞。主卡翻转铺满画面，再落回工作台。'},...Series.chapters];");
sub('</style>',`#pairTools:not([hidden]){display:flex;flex-wrap:wrap;align-items:center;gap:7px;margin:12px 0}#pairTools button,#pairTools select{font-size:13px;padding:9px 10px}#pairTools button:hover:not(.on){background:#e6e8de}#pairTools select{background:white;max-width:100%}#roomInfo{font:13px monospace;color:#65655e}#time{white-space:nowrap}
body.flightOnly :is(label[for=copy],#copy,#color,aside .row span:first-child){display:none}body.flightOnly aside .row{justify-content:flex-start}#marks{max-width:143px}#stage{touch-action:none}#menu button:nth-child(n+75),aside:has(#group option[value='9']:checked) #menu button{grid-column:1/-1}#menu button[hidden]{display:none}
@media(min-width:781px) and (max-height:850px){header{height:64px}h1{font-size:clamp(36px,5vw,64px);margin:20px 0}#menu{max-height:272px}#pairTools button,#pairTools select{padding:7px 8px}}
@media(min-width:781px) and (max-height:750px){h1{margin:12px 0;font-size:clamp(36px,4.5vw,56px)}article>.row{margin-top:9px}article>.row button{padding:8px}#pairTools:not([hidden]){margin:8px 0}#menu{max-height:252px}}
@media(max-width:480px){article>.row{gap:5px}article>.row button{width:auto!important;padding:9px 8px}#time{font-size:10px}}
</style>`);
sub('<select hidden id="cargo"',`<div id="pairTools" hidden><button id="series">76 → 84 连播</button><button id="both">74 → 75 连播</button><button id="cut">看交界前后</button><button id="prevFrame" aria-label="上一帧" title="上一帧（←）">←</button><button id="nextFrame" aria-label="下一帧" title="下一帧（→）">→</button><select aria-label="镜头定位" id="marks"></select><select hidden id="cargo"`);
sub('<span id="roomInfo" hidden></span></article>',`<select id="alt" aria-label="替换造型"><option value="A">原造型</option><option value="B">替换造型</option></select><button id="orbit" title="拖动环绕 · 滚轮缩放">自由观察</button><select hidden id="art" aria-label="飞纸主卡"><option value="portrait">柳枝人像</option><option value="compass">罗盘</option></select></div><span id="roomInfo" hidden></span></article>`);
sub('buttons.forEach((name,i)=>',read('controls.js')+'\nbuttons.forEach((name,i)=>');
sub("el('note').textContent=desc[i];restart()", "el('note').textContent=desc[i];restart();pairUI(i===73?'74':i===74?'75':i>=75?'chapter':'off')");
sub('?fromSpace:1;',"?fromSpace:location.hash==='#75'?75:76;");
sub("initial.click();", "initial.click();if(!fromSpace&&selected===76){pairUI('series');jump(781)}");
sub("el('play').onclick=()=>{run=!run;", "el('play').onclick=()=>{if(isPair())return togglePair();run=!run;");
sub("el('again').onclick=restart;", "el('again').onclick=()=>{restart();last=performance.now()};");
sub('function draw(now){if(run)',"function draw(now){if(isPair()){try{frameDraw(now)}catch(error){setRunning(false);el('note').textContent='渲染失败，请检查 WebGL 支持。';console.error(error);return}requestAnimationFrame(draw);return}if(run)");
sub("try{if(mode===73){relay??=YouizHandoff.create({subject:el('cargo').value});relay.draw(ctx,t/1000,s,c)}else room.draw",'try{room.draw');
html=html.replaceAll('./space/', 'https://cheeryeee.github.io/youiz-motion-lab/space/');
const bundle=es.buildSync({entryPoints:['src/player.js'],alias:{three:path.join(modules,'three'),flight:path.join(base,'flight-75')},nodePaths:[modules],bundle:true,write:false,minify:true,legalComments:'inline'}).outputFiles[0].text;
const libs={'three.min.js':bundle};
let count=0;html=html.replace(/<script src="([^"?]+)(?:\?[^" ]*)?"><\/script>/g,(_,p)=>{count++;const js=libs[p]??read(path.join(base,p));return '<script>'+js.replaceAll('</script','<\\/script')+'\n</script>'});
assert.equal(count,11);assert(!html.includes('<script src='));assert(html.includes(source.split('<style>')[1].split('</style>')[0]));assert(html.includes('Youiz Motion Lab'));assert(html.includes('01 — 84'));
fs.writeFileSync('Youiz-84.html',html);console.log('PASS: original CSS retained; embedded scripts:',count,'bytes:',Buffer.byteLength(html));
