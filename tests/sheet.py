# python3 tests/sheet.py out.jpg cols w h a.png b.png ...
import sys;from PIL import Image
o,c,w,h=sys.argv[1],*map(int,sys.argv[2:5]);f=sys.argv[5:];s=Image.new('RGB',(w*c,h*(-(-len(f)//c))))
for i,x in enumerate(f): s.paste(Image.open(x).convert('RGB').resize((w,h)),((i%c)*w,(i//c)*h))
s.save(o,quality=88)
