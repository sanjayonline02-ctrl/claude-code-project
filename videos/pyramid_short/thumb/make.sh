#!/bin/bash
# make.sh <work> <out.jpg>: run film/build.sh <work> first; draws the scene and lays the title over it
set -e; D=$(cd "$(dirname "$0")"; pwd); W=$1; NODE_PATH=$W/node_modules $W/node_modules/.bin/esbuild $D/scene.js --bundle --outfile=$W/film/thumb.js --log-level=warning
sed 's/out\.js/thumb.js/' $D/../film/index.html > $W/film/thumb.html; cp $D/thumb.html $W/thumb.html; cp $W/node_modules/@fontsource/special-elite/files/special-elite-latin-400-normal.woff2 $W/film/fonts/
node $D/../film/shoot.cjs $W/film/thumb.html $W/th 1 100.5
node -e "const{chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://$W/thumb.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(400);await p.screenshot({path:'$2',type:'jpeg',quality:93});await b.close();})()"
