#!/usr/bin/env python3
"""Run from the exRNA project root. Add a membrane to the two outer clouds."""
from pathlib import Path
import re, tempfile, shutil, os

root = Path.cwd()
folder = root / 'src/components/home'
path = folder / 'workWave.js'
if not path.is_file() or not (folder/'WorkWave.tsx').is_file():
    raise SystemExit('Run from the project root containing src/components/home/workWave.js and WorkWave.tsx')
original = path.read_bytes()
src = original.decode('utf-8').replace('\r\n','\n')
marker = '// exRNA green membrane v1'
if src.count(marker)==2:
    raise SystemExit('Both green shells are already installed.')
if marker in src or 'function membraneEdge(' in src:
    raise SystemExit('Partial membrane edit found. No files changed.')
helper = """// Distance from the silhouette in sample pixels. Compute once at load.
// Two sweeps avoid any extra textures, per-frame work or draw calls.
function membraneEdge(mask, w, h) {
    for (let y = 0; y < h; y++) {
        for (let x = 0, i = y*w; x < w; x++, i++) {
            if (mask[i]) mask[i] = Math.min(x ? mask[i-1] : 0, y ? mask[i-w] : 0) + 1;
        }
    }
    for (let y = h-1; y >= 0; y--) {
        for (let x = w-1, i = y*w+x; x >= 0; x--, i--) {
            if (mask[i]) mask[i] = Math.min(mask[i], 1+(x+1<w ? mask[i+1] : 0), 1+(y+1<h ? mask[i+w] : 0));
        }
    }
}
"""
for index in (0,2):
    m=re.search(r'^function sample'+str(index)+r'\(img, depthMap, limit\) \{.*?^\}',src,re.M|re.S)
    if not m:
        raise SystemExit('Unexpected sampler version. No files changed.')
    body=m.group()
    start=body.index('            const i = y * columns')
    end=body.index('            if (a <',start)
    mask=body[start:end]
    setup='''    // exRNA green membrane v1
    const distance = new Uint16Array(columns * rows);
    for (let y = 0; y < rows; y++)
        for (let x = 0; x < columns; x++) {
'''+mask+'''            distance[i] = a >= 0.25 ? 1 : 0;
        }
    membraneEdge(distance, columns, rows);
    const thickness = Math.max(2, columns * 0.009);
'''
    old='''            data[k++] = r;
            data[k++] = g;
            data[k++] = b;'''
    new='''            // Composite a translucent jade layer over the outer material only.
            const edge = Math.max(0, 1 - distance[i] / thickness);
            const rim = edge * edge * (3 - 2 * edge);
            const opacity = 0.32 + 0.41 * rim;
            const light = 0.52 + 0.43 * brightness + 0.05 * rim;
            data[k++] = r + (light * (0.08 + 0.28 * rim) - r) * opacity;
            data[k++] = g + (light - g) * opacity;
            data[k++] = b + (light * 0.62 - b) * opacity;'''
    if body.count(old)!=1 or body.count('    let k = 0;')!=1 or 'const brightness =' not in body:
        raise SystemExit('Unexpected particle layout. No files changed.')
    # Cache original alpha alongside distance so the color mask runs only once.
    setup=setup.replace('    const distance', '    const coverage = new Float32Array(columns * rows);\n    const distance').replace('            distance[i] =','            coverage[i] = a;\n            distance[i] =')
    body=body.replace(mask,mask.splitlines(True)[0]+'            const a = coverage[i];\n')
    body=body.replace('    let k = 0;',setup+'    let k = 0;').replace(old,new)
    src=src[:m.start()]+(helper if index==0 else '')+body+src[m.end():]
if b'\r\n' in original:
    src=src.replace('\n','\r\n')
backup=Path(tempfile.mkdtemp(prefix='exrna-green-',dir=root.parent))/path.name
shutil.copy2(path,backup)
with tempfile.NamedTemporaryFile(dir=folder,delete=False) as f:
    f.write(src.encode())
shutil.copymode(path,f.name)
os.replace(f.name,path)
print('Updated RNA and microbial outer particles. Backup saved at',backup)
