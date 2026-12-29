const es=require('esbuild'),fs=require('node:fs');
const js=es.buildSync({bundle:true,entryPoints:['viewer.js'],write:false,minify:true,legalComments:'inline'}).outputFiles[0].text;
fs.writeFileSync('Stage.html',fs.readFileSync('layout.html','utf8').replace('/*VIEWER*/',()=>js.replaceAll('</script','<\/script')));
