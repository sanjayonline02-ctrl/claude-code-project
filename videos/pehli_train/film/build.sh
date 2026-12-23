#!/bin/bash
# build.sh <workdir with node_modules>: bundles the film page into <workdir>/film
set -e; D=$(cd "$(dirname "$0")"; pwd); W=$1; mkdir -p $W/film/fonts; cp $W/node_modules/@fontsource/*/files/*-400-normal.woff2 $W/film/fonts/; cp $D/index.html $W/film/
NODE_PATH=$W/node_modules $W/node_modules/.bin/esbuild $D/film.js --bundle --outfile=$W/film/out.js --loader:.json=json --log-level=warning
