"""Apply a two-colour sidebar to the exRNA admin panel only."""
from pathlib import Path
from tempfile import mkdtemp, NamedTemporaryFile

paths = [Path(folder)/'admin.module.css' for folder in ('src/app/admin','app/admin')
         if (Path(folder)/'admin.module.css').is_file()]
if len(paths)!=1:
    raise SystemExit("Run from the exRNA project root containing the admin CSS module.")
path = paths[0]
old = path.read_bytes()
if b'/* exRNA sidebar colours v1 */' in old:
    print("Sidebar palette already applied.")
    raise SystemExit(0)
if not all(s in old for s in (b'.sidebar',b'.main',b'.brand',b'.account')):
    raise SystemExit("Unexpected admin styles. No files changed.")

styles = """
/* exRNA sidebar colours v1 */
.main .sidebar {
  background: #091e30;
  color: #fff;
}
.main .sidebar small,
.main .sidebar .brand span {
  color: #fff;
}
.main .sidebar .brand img {
  filter: brightness(0) invert(1);
}
.main .sidebar .account {
  border-color: #fff;
}
.main .sidebar a,
.main .sidebar button {
  background: #091e30;
  color: #fff;
  filter: none;
}
.main .sidebar button[aria-current],
.main .sidebar button:hover,
.main .sidebar a:not(.brand):hover {
  background: #fff;
  color: #091e30;
  filter: none;
}
.main .sidebar a:focus-visible,
.main .sidebar button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}
"""
backup = Path(mkdtemp(prefix='exrna-sidebar-',dir=str(Path.cwd().parent)))/path.name
backup.write_bytes(old)
print("Backup saved to",backup)
with NamedTemporaryFile(dir=path.parent,delete=False) as f:
    f.write(old+styles.encode())
tmp = Path(f.name)
tmp.chmod(path.stat().st_mode & 0o777)
tmp.replace(path)
print("Updated admin sidebar colours in",path)
