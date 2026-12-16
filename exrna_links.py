"""Run from the exRNA project root. No network or deployment."""
from pathlib import Path
import re,shutil,tempfile,json
src=Path('src')
cfg=Path('next.config.ts')
if not cfg.is_file() or not (src/'components/SiteFooter.tsx').exists():
    raise SystemExit('Run from the exRNA root with src/ and next.config.ts.')
routes=['index','science','capabilities','company','careers','contact','privacy','terms','disclaimer']
dest={n:('/' if n=='index' else '/'+n) for n in routes}
for n,target in dest.items():
    if not (src/'app'/target.lstrip('/')/'page.tsx').exists():
        raise SystemExit('Missing route '+target+'. Nothing changed.')
changes={}
pattern=re.compile(r"""(?<=["'`])(?:https?://(?:www\.)?exrna\.com/|/|\./)?("""+'|'.join(routes)+r""")\.html(?=[?#"'`])""")
for f in sorted(src.rglob('*')):
    if f.suffix not in ('.ts','.tsx','.js','.jsx') or f.is_symlink():continue
    old=f.read_text()
    s=old.replace('href={`https://exrna.com/${label === "Home" ? "index" : label.toLowerCase()}.html`}', 'href={label === "Home" ? "/" : "/" + label.toLowerCase()}')
    s=pattern.sub(lambda m:dest[m[1]],s)
    s=s.replace('href="https://www.exrna.com"','href="/"')
    if s!=old:changes[f]=s
old=cfg.read_text()
if '/* exRNA legacy routes */' not in old:
    if re.search(r"""output\s*:\s*["']export""",old):raise SystemExit('Expected SSR config. No changes made.')
    rules=[{'source':'/'+n+'.html','destination':v,'permanent':True} for n,v in dest.items() if '/'+n+'.html' not in old]
    if rules:
        lines='\n'.join('      '+json.dumps(r)+',' for r in rules)
        marker='/* exRNA legacy routes */'
        existing=re.search(r'(?:async\s+)?redirects\s*\(\s*\)\s*\{\s*return\s*\[',old)
        if existing:
            i=existing.end()
            updated=old[:i]+'\n      '+marker+'\n'+lines+'\n'+old[i:]
        elif re.search(r'\bredirects\b',old):
            raise SystemExit('Custom redirects found. No changes made. Share next.config.ts to merge.')
        else:
            m=re.search(r'const\s+nextConfig\s*(?::\s*NextConfig\s*)?=\s*\{',old)
            if not m:raise SystemExit('Unrecognized Next config. No changes made.')
            i=m.end()
            updated=old[:i]+'\n  '+marker+'\n  async redirects() {\n    return [\n'+lines+'\n    ];\n  },'+old[i:]
        changes[cfg]=updated
if not changes:
    print('Already up to date.')
    raise SystemExit
backup=Path(tempfile.mkdtemp(prefix='exrna-links-',dir=Path.cwd().parent))
print('Backup:',backup)
for f in changes:
    (backup/f).parent.mkdir(exist_ok=True,parents=True)
    shutil.copy2(f,backup/f)
done=[]
try:
    for f,s in changes.items():
        done.append(f)
        f.write_text(s)
        print('Updated',f)
except BaseException:
    for f in done:shutil.copy2(backup/f,f)
    raise
print('Ready to rebuild. No deployment performed.')
