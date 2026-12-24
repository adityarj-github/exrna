"""Run python3 exrna_home_icons.py [--check] from the exRNA project root."""
import argparse, html, re, shutil, tempfile
from pathlib import Path
from urllib.parse import quote

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--check',action='store_true',help='List proposed edits only')
check=parser.parse_args().check
root=Path.cwd()
src=root/'src' if (root/'src/app').is_dir() or (root/'src/components/home').is_dir() else root
app=src/'app'
home=src/'components/home'
if not home.is_dir() and not (app/'page.tsx').exists():
    raise SystemExit('Run from the exRNA Next.js root.')
paths={
'→':'M3 12h18m-7-7 7 7-7 7','←':'M21 12H3m7 7-7-7 7-7',
'↑':'M12 21V3m-7 7 7-7 7 7','↓':'M12 3v18m7-7-7 7-7-7',
'↗':'M5 19 19 5M6 5h13v13','↖':'M19 19 5 5M18 5H5v13',
'↘':'M5 5l14 14M6 19h13V6','↙':'M19 5 5 19M18 19H5V6',
'›':'m9 5 7 7-7 7','‹':'m15 5-7 7 7 7','⌄':'m5 9 7 7 7-7','⌃':'m5 15 7-7 7 7',
'»':'m5 6 6 6-6 6m8-12 6 6-6 6','«':'m19 6-6 6 6 6m-8-12-6 6 6 6',
'×':'M5 5l14 14M19 5 5 19','+':'M4 12h16M12 4v16','−':'M4 12h16',
'☰':'M3 5h18M3 12h18M3 19h18','✓':'m3 13 6 6L21 5',
'▶':'M6 4v16l13-8Z','Ⅱ':'M8 5v14m8-14v14'}
for a,b in {'➜':'→','➝':'→','➞':'→','➔':'→','⟶':'→','⟵':'←','➤':'→','⇢':'→','↦':'→','▾':'⌄','▼':'⌄','▲':'⌃','✕':'×','✖':'×','✗':'×','✔':'✓','-':'−','⏸':'Ⅱ'}.items(): paths[a]=paths[b]
simple=set('+−-×Ⅱ✓✔✕✖✗▶⏸☰▲▼▾')
tokens=re.compile('['+re.escape(''.join(paths))+r']|&(?:#(?:[xX][0-9a-fA-F]+|\d+)|\w+);')
def svg(c,css=False):
    attrs='xmlns="http://www.w3.org/2000/svg"' if css else 'aria-hidden="true" focusable="false" width="1em" height="1em" style={{display:"inline-block",verticalAlign:"-0.13em",flexShrink:0,pointerEvents:"none"}}'
    caps='stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8"' if css else 'strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.8"'
    return f'<svg {attrs} viewBox="0 0 24 24" fill="none" stroke="currentColor" {caps}><path d="{paths[c]}"/></svg>'
def char(raw):
    return html.unescape(raw).rstrip('\ufe0f')
def rewrite_js(s):
    # Restrict edits to rendered JSX when the project's TypeScript parser is installed.
    import subprocess
    js = """
    const ts = require('typescript'), fs = require('fs');
    const src = fs.readFileSync(0,'utf8');
    const f = ts.createSourceFile('home.tsx', src, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    if (f.parseDiagnostics.length) process.exit(2);
    const hits=[];
    function visit(n) {
      if (ts.isJsxText(n) || (ts.isJsxExpression(n) && n.expression && ts.isStringLiteral(n.expression) && !ts.isJsxAttribute(n.parent))) {
        hits.push([Buffer.byteLength(src.slice(0,n.pos)), Buffer.byteLength(src.slice(0,n.end))]);
      }
      ts.forEachChild(n,visit);
    }
    visit(f); console.log(JSON.stringify(hits));
    """
    if not tokens.search(s):return s
    if not (root/'node_modules/typescript').is_dir() or not shutil.which('node'):
        return rewrite_segments(s)
    import json
    def parse(data):
        result=subprocess.run(['node','-e',js],input=data,capture_output=True)
        if result.returncode:raise SystemExit(f"Could not validate {p}. No files written.")
        return json.loads(result.stdout)
    data=s.encode()
    before=data
    for start,end in reversed(parse(data)):
        part=data[start:end].decode()
        if not tokens.search(part):continue
        context=data[:start].decode().rsplit('<',1)[-1]
        if '>' not in context or len(context)>1200:context='span>'
        prefix='<'+context.rsplit('>',1)[0].replace('>',' ' )+'>'
        updated=rewrite_segments(prefix+part+'<')[len(prefix):-1]
        if updated!=part:data=data[:start]+updated.encode()+data[end:]
    if data!=before:parse(data)
    return data.decode()

