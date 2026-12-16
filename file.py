"""Run from the exRNA project root after researcher_layout.py."""
from pathlib import Path
import tempfile, shutil, re, sys

root = Path('src/components/researchers')
grid, css, component = [root/name for name in ('Researchers.module.css','ProfileDetails.module.css','ProfileDetails.tsx')]
for path in (grid,css,component):
    if not path.is_file(): sys.exit(f'Missing {path}. Run from the exRNA root.')
g,c,t = [p.read_text(encoding='utf8') for p in (grid,css,component)]
if '.rows' not in g or '.related' not in g or 'id="bibliography"' not in t:
    sys.exit('Expected the previous researcher layout. No changes made.')
if '/* Company profile grid */' not in g:
    g+="""
/* Company profile grid */
.related .rows, .section .rows { grid-template-columns: minmax(0, 1fr); }
@media (min-width: 1024px) {
  .section .rows {
    grid-template-columns: 1fr 1fr 1fr;
    column-gap: clamp(1.5rem, 3vw, 4rem);
    align-items: start;
  }
  .section .row { gap: clamp(.85rem, 1.25vw, 1.5rem); align-items: flex-start; }
  .section .copy p { min-height: 3em; }
}
"""
if '/* Publication year accordion */' not in c:
    c=re.sub(r'(?m)^\.history (?:details|summary|ol)\s*\{[^{}]*\}\s*','',c)
    c+="""
/* Publication year accordion */
.history details { margin: 0; background: transparent; }
.history details + details { border-top: 1px solid #cedcdf; }
.history summary {
  display: flex;
  align-items: center;
  gap: .45rem;
  cursor: pointer;
  padding: 1rem 0;
  font-weight: 700;
  list-style: none;
}
.history summary::-webkit-details-marker { display: none; }
.history summary::after {
  content: "";
  margin-left: auto;
  width: 1rem;
  height: 1rem;
  background:
    linear-gradient(currentColor,currentColor) center / 100% 2px no-repeat,
    linear-gradient(currentColor,currentColor) center / 2px 100% no-repeat;
}
.history details[open] > summary::after { background-size: 100% 2px, 0 0; }
.history summary:hover, .history details[open] > summary { color: #00616a; }
.history summary:focus-visible { outline: 2px solid #00616a; outline-offset: 2px; }
.history details ol { padding: 0 0 1.25rem 1.6rem; }
"""
new='<details name="research-publications" key={year}>'
if new not in t:
    t,n=re.subn(r'<details\s+key=\{year\}>',new,t)
    if n!=1: sys.exit('Unrecognized publication markup. No files changed.')
changes={p:v for p,v in [(grid,g),(css,c),(component,t)] if p.read_text(encoding='utf8')!=v}
if not changes:
    print('Already installed.')
    sys.exit(0)
backup=Path(tempfile.mkdtemp(dir='.',prefix='.research-grid-'))
for p in changes: shutil.copy2(p,backup/p.name)
try:
    for p,v in changes.items(): p.write_text(v,encoding='utf8')
except BaseException:
    for p in changes: shutil.copy2(backup/p.name,p)
    raise
print('Updated Company grid and publication accordion. Backup:',backup)
