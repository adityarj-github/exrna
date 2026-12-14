"""Run from the exRNA root with python3 reduce_research_h2.py."""
from pathlib import Path
import shutil
import tempfile

home = Path("src/components/home")
rules = """
/* Research desktop heading height */
@media (min-width: 900px) {
  .section .content .heading {
    min-height: 26cqw;
  }
}
"""
changes = {}
for name in ("CnsBiology", "MicrobialBiology"):
    path = home / (name + ".module.css")
    if not path.is_file():
        raise SystemExit(f"Missing {path}. Run from the exRNA root.")
    css = path.read_text(encoding="utf-8")
    if "/* Research desktop heading height */" in css:
        continue
    if ".headingSub" not in css or ".content" not in css:
        raise SystemExit(f"Unexpected styles in {path}")
    changes[path] = css.rstrip() + "\n" + rules
if not changes:
    print("Already applied.")
    raise SystemExit(0)
backup = Path(tempfile.mkdtemp(prefix='research-height-backup-', dir='.'))
for path, css in changes.items():
    shutil.copy2(path, backup / (path.name + '.bak'))
    tmp = backup / (path.name + '.tmp')
    tmp.write_text(css, encoding='utf-8')
    shutil.copymode(path, tmp)
written = []
try:
    for path in changes:
        (backup / (path.name + '.tmp')).replace(path)
        written.append(path)
except BaseException:
    for path in written:
        shutil.copy2(backup / (path.name + '.bak'), path)
    raise
print('Updated desktop heading heights. Backup folder:', backup)
