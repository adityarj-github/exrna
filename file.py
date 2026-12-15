"""Run from the exRNA project root."""
from pathlib import Path
import re, shutil, tempfile

path = Path("src/app/company/Company.module.css")
if not path.is_file():
    raise SystemExit("Run from the exRNA project root.")
source = path.read_bytes().decode("utf-8")
def unbox(match):
    return re.sub(r"(?m)^[ \t]*(?:background(?:-color)?|border(?:-radius)?|padding|box-shadow)\s*:[^;{}]*;[ \t]*\r?\n", "", match.group())
result, count = re.subn(r"(?m)^\.panel\s*\{[^{}]*\}", unbox, source)
if count != 1:
    raise SystemExit("Expected one .panel rule. No changes made.")
if result == source:
    print("Panel already unboxed.")
else:
    backup = Path(tempfile.mkdtemp(dir=".", prefix=".company-unbox-")) / path.name
    shutil.copy2(path, backup)
    with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as stream:
        stream.write(result.encode("utf-8"))
    temp = Path(stream.name)
    shutil.copymode(path, temp)
    temp.replace(path)
    print("Updated", path, "Backup", backup)
