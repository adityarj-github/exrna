"""Run from the exRNA root. Uses the existing 2:1 light logo."""
from pathlib import Path
import shutil,tempfile,re
root=Path('src/app')
f=root/'HomeLoader.tsx'
g=root/'HomeLoader.module.css'
if not f.exists() or not g.exists():raise SystemExit('Missing homepage loader.')
s=f.read_text()
c=g.read_text()
if 'const logoRays =' in s:print('Already installed.');raise SystemExit
if 'function LogoProgress()' not in s or 'export default function HomeLoader()' not in s:raise SystemExit('Requires the logo loader. Nothing changed.')
component='''// Coordinates measured on the 480 x 240 exRNA light wordmark.
const logoRays = [
  [87.5,175.7,70.6,202.6], [74.3,163.5,51.8,185.5],
  [64.9,146.7,37.8,162.7], [60.3,128.6,29.5,134.3],
  [61.4,109.4,29.9,106.9], [67.6,92.2,39.3,77.3],
  [77.8,77.4,55.1,54.9], [92.5,65.3,74.9,38.6],
  [109.4,57.8,101.3,26.9], [128,55.7,127.5,23.7],
  [146,57.8,153.5,27.1], [162.7,66,176.5,37.5],
  [177.3,79,200,56.6], [186.9,94,215.2,79.5]
] as const;

function LogoProgress() {
  return <div className={styles.logo}>
    <div className={styles.wordmark} />
    <svg viewBox="0 0 480 240" className={styles.rays} aria-hidden="true">
      {logoRays.map(([x,y,u,v],i) => (
        <g key={i}>
          <circle className={styles.seed} cx={x} cy={y} r="7.8"
            style={{animationDelay: (i*82)+"ms"}} />
          <line className={styles.connector} x1={x} y1={y} x2={u} y2={v}
            pathLength="1" style={{animationDelay: (i*82+72)+"ms"}} />
          <circle className={styles.tip} cx={u} cy={v} r="7.8"
            style={{animationDelay: (i*82+155)+"ms"}} />
        </g>
      ))}
    </svg>
  </div>;
}

'''
s=s[:s.index('import styles from')]+s[s.index('import styles from'):].split(';',1)[0]+';\n\n'+component+s[s.index('export default function HomeLoader()'):]
c=re.sub(r'\.logo\s*\{[^}]*\}', '',c)
c+="""
.mark .logo { position:relative; width:100%; aspect-ratio:2/1; }
.wordmark,.rays { position:absolute; inset:0; width:100%; height:100%; }
.wordmark {
  background:url("/exrna-logo-light.png") center / 100% 100% no-repeat;
  clip-path:polygon(21% 42%,100% 42%,100% 100%,20% 100%,20% 80%,21% 80%);
}
.rays { fill:#f7f6f2; overflow:visible; }
.connector { stroke:#f7f6f2; stroke-width:2.65; stroke-dasharray:.22 .08 .4 .08 .22 1; }
"""
component=re.sub(r' style=\{\{animationDelay:.*?\}\}', '',component)
s=re.sub(r' style=\{\{animationDelay:.*?\}\}', '',s)
c=c+"""
@media (prefers-reduced-motion:reduce) {
  .rays {display:none}
  .wordmark {clip-path:none}
}
@media (prefers-reduced-motion:no-preference) {
  .screen[data-done="true"] .rays * { animation:none !important; }
"""
frames=[]
for i in range(14):
    for kind,offset in [('seed',1),('connector',4.4),('tip',8.4)]:
        start=i*3.9+offset
        name=kind+str(i)
        c+=f'  .rays g:nth-child({i+1}) .{kind} {{animation:{name} 2.1s linear infinite both;}}\n'
        if kind=='connector':
            states=f"""0%,{start:.2f}% {{ stroke-dashoffset:1; opacity:0 }}
  {start+.5:.2f}% {{opacity:1}}
  {start+6:.2f}%,81% {{stroke-dashoffset:0; opacity:1}}
  91%,100% {{opacity:0;stroke-dashoffset:0}}"""
        else:
            states=f"""0%,{start:.2f}% {{transform:translateY(10px) scale(.12);opacity:0}}
  {start+7:.2f}% {{transform:translateY(-1.5px) scale(1.1);opacity:1}}
  {start+12:.2f}%,81% {{transform:translateY(0) scale(1);opacity:1}}
  91%,100% {{transform:scale(.65);opacity:0}}"""
        frames.append('@keyframes '+name+' {\n  '+states+'\n}')
c+='}\n.seed,.tip {transform-box:fill-box;transform-origin:center}\n'+'\n'.join(frames)+'\n'
backup=Path(tempfile.mkdtemp(prefix='exrna-logo-motion-',dir=Path.cwd().parent))
for path in (f,g):shutil.copy2(path,backup/path.name)
try:
    f.write_text(s)
    g.write_text(c)
except BaseException:
    for path in (f,g):shutil.copy2(backup/path.name,path)
    raise
print('Updated loader. Backup',backup)
