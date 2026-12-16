"""Run from the exRNA root after exrna_header_pills.py."""
from pathlib import Path
import shutil, tempfile

p=Path('src/components/Header.module.css')
if not p.is_file(): raise SystemExit('Run from the exRNA project root.')
css=p.read_bytes().decode('utf8')
if '/* Compact navy pills */' in css:
    print('Already installed.')
    raise SystemExit(0)
prefix,marker,block=css.partition('/* exRNA floating pills */')
if not marker: raise SystemExit('Install exrna_header_pills.py first.')
for old,new,count in [
    ('background-color: #fff;', 'background-color: var(--primary-bg);',2),
    ('.header.onLightBg { color: var(--primary-bg); }', '''/* Compact navy pills */
.header, .header.onLightBg, .header .navLink { color: #fff; }
.header .logoLight { opacity: 1; }
.header .logoDark { opacity: 0; }
.header .hamburgerIcon { filter: brightness(0) invert(1); }''',1),
    ('width: 132px;', 'width: 110px; padding: 0 14px 0 0;',1),
    ('height: 60px;', 'height: 48px;',2),
    ('width: 88px;', 'width: 96px;',1),
    ('height: 44px;', 'height: 48px;',1),
    ('inset: 8px 22px;', 'inset: 0 auto 0 0; padding: 0;',1),
    ('object-position: center;', 'object-position: left center;',1),
    ('width: 112px; height: 50px;', 'width: 98px; height: 44px; padding-right: 10px;',1),
    ('width: 76px; height: 38px; inset: 6px 18px;', 'width: 88px; height: 44px; inset: 0 auto 0 0;',1),
    ('width: 50px; height: 50px;', 'width: 44px; height: 44px;',1)
]:
    if block.count(old)!=count: raise SystemExit('Unexpected pill styles near '+old+'. No changes made.')
    block=block.replace(old,new)
backup=Path(tempfile.mkdtemp(dir='.',prefix='.compact-header-'))/p.name
shutil.copy2(p,backup)
with tempfile.NamedTemporaryFile(dir=p.parent,delete=False) as out:
    out.write((prefix+marker+block).encode())
tmp=Path(out.name)
shutil.copymode(p,tmp)
tmp.replace(p)
print('Updated header. Backup',backup)
