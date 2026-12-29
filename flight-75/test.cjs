const es=require('esbuild');
const code=es.buildSync({entryPoints:['regression.js'],platform:'node',bundle:true,write:false}).outputFiles[0].text;
require('node:vm').runInThisContext('(function(require){'+code+'})')(require);