def rewrite_segments(s):
    # Operate on JSX children only. Leave attributes, labels, data and SVG artwork alone.
    def segment(m):
        text=m.group(0)
        before=s[:m.start()]
        ctx=before[-320:].split('<')[-1]
        if re.match(r'(?:script|style|code|pre|title|option|textarea|text|desc)\b',ctx):return text
        iconctx=bool(re.search(r'aria-(?:hidden|label)|icon|arrow|chevron|toggle|close|menu|button|accordion|expand|collapse',ctx,re.I))
        def sub(t):
            c=char(t[0])
            if c not in paths:return t[0]
            if c in simple and (not iconctx or text.strip().rstrip('\ufe0f')!=t[0]):return t[0]
            return svg(c)
        return tokens.sub(sub,text).replace('</svg>\ufe0f','</svg>')
    # Match between JSX tag boundaries, including static string children.
    s=re.sub(r"""(?<=>)\{\s*(['"])([^'"{}\n]+)\1\s*\}(?=<)""",lambda m:m[2] if char(m[2]) in paths and char(m[2]) not in simple else m[0],s)
    s=re.sub(r'(?<=>)[^<>{}]+(?=<)',segment,s)
    return s
def rewrite_css(s):
    def replace(m):
        raw=m[2].strip()
        if re.fullmatch(r'\\[a-fA-F0-9]{1,6}',raw):
            n=int(raw[1:],16)
            if n>0x10ffff:return m[0]
            raw=chr(n)
        c=char(raw)
        if c not in paths:return m[0]
        selector=s[:m.start()].rsplit('{',1)[0].rsplit('}',1)[-1]
        if not re.search(r':(?:before|after)\b',selector):return m[0]
        if c in simple and not re.search(r'icon|arrow|toggle|button|menu|accordion|summary|close',selector,re.I):return m[0]
        url='url("data:image/svg+xml,'+quote(svg(c,True),safe='')+'") center / contain no-repeat'
        return 'content:"";display:inline-block;width:1em;height:1em;vertical-align:-.13em;background-color:currentColor;-webkit-mask:'+url+';mask:'+url
    return re.sub(r"""(?<![\w-])content\s*:\s*(['"])([^'"\n]+)\1""",replace,s)
pending=[p for p in home.rglob('*') if p.suffix in ('.tsx','.jsx','.css')]
pending += [app/f'{name}.{ext}' for name in ('page','layout') for ext in ('tsx','jsx')]
for d in app.glob('(*)'):
    if (d/'page.tsx').exists():pending.extend((d/'page.tsx',d/'layout.tsx'))
seen=set()
changes={}
while pending:
    p=pending.pop().resolve()
    if p in seen or not p.is_file() or src not in p.parents or 'admin' in p.relative_to(src).parts:continue
    seen.add(p)
    s=p.read_bytes().decode('utf8')
    if p.suffix=='.css':
        new=rewrite_css(s)
    else:
        for path in re.findall(r"""(?:\bfrom\s*|\bimport\s*\(?\s*)['"]((?:\.|@/)[^'"]+)['"]""",s):
            base=src/path[2:] if path.startswith('@/') else p.parent/path
            if path.endswith('.module.css'):pending.append(base)
            elif not base.suffix:
                pending.extend(Path(str(base)+ext) for ext in ('.tsx','.jsx','.ts','/index.tsx','/index.ts'))
            elif base.suffix in ('.tsx','.jsx','.ts'):pending.append(base)
        if p.suffix=='.ts':continue
        new=rewrite_js(s)
    if s!=new:
        print(p.relative_to(root), '+',new.count('<svg')-s.count('<svg')+new.count('-webkit-mask:url("data:image/svg+xml')-s.count('-webkit-mask:url("data:image/svg+xml'),'icons')
        changes[p]=new.encode()
    for i,line in enumerate(new.splitlines(),1):
        if re.search('[→←↑↓↗↖↘↙›‹➜]|&(?:rarr|larr|nearr);',line):
            print('Review remaining symbol',p.relative_to(root),i)
if check or not changes:
    print('Checked',len(seen),'files. No files written.')
    raise SystemExit(0)
backup=Path(tempfile.mkdtemp(prefix='exrna-icons-',dir=str(root.parent)))
for p in changes:
    dest=backup/p.relative_to(root)
    dest.parent.mkdir(exist_ok=True,parents=True)
    shutil.copy2(p,dest)
print('Backup',backup)
try:
    for p,data in changes.items():p.write_bytes(data)
except BaseException:
    for p in changes:shutil.copy2(backup/p.relative_to(root),p)
    raise
print('Updated',len(changes),'files.')
