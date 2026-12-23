#!/bin/bash
# usage: build.sh <workdir with node_modules>   bundles the scene into <workdir>/page
set -e; D=$(cd "$(dirname "$0")"; pwd); W=$1; mkdir -p $W/page/fonts; cp $W/node_modules/@fontsource/*/files/*-400-normal.woff2 $W/page/fonts/; cp $D/index.html $W/page/
NODE_PATH=$W/node_modules $W/node_modules/.bin/esbuild $D/scene.js --bundle --outfile=$W/page/out.js --loader:.json=json --log-level=warning
