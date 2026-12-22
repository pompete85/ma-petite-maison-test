import base64, glob, re
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

board = glob.glob('media-generation-planche-*.webp')[0]
im = Image.open(board).convert('RGB')
W, H = im.size
print('planche', W, H)
arr = np.asarray(im).astype(np.float32)
corners = np.concatenate([arr[:30,:30].reshape(-1,3), arr[:30,-30:].reshape(-1,3), arr[-30:,:30].reshape(-1,3), arr[-30:,-30:].reshape(-1,3)])
bg = np.median(corners, axis=0)
print('fond', bg)
items = [
 ('kitchenFridge', (0, 0, W//2, H//2)),
 ('kitchenCounter', (W//2, 0, W, H//2)),
 ('classicLamp', (0, H//2, W//2, H)),
 ('booksAndCup', (W//2, H//2, W, H)),
]
results = {}
for name, box in items:
    x0, y0, x1, y1 = box
    crop = arr[y0:y1, x0:x1]
    dist = np.sqrt(((crop - bg) ** 2).sum(axis=2))
    bg_like = dist < 55
    eroded = ndimage.binary_erosion(bg_like, iterations=1, border_value=1)
    lab, n = ndimage.label(eroded)
    border = set(np.unique(np.concatenate([lab[0,:], lab[-1,:], lab[:,0], lab[:,-1]]))) - {0}
    flooded = np.isin(lab, list(border))
    flooded = ndimage.binary_dilation(flooded, iterations=1) & bg_like
    fg = ~flooded
    lab2, n2 = ndimage.label(fg)
    sizes = ndimage.sum_labels(np.ones_like(lab2), lab2, range(1, n2+1)) if n2 else []
    main = int(np.argmax(sizes)) + 1
    objs = ndimage.find_objects(lab2)
    ms = objs[main-1]
    keep = np.zeros_like(fg)
    for i, s in enumerate(objs, start=1):
        if sizes[i-1] < 80:
            continue
        inside = s[0].start >= ms[0].start-5 and s[0].stop <= ms[0].stop+5 and s[1].start >= ms[1].start-5 and s[1].stop <= ms[1].stop+5
        if i == main or inside:
            keep[lab2 == i] = True
    keep = ndimage.binary_fill_holes(keep)
    keep = ndimage.binary_closing(keep, iterations=1)
    keep = ndimage.binary_fill_holes(keep)
    print(name, 'part objet', round(float(keep.mean()), 3))
    assert 0.03 < keep.mean() < 0.75, name
    alpha = Image.fromarray((keep * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.1))
    a = np.asarray(alpha).astype(np.float32)
    a = np.clip((a - 25) * 255 / 205, 0, 255).astype(np.uint8)
    rgba = np.dstack([crop.astype(np.uint8), a])
    img = Image.fromarray(rgba, 'RGBA')
    bbox = Image.fromarray(a).getbbox()
    assert bbox[2]-bbox[0] < 0.92*img.width and bbox[3]-bbox[1] < 0.98*img.height, (name, bbox)
    pad = 14
    bbox = (max(0,bbox[0]-pad), max(0,bbox[1]-pad), min(img.width,bbox[2]+pad), min(img.height,bbox[3]+pad))
    img = img.crop(bbox)
    scale = 520 / max(img.size)
    img = img.resize((round(img.width*scale), round(img.height*scale)), Image.LANCZOS)
    assert img.getpixel((2,2))[3] < 20 and img.getpixel((img.width-3,2))[3] < 20
    path = 'assets/items/' + name + '.webp'
    img.save(path, 'WEBP', quality=92, method=6)
    if name == 'classicLamp':
        img.save('assets/items/arcFloorLamp.webp', 'WEBP', quality=92, method=6)
    results[name] = img
    print(name, img.size, 'bbox', bbox)

def mask(img):
    w, h = img.size
    mw, mh = max(1, round(w/10)), max(1, round(h/10))
    a = np.asarray(img)[:,:,3] > 40
    bits = []
    for j in range(mh):
        for i in range(mw):
            cell = a[int(j*h/mh):int((j+1)*h/mh), int(i*w/mw):int((i+1)*w/mw)]
            bits.append(1 if cell.size and cell.mean() > 0.04 else 0)
    by = bytearray()
    for k in range(0, len(bits), 8):
        v = 0
        for b in bits[k:k+8]:
            v = (v << 1) | b
        v <<= (8 - len(bits[k:k+8]))
        by.append(v)
    return mw, mh, base64.b64encode(bytes(by)).decode()

src = open('data.js', encoding='utf-8').read()
for name, img in results.items():
    mw, mh, mb = mask(img)
    vals = {'iw': img.width, 'ih': img.height, 'mw': mw, 'mh': mh, 'mb': mb}
    m = re.search(r'"id"\s*:\s*"' + name + r'"', src)
    assert m, name
    seg = src[m.start():m.start()+3000]
    for k, v in vals.items():
        pat = r'("' + k + r'"\s*:\s*)("[^"]*"|\d+)'
        rep = '"' + v + '"' if isinstance(v, str) else str(v)
        seg2, cnt = re.subn(pat, lambda mm: mm.group(1) + rep, seg, count=1)
        assert cnt == 1, (name, k)
        seg = seg2
    src = src[:m.start()] + seg + src[m.start()+3000:]
    print('masque', name, img.width, img.height, mw, mh)
open('data.js', 'w', encoding='utf-8').write(src)
sw = open('service-worker.js', encoding='utf-8').read()
sw = sw.replace('ma-petite-maison-v126', 'ma-petite-maison-v127')
assert 'ma-petite-maison-v127' in sw
open('service-worker.js', 'w', encoding='utf-8').write(sw)
print('termine')
