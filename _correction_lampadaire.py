import re, subprocess

def show(ref):
    return subprocess.check_output(['git', 'show', ref])

def entry(src, name):
    m = re.search(r'"id"\s*:\s*"' + name + r'"', src)
    assert m, name
    seg = src[m.start():m.start()+3000]
    vals = {}
    for k in ['iw','ih','mw','mh','mb']:
        mm = re.search(r'"' + k + r'"\s*:\s*("[^"]*"|\d+)', seg)
        assert mm, (name, k)
        vals[k] = mm.group(1)
    return vals

def set_entry(src, name, vals):
    m = re.search(r'"id"\s*:\s*"' + name + r'"', src)
    assert m, name
    seg = src[m.start():m.start()+3000]
    for k, v in vals.items():
        seg, cnt = re.subn(r'("' + k + r'"\s*:\s*)("[^"]*"|\d+)', lambda mm: mm.group(1) + v, seg, count=1)
        assert cnt == 1, (name, k)
    return src[:m.start()] + seg + src[m.start()+3000:]

src = open('data.js', encoding='utf-8').read()
lamp_vals = entry(src, 'classicLamp')
print('valeurs nouveau lampadaire droit', lamp_vals['iw'], lamp_vals['ih'], lamp_vals['mw'], lamp_vals['mh'])
assert lamp_vals['iw'] == '221' and lamp_vals['ih'] == '520'
commits = subprocess.check_output(['git', 'rev-list', '--all', '--', 'assets/items/classicLamp.webp'], text=True).split()
print('commits classicLamp', commits)
orig = commits[2]
img = show(orig + ':assets/items/classicLamp.webp')
open('assets/items/classicLamp.webp', 'wb').write(img)
orig_src = show(orig + ':data.js').decode('utf-8')
classic_vals = entry(orig_src, 'classicLamp')
print('restauration classicLamp', classic_vals['iw'], classic_vals['ih'], classic_vals['mw'], classic_vals['mh'])
src = set_entry(src, 'arcFloorLamp', lamp_vals)
src = set_entry(src, 'classicLamp', classic_vals)
open('data.js', 'w', encoding='utf-8').write(src)
sw = open('service-worker.js', encoding='utf-8').read().replace('ma-petite-maison-v127', 'ma-petite-maison-v128')
assert 'ma-petite-maison-v128' in sw
open('service-worker.js', 'w', encoding='utf-8').write(sw)
print('correction terminee')
