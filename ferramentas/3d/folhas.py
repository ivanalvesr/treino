# junta os quadros em folhas 5x4 (grande e pequena), com recorte igual para todos os quadros
import sys,os,glob
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__)); out=sys.argv[1]; os.makedirs(out,exist_ok=True)
for n in sys.argv[2:]:
    F=[Image.open(f'{D}/quadros/{n}_{i:02d}.png').convert('RGBA') for i in range(20)]; W=F[0].width
    b=[f.getchannel('A').point(lambda v:255 if v>8 else 0).getbbox() for f in F]; x0=min(q[0] for q in b); y0=min(q[1] for q in b); x1=max(q[2] for q in b); y1=max(q[3] for q in b)
    toca=x0<=0 or y0<=0 or x1>=W or y1>=W; l=max(x1-x0,y1-y0)*1.07; cx,cy=(x0+x1)/2,(y0+y1)/2; c=tuple(round(v) for v in (cx-l/2,cy-l/2,cx+l/2,cy+l/2)); r=[]
    for lado,suf,q in ((400,'',72),(160,'-p',70)):
        S=Image.new('RGBA',(lado*5,lado*4))
        for i,f in enumerate(F): S.paste(f.crop(c).convert('RGBa').resize((lado,lado),Image.LANCZOS).convert('RGBA'),(i%5*lado,i//5*lado))
        p=f'{out}/{n}{suf}.webp'; S.save(p,quality=q,method=4,alpha_quality=80); r.append(os.path.getsize(p)//1024)
    print(n,r,'KB','CORTADO NA BORDA' if toca else '')
