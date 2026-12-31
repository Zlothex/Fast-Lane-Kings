import {build} from 'esbuild';import fs from 'fs';
// node build.mjs --cg : CrazyGames için dist/crazygames/index.html (SDK, servis çalışanı yok, dış bağlantı yok)
const CGB=process.argv.includes('--cg');
const r=await build({entryPoints:['src/main.js'],bundle:true,loader:{'.bin':'binary','.webp':'dataurl'},minify:true,write:false,format:'iife',target:'es2021',banner:{js:"/*! three.js, MIT License, (c) 2010-2026 three.js authors */"},legalComments:"none",charset:'utf8',define:CGB?{__CG__:'true'}:{}});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');let html=fs.readFileSync('src/index.html','utf8').replace('/*BUNDLE*/',()=>js).replace('/*CSS*/',()=>{const f=n=>'data:font/woff2;base64,'+fs.readFileSync(n).toString('base64');return fs.readFileSync('src/ui.css','utf8').replace('__FONT__',()=>f('src/font.woff2')).replace('__FONTX__',()=>f('src/fontx.woff2'))}).replace('/*INTRO*/',()=>fs.readFileSync('src/qulvaris-intro.js','utf8'));let out='index.html';
if(CGB){html=html.replace(/<link rel="(manifest|icon|apple-touch-icon)"[^>]*>/g,'').replace('<head>','<head><script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>');fs.mkdirSync('dist/crazygames',{recursive:true});out='dist/crazygames/index.html'}
fs.writeFileSync(out,html);console.log(out,(fs.statSync(out).size/1024|0)+' KB');
