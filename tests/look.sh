# tests/look.sh out.jpg cols 'specimen|serum:dose[,serum:dose][|reach]' ... -> contact sheet of dosed creatures
O=$1;C=$2;shift 2;D=$(mktemp -d);i=0
for s in "$@";do IFS='|' read -r a k r <<<"$s";n=$(printf %02d $i);i=$((i+1));(timeout 100 node "$(dirname "$0")/ui.cjs" 640 560 - "const s=document.createElement('style');s.textContent='#app>*:not(#stage){visibility:hidden!important}';document.head.append(s);const g=L.Gn.SPECIMENS['$a'][2]();g.serums='$k'.split(',').filter(Boolean).map((x,i)=>({id:i+1,k:x.split(':')[0],dose:+x.split(':')[1],at:g.parts[0].id,reach:'${r:-all}'}));L.load(g);L.choose(null)" $D/$n.png "L.E.ins=[0,0,0,0];L.E.frame(undefined,true);L.tick(10);const v=L.E.v;v.ctl.minDistance=.3;v.cam.position.sub(v.ctl.target).multiplyScalar(.8).add(v.ctl.target);v.ctl.update()" | grep -v ms)&
[ $((i%6)) = 0 ]&&wait;done;wait
python3 "$(dirname "$0")/sheet.py" $O $C 640 560 $D/*.png
