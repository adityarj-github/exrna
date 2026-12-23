"""Run after exrna_admin_ui.py from the Next.js root. Only changes admin CSS."""
import tempfile
from pathlib import Path

paths = [p for p in (Path('src/app/admin/admin.module.css'),Path('app/admin/admin.module.css')) if p.is_file()]
if len(paths)!=1:
    raise SystemExit("Run from the exRNA project root containing admin.module.css.")
path = paths[0]
tsx = path.with_name("PeopleAdmin.tsx").read_text(encoding="utf8")
if 'aria-label="Filter profiles"' not in tsx or 's.brand' not in tsx or '<Image' not in tsx.split('s.brand',1)[1].split('</a>',1)[0]:
    raise SystemExit("Expected the Researchers filter and sidebar logo from exrna_admin_ui.py. No changes made.")
old = path.read_bytes()
css = r"""
/* exRNA compact admin UI v1 */
.main .sidebar { padding: 1.2rem 1rem; gap: .35rem; }
.main .sidebar .brand { padding: 0 .4rem; }
.main .sidebar .brand img { width: 100px; height: auto; }
.main .sidebar small { padding: 0 .4rem; }
.main .sidebar nav { margin-top: 1.1rem; gap: .25rem; }
.main button { padding: .42rem .85rem; min-height: 34px; }
.main .toolbar button { padding: .25rem .55rem; }
.main .list .line button, .main .overview .line button { padding: .38rem .7rem; }
.main .sidebar button, .main .sidebar a:not(.brand) {
  padding: .55rem .65rem; gap: .55rem; border-radius: 8px;
}
.main .account button { padding: .35rem .5rem; }
.main .stats button { padding: 1.1rem; }
.main select[aria-label="Filter profiles"] {
  appearance: none;
  box-sizing: border-box;
  margin: 0;
  min-width: 9rem;
  min-height: 38px;
  padding: .45rem 2.35rem .45rem .9rem;
  border-radius: 8px;
  border: 1px solid #cbdcde;
  color: #103447;
  font-size: .92rem;
  font-weight: 600;
  line-height: 1.4;
  cursor: pointer;
  background: #fff url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 16 16'%3E%3Cpath d='M3 6l5 5 5-5' fill='none' stroke='%230a5558' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E") no-repeat right .8rem center;
}
.main select[aria-label="Filter profiles"]:hover {
  background-color: #f3fbfa;
  border-color: #599e99;
}
.main select[aria-label="Filter profiles"]:focus-visible {
  outline: 2px solid #087674;
  outline-offset: 2px;
}
.main select[aria-label="Filter profiles"] option { background: white; color: #103447; }
@supports (appearance: base-select) and selector(select::picker(select)) {
  .main select[aria-label="Filter profiles"],
  .main select[aria-label="Filter profiles"]::picker(select) { appearance: base-select; }
  .main select[aria-label="Filter profiles"]::picker-icon { display: none; }
  .main select[aria-label="Filter profiles"]::picker(select) {
    background: white; color: #103447; padding: 4px;
    border: 1px solid #cbdcde; border-radius: 8px;
    box-shadow: 0 6px 18px rgb(9 30 48 / 10%);
  }
  .main select[aria-label="Filter profiles"] option {
    padding: .5rem .55rem; border-radius: 5px; cursor: pointer; font-size: .92rem;
  }
  .main select[aria-label="Filter profiles"] option:checked { background: #e0f1ef; color: #0a4447; }
  .main select[aria-label="Filter profiles"] option:hover,
  .main select[aria-label="Filter profiles"] option:focus { background: #103447; color: white; }
}
@media (max-width: 900px) {
  .main .sidebar { padding: .65rem .75rem; }
  .main .sidebar .brand { padding: 0; }
  .main .sidebar .brand img { width: 70px; }
  .main .sidebar nav { margin: 0; gap: .1rem; }
  .main .sidebar button, .main .sidebar a:not(.brand) { padding: .4rem .35rem; gap: .2rem; }
}
@media (max-width: 580px) {
  .main .stats button { padding: .65rem .4rem; }
  .main select[aria-label="Filter profiles"] { min-width: 100%; font-size: 1rem; }
}
@media (max-width: 380px) {
  .main .sidebar .brand img { width: 60px; }
  .main .sidebar nav button { padding-inline: .15rem; }
}
@media (pointer: coarse) {
  .main button, .main select[aria-label="Filter profiles"] { min-height: 44px; }
}
@media (forced-colors: active) {
  .main select[aria-label="Filter profiles"] { appearance: auto; background-image: none; }
}
"""
if b'/* exRNA compact admin UI v1 */' in old:
    print("Compact admin styles already installed.")
else:
    backup = Path(tempfile.mkdtemp(prefix="exrna-compact-",dir=str(Path.cwd().parent)))/path.name
    backup.write_bytes(old)
    print("Backup saved to",backup)
    with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as f:
        f.write(old + css.encode())
    tmp = Path(f.name)
    tmp.chmod(path.stat().st_mode & 0o777)
    tmp.replace(path)
    print("Updated",path)
