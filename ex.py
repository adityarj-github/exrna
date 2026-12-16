"""Run from the exRNA root. No deployment or dependency changes."""
import argparse,json,re,subprocess,shutil
from pathlib import Path
p=argparse.ArgumentParser(description=__doc__)
p.add_argument('mode',choices=['worker','static','restore'],nargs='?',default='worker')
mode=p.parse_args().mode
cfg=Path('next.config.ts')
bak=Path('.exrna-next-config.bak')
wc=Path('wrangler.exrna-static.json')
assets=(json.dumps({'name':'exrna','compatibility_date':'2026-01-01','assets':{'directory':'./out','not_found_handling':'404-page'}},indent=2)+'\n').encode()
if not cfg.exists() or not Path('package.json').exists():p.error('Run from the exRNA project root.')
before=cfg.read_bytes()
original=bak.read_bytes() if bak.exists() else before
src=original.decode()
worker=re.sub(r'(?m)^[ \t]*(cacheComponents|partialPrefetching)\s*:\s*true,?[ \t]*\r?\n','',src)
anchor='const nextConfig: NextConfig = {'
static=worker.replace(anchor,anchor+'\n  output: "export",\n  images: { unoptimized: true },',1)
options={'restore':original,'worker':worker.encode(),'static':static.encode()}
if before not in options.values():p.error('Configuration edited since backup. Preserving your changes.')
if mode!='restore' and (worker==src or anchor not in worker):p.error('Unexpected Next config. Nothing changed.')
if mode=='static' and re.search(r'\b(images|output|distDir)\s*:',worker):p.error('Existing export or image options need review.')
if wc.exists() and wc.read_bytes()!=assets:p.error('Custom static configuration found. Nothing changed.')
if mode=='restore' and not bak.exists():p.error('No original backup found.')
if not bak.exists():shutil.copy2(cfg,bak)
prior=wc.exists()
try:
 cfg.write_bytes(options[mode])
 if mode=='static':
  subprocess.run(['npm','run','build'],check=True)
  if not Path('out/index.html').is_file():raise SystemExit('Missing out/index.html')
  large=[str(f) for f in Path('out').rglob('*') if f.is_file() and f.stat().st_size>25*1024*1024]
  if large:raise SystemExit('Oversized Cloudflare assets: '+', '.join(large))
  wc.write_bytes(assets)
  print('Preview: npx wrangler dev --config',wc)
 elif prior:wc.unlink()
except BaseException:
 cfg.write_bytes(before)
 if prior:wc.write_bytes(assets)
 elif wc.exists():wc.unlink()
 print('Restored previous configuration.')
 raise
if mode=='worker':print('Run: npx opennextjs-cloudflare build && npx opennextjs-cloudflare preview')
if mode=='restore':print('Original configuration restored.')
print('No deployment performed.')
