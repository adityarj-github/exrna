from pathlib import Path
import shutil, tempfile
p = Path("src/components/home/ResearchCTA.module.css")
if not p.is_file():
    raise SystemExit("Run from the project root after installing add_research_cta.py.")
s = p.read_text()
if "/* CTA copy spacing */" in s:
    print("Already updated.")
    raise SystemExit(0)
for old,new in [
    (".section {\n  display: grid;", ".section {\n  background: #fff;\n  display: grid;"),
    (".title {\n  max-width: 22ch;\n  font-size: clamp(2rem, 2.65vw, 4rem);", """/* CTA copy spacing */
.copy {
  align-self: stretch;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 1.25rem;
  min-width: 0;
}
.title {
  font-size: clamp(1.8rem, 2.35vw, 3.5rem);"""),
    ("  text-wrap: balance;\n",""),
    ("margin-block: 1rem 1.65rem;", "margin-block: 0.65rem 0;")
]:
    if s.count(old)!=1:
        raise SystemExit("Unexpected CTA styles. No files changed.")
    s=s.replace(old,new)
backup=Path(tempfile.mkdtemp(prefix="exrna-cta-style-"))/p.name
shutil.copy2(p,backup)
p.write_text(s)
print("Updated",p,"Backup:",backup)
