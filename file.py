"""Run from the exRNA root after science_cns.py."""
from pathlib import Path
import re, shutil, tempfile
root=Path('src/app/science')
files=[root/n for n in ('ScienceCns.tsx','ScienceCns.module.css','neuralEngine.js')]
if not all(p.is_file() for p in files):
    raise SystemExit('Run from the project root after installing science_cns.py.')
tsx,css,js=[p.read_text(encoding='utf8') for p in files]
if 'float crest=' in js and 'styles.paragraphs' in tsx and 'justify-content: space-between' in css:
    print('Already updated.')
    raise SystemExit(0)
def sub(text,pattern,replacement):
    result,n=re.subn(pattern,replacement,text,flags=re.S)
    if n!=1: raise SystemExit('Unexpected CNS component version. No changes written.')
    return result
tsx=re.sub(r'\n[ \t]*<figcaption>.*?</figcaption>','',tsx,flags=re.S)
tsx=sub(tsx,r'        <p data-reveal="70">.*?</p>\s*<p data-reveal="120">.*?</p>',
    lambda m:'        <div className={styles.paragraphs}>\n'+'\n'.join('  '+line for line in m[0].splitlines())+'\n        </div>')
css=re.sub(r'\.figure figcaption\s*\{[^}]*\}\s*','',css)
css=sub(css,r'  margin-bottom: clamp\(1.2rem, 2vw, 2rem\);','''  margin: 0;
}
.section > div {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: clamp(1.25rem, 2.2vw, 2.5rem);
}
.paragraphs {
  width: 100%;''')
js=sub(js,r'autoMotion:false, gatherDuration:', 'autoMotion:true, drift:0.016, gatherDuration:')
js=sub(js,r'  float phase=uTime.*?  float gather=1\.-pow\(1\.-clamp\(uGather,0\.,1\.\),3\.\);','''  float gather=1.-pow(1.-clamp(uGather,0.,1.),3.);
  // A coherent wave travels along the strand. Keep the edges anchored.
  vec2 uv=vec2(p.x*uFit.x,p.y*uFit.y);
  float edge=1.-smoothstep(.83,1.,max(abs(uv.x),abs(uv.y)));
  float phase=4.3*p.x+2.1*p.y-2.05*uTime;
  float crest=sin(phase)+.3*sin(phase*1.63+.75*uTime);
  float amplitude=uDrift*edge*smoothstep(.5,1.,uGather)*(.95+.24*p.z);
  p.xy+=amplitude*(vec2(-.37,.93)*crest+vec2(.13,.07)*cos(phase));''')
js=sub(js,r'        two\("uAngles",[^;]+;', '        two("uAngles", 0, 0);')
backup=Path(tempfile.mkdtemp(prefix='exrna-cns-wave-'))
for p in files: shutil.copy2(p,backup/p.name)
print('Backup:',backup)
for p,s in zip(files,(tsx,css,js)): p.write_text(s,encoding='utf8')
print('Updated CNS layout and particle motion.')
