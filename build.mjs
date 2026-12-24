import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,format:'iife',target:'es2021',banner:{js:"/*! three.js, MIT License, (c) 2010-2026 three.js authors */"},legalComments:"none",charset:'utf8'});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');fs.writeFileSync('index.html',fs.readFileSync('src/index.html','utf8').replace('/*BUNDLE*/',()=>js).replace('/*INTRO*/',()=>fs.readFileSync('src/qulvaris-intro.js','utf8')));console.log('index.html',(fs.statSync('index.html').size/1024|0)+' KB');
