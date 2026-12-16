"""Run from exRNA root. Never deploys. --check [URL] verifies request-time rendering."""
import argparse, json, re, shutil, tempfile, uuid
from pathlib import Path
from urllib.request import urlopen, Request
p=argparse.ArgumentParser()
p.add_argument('--check',nargs='?',const='http://localhost:8787')
args=p.parse_args()
if args.check:
    base=args.check.rstrip('/')
    markers=[]
    for path in ['/','/','/science','/company','/contact','/careers','/capabilities']:
        try:
            with urlopen(Request(base+path,headers={'Cache-Control':'no-cache'}),timeout=20) as res:
                raw=res.read()
                m=re.search(rb'<html\b[^>]*data-exrna-render="([a-f0-9-]+)"',raw)
                if res.status!=200 or not m or b'</html>' not in raw: raise ValueError('Incomplete HTML or SSR marker missing')
                markers.append(m[1])
                print(path,res.status,m[1].decode())
        except Exception as e:raise SystemExit(f'{path} failed: {e}. Check preview logs before deploying.')
    if markers[0]==markers[1]:raise SystemExit('Repeated HTML. Check caching and the preview URL.')
    print('SSR checks passed.')
    raise SystemExit
cfg=Path('next.config.ts')
layout=Path('src/app/layout.tsx')
if not all(x.is_file() for x in [cfg,layout,Path('package.json')]):p.error('Run from the exRNA project root.')
pkg=json.loads(Path('package.json').read_text())
deps={**pkg.get('dependencies',{}),**pkg.get('devDependencies',{})}
if not {'wrangler','@opennextjs/cloudflare'}<=deps.keys():p.error('Missing Wrangler or OpenNext.')
s=cfg.read_text()
if re.search(r"""output\s*:\s*['"]export""",s):p.error('Restore the original Next config first.')
s=re.sub(r'(?m)^[ \t]*(cacheComponents|partialPrefetching)\s*:\s*true,?[ \t]*\n','',s)
if re.search(r'(cacheComponents|partialPrefetching)\s*:\s*true',s):p.error('Unexpected config format.')
t=layout.read_text()
if 'data-exrna-render=' not in t:
    if re.search(r"""['"]use client['"]""",t) or 'next/server' in t:p.error('Custom root layout. No edits made.')
    t,n=re.subn(r'export default (?:async )?function RootLayout(\s*\([^)]*\)\s*\{)',r'export default async function RootLayout\1\n  await connection();',t)
    if n!=1 or t.count('<html ')!=1:p.error('Unexpected layout format. Nothing changed.')
    t='import { connection } from "next/server";\n'+t.replace('<html ','<html data-exrna-render={crypto.randomUUID()} ',1)
wc=Path('wrangler.jsonc')
oc=Path('open-next.config.ts')
for name in ['wrangler.json','wrangler.toml','open-next.config.js','open-next.config.mjs']:
    if Path(name).exists():p.error('Existing config '+name+' needs review. Nothing changed.')
w={'$schema':'node_modules/wrangler/config-schema.json','name':'exrna','main':'.open-next/worker.js','compatibility_date':'2026-01-01','compatibility_flags':['nodejs_compat','global_fetch_strictly_public'],'assets':{'directory':'.open-next/assets','binding':'ASSETS'},'services':[{'binding':'WORKER_SELF_REFERENCE','service':'exrna'}],'images':{'binding':'IMAGES'}}
files={cfg:s,layout:t,wc:json.dumps(w,indent=2)+'\n',oc:'import { defineCloudflareConfig } from "@opennextjs/cloudflare";\n\nexport default defineCloudflareConfig({});\n'}
def parse_jsonc(raw):
    # Match strings first so URLs and comment characters inside values survive.
    cleaned=re.sub(r'"(?:\\.|[^"\\])*"|//[^\r\n]*|/\*[\s\S]*?\*/',
                   lambda m:m[0] if m[0].startswith('"') else ' ',raw.lstrip('\ufeff'))
    cleaned=re.sub(r'"(?:\\.|[^"\\])*"|,(?=\s*[}\]])',
                   lambda m:'' if m[0]==',' else m[0],cleaned)
    def unique(pairs):
        obj=dict(pairs)
        if len(obj)!=len(pairs):raise ValueError('duplicate property')
        return obj
    return json.loads(cleaned,object_pairs_hook=unique)
if oc.exists():
    files.pop(oc)
    print('Keeping existing open-next.config.ts')
if wc.exists():
    raw=wc.read_text()
    try: old=parse_jsonc(raw)
    except ValueError as e:p.error(f'Invalid wrangler.jsonc: {e}. Nothing changed.')
    if not isinstance(old,dict):p.error('Expected a JSONC object.')
    import copy
    new=copy.deepcopy(old)
    def ensure(d,k,v,kind):
        result=d.setdefault(k,v)
        if not isinstance(result,kind):p.error('Unexpected type for '+k)
        return result
    name=ensure(new,'name','exrna',str)
    if name!='exrna':print('Attention: existing Worker name differs from exrna. Check before deploying.')
    main=ensure(new,'main',w['main'],str)
    if (main[2:] if main.startswith('./') else main)!='.open-next/worker.js':
        print('Keeping custom Worker entry point. Verify it forwards to .open-next/worker.js before deployment.')
    date=ensure(new,'compatibility_date',w['compatibility_date'],str)
    if date<'2024-09-23':new['compatibility_date']='2024-09-23'
    flags=ensure(new,'compatibility_flags',[],list)
    for flag in w['compatibility_flags']:
        if flag not in flags:flags.append(flag)
    assets=ensure(new,'assets',{},dict)
    if assets.get('directory','').rstrip('/') not in ('./.open-next/assets','.open-next/assets'):
        assets['directory']=w['assets']['directory']
    if assets.get('not_found_handling') in ('404-page','single-page-application'):
        assets.pop('not_found_handling')
    if assets.get('binding','ASSETS')!='ASSETS':p.error('Custom assets binding. Share its name to resolve the conflict.')
    assets['binding']='ASSETS'
    services=ensure(new,'services',[],list)
    if not any(x.get('binding')=='WORKER_SELF_REFERENCE' for x in services):
        services.append({'binding':'WORKER_SELF_REFERENCE','service':name})
    new.setdefault('images',w['images'])
    if new==old:files.pop(wc)
    else:
        print('Merging Wrangler settings. Original formatting and comments remain in the backup.')
        files[wc]=json.dumps(new,ensure_ascii=False,indent=2)+'\n'
changes={f:v for f,v in files.items() if not f.exists() or f.read_text()!=v}
if changes:
    backup=Path(tempfile.mkdtemp(prefix='exrna-ssr-',dir=Path.cwd().parent))
    print('Backup outside repository:',backup)
    for f in changes:
        if f.exists():
            (backup/f).parent.mkdir(parents=True,exist_ok=True)
            shutil.copy2(f,backup/f)
    done=[]
    try:
        for f,v in changes.items():
            done.append(f)
            f.write_text(v)
            print('Updated',f)
    except BaseException:
        for f in done:
            if (backup/f).exists():shutil.copy2(backup/f,f)
            elif f.exists():f.unlink()
        raise
print('Ready for OpenNext build. No deployment performed.')
