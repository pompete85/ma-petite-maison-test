import base64, os, re
from collections import deque
from PIL import Image, ImageFilter
SERRE='media-generation-petite-serre-de-jardin-pour-un-0-535817f4-9ad2-47c0-9ccc-d85c49dac627.webp'
PISCINE='media-generation-petite-piscine-de-jardin-pour-0-3ffc4116-8c89-4ec1-ab94-ca7c2a6c1031.webp'
def process(src,out):
    im=Image.open(src).convert('RGB'); w,h=im.size; px=im.load()
    def near(p): return p[0]>225 and p[1]>215 and p[2]>185 and max(p)-min(p)<48
    seen=bytearray(w*h); q=deque()
    for x in range(w):
        for y in (0,h-1):
            if near(px[x,y]) and not seen[y*w+x]: seen[y*w+x]=1; q.append((x,y))
    for y in range(h):
        for x in (0,w-1):
            if near(px[x,y]) and not seen[y*w+x]: seen[y*w+x]=1; q.append((x,y))
    while q:
        x,y=q.popleft()
        for dx,dy in ((1,0),(-1,0),(0,1),(0,-1)):
            nx,ny=x+dx,y+dy
            if 0<=nx<w and 0<=ny<h and not seen[ny*w+nx] and near(px[nx,ny]): seen[ny*w+nx]=1; q.append((nx,ny))
    alpha=Image.new('L',(w,h),255); ap=alpha.load()
    for y in range(h):
        for x in range(w):
            if seen[y*w+x]: ap[x,y]=0
    alpha=alpha.filter(ImageFilter.GaussianBlur(0.8))
    rgba=im.convert('RGBA'); rgba.putalpha(alpha)
    bbox=alpha.point(lambda a:255 if a>20 else 0).getbbox(); assert bbox
    rgba=rgba.crop(bbox); pad=max(6,round(0.015*max(rgba.size)))
    canvas=Image.new('RGBA',(rgba.width+2*pad,rgba.height+2*pad),(0,0,0,0)); canvas.alpha_composite(rgba,(pad,pad))
    scale=520/max(canvas.size); canvas=canvas.resize((round(canvas.width*scale),round(canvas.height*scale)),Image.LANCZOS)
    canvas.save(out,'WEBP',quality=88,method=6); W,H=canvas.size
    mw=max(8,round(W/10)); mh=max(8,round(H/10))
    small=canvas.getchannel('A').resize((mw,mh),Image.LANCZOS); bits=bytearray((mw*mh+7)//8); sp=small.load()
    for y in range(mh):
        for x in range(mw):
            if sp[x,y]>40:
                i=y*mw+x; bits[i//8]|=1<<(i%8)
    print(out,W,H,mw,mh); return W,H,mw,mh,base64.b64encode(bytes(bits)).decode()
def obj(i,n,c,cm,d):
    W,H,mw,mh,mb=d
    lines=['{',f'"id": "{i}",',f'"n": "{n}",',f'"c": {c},','"g": "jardin",',f'"cm": {cm},','"by": "w",','"t": "floor",','"surf": 0,',f'"iw": {W},',f'"ih": {H},',f'"mw": {mw},',f'"mh": {mh},',f'"mb": "{mb}"','},','']
    return chr(10).join(lines)
serre=process(SERRE,'assets/items/greenhouseSmall.webp')
piscine=process(PISCINE,'assets/items/gardenPool.webp')
data=open('data.js',encoding='utf-8').read(); assert 'gardenPool' not in data
pat=re.compile(r'\{\s*"id":\s*"greenhouseSmall",.*?\n\s*\},\n',re.S)
repl=obj('greenhouseSmall','Petite serre',200,220,serre)+obj('gardenPool','Piscine',500,300,piscine)
data,n=pat.subn(lambda m:repl,data); assert n==1,n
open('data.js','w',encoding='utf-8').write(data)
swjs=open('service-worker.js',encoding='utf-8').read(); assert 'ma-petite-maison-v128' in swjs and 'gardenPool' not in swjs
swjs=swjs.replace('ma-petite-maison-v128','ma-petite-maison-v129',1)
old='"./assets/items/greenhouseSmall.webp"'; assert swjs.count(old)==1
swjs=swjs.replace(old,old+', "./assets/items/gardenPool.webp"',1)
open('service-worker.js','w',encoding='utf-8').write(swjs)
for f in (SERRE,PISCINE,'_serre_piscine.py','.github/workflows/serre-piscine.yml'):
    if os.path.isfile(f): os.remove(f)
print('OK')
