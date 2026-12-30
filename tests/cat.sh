#!/bin/bash
# contact sheet of one shelf: tests/cat.sh head out.jpg
cd "$(dirname "$0")/.."; node tests/build-dev.mjs
J='Object.keys(require("/tmp/out/ids.json")["'$1'"]).map(i=>({g:`const g=G.blank("'${3:-barrel}'",3);${"'$1'"=="body"?`g.parts=[];g.next=1;g.parts.push(G.make(g,"${i}"))`:`const h=G.addPart(g,"${i}")`};return g`,az:.75,el:.1,'${4:-f:i}'}))'
node tests/shot.cjs $2 ${W:-440} ${Hh:-400} ${C:-5} "$J"
