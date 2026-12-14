"""Run python3 update_principles.py from the exRNA project root."""
from pathlib import Path
import re
import shutil
import tempfile

home = Path("src/components/home")
tsx = home / "ResearchPrinciples.tsx"
css = home / "ResearchPrinciples.module.css"
required = [tsx, css, Path("public/pricincipleD.png"), Path("public/pricincipleM.png")]
missing = [str(p) for p in required if not p.is_file()]
if missing:
    raise SystemExit("Missing files: " + ", ".join(missing))

code = tsx.read_text(encoding="utf-8")
sheet = css.read_text(encoding="utf-8")
marker = "/* Responsive research principles background */"
if marker in sheet and "styles.imageFrame" not in code:
    print("Already installed.")
    raise SystemExit(0)

def replace_once(pattern, replacement, source):
    result, count = re.subn(pattern, replacement, source, flags=re.S)
    if count != 1:
        raise SystemExit("Unexpected ResearchPrinciples source. No files changed.")
    return result

code = replace_once(r"""import Image from ["']next/image["'];?\s*""", "", code)
code = replace_once(r'\s*<div className=\{styles.imageFrame\}>\s*<Image\b[^>]+/>\s*</div>', "", code)
sheet = replace_once(r'\.imageFrame\s*\{[^}]*\}\s*\.image\s*\{[^}]*\}\s*@media\s*\(max-width:\s*899px\)\s*\{(?:[^{}]|\{[^{}]*\})*\}', '', sheet)
style = """
.section {
  position: relative;
  isolation: isolate;
  width: 100%;
  box-sizing: border-box;
  background-color: #e5f4fa;
  color: #081a2b;
  padding: clamp(4rem, 9vh, 7rem) var(--gutter);
  min-height: 43vw;
  display: grid;
  align-items: center;
}

.section::before {
  content: "";
  position: absolute;
  z-index: -1;
  pointer-events: none;
  inset: 50% 0 auto;
  transform: translateY(-50%);
  margin: auto;
  width: 100%;
  aspect-ratio: 21 / 9;
  height: auto;
  max-height: 100%;
  background: url("/pricincipleD.png") center / contain no-repeat;
  mask-image: linear-gradient(transparent, black 10%, black 90%, transparent);
}

.layout { width: 100%; min-width: 0; }
.content { width: 54%; max-width: 760px; }

@media (max-width: 899px) {
  .section {
    padding-top: calc(69vw + 1rem);
    padding-bottom: 3rem;
    align-items: start;
  }
  .section::before {
    inset: 0 0 auto;
    transform: none;
    margin: 0;
    aspect-ratio: 9 / 16;
    background: url("/pricincipleM.png") top center / 100% auto no-repeat;
    mask-image: linear-gradient(black 45%, transparent 98%);
  }
  .content { width: 100%; max-width: none; }
}
"""
sheet = replace_once(r'\.section\s*\{[^}]*\}\s*\.layout\s*\{[^}]*\}\s*\.content\s*\{[^}]*\}',marker + style,sheet)
changes = {tsx:code, css:sheet}
backup = Path(tempfile.mkdtemp(prefix="principles-backup-", dir="."))
for path, content in changes.items():
    shutil.copy2(path, backup / (path.name + ".bak"))
    tmp = backup / (path.name + ".tmp")
    tmp.write_text(content, encoding="utf-8")
    shutil.copymode(path, tmp)
written = []
try:
    for path in changes:
        (backup / (path.name + ".tmp")).replace(path)
        written.append(path)
except BaseException:
    for path in written:
        shutil.copy2(backup / (path.name + ".bak"), path)
    raise
print("Updated Research Principles. Backups in", backup)
