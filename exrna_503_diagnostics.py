#!/usr/bin/env python3
"""Add private configuration diagnostics to exRNA admin v2, without changing its login rules."""
from pathlib import Path
import os,re,shutil,tempfile
path=Path("src/app/api/admin/researchers/route.ts")
if not path.is_file() or path.is_symlink():raise SystemExit("Run from the exRNA project root containing "+str(path))
raw=path.read_bytes()
src=raw.decode().replace("\r\n","\n")
if "EXRNA_CONFIG_FAILURE" in src:
    print("Already installed.")
    raise SystemExit
guard=r'''    if(!["local","live"].includes(mode)||(!local&&mode==="local")||key?.length!==64||digest?.length!==64||!cf.EXRNA_LOGIN)
      return reply({error:"Admin secrets or rate limiter missing. Check Worker setup."},503);'''
replacement=r'''    if(!["local","live"].includes(mode)||(!local&&mode==="local")||key?.length!==64||digest?.length!==64||!cf.EXRNA_LOGIN){
      const failures:string[]=[];
      if(!cf.EXRNA_ADMIN) failures.push("ADMIN_MISSING");
      else if(!local&&mode==="local") failures.push("ADMIN_LOCAL_ON_PRODUCTION");
      else if(!["local","live"].includes(mode)||key?.length!==64||digest?.length!==64)
        failures.push("ADMIN_BAD_FORMAT");
      if(!cf.EXRNA_LOGIN) failures.push("LOGIN_LIMITER_MISSING");
      console.error("EXRNA_CONFIG_FAILURE", failures.join(","));
      return reply({error:"Admin secrets or rate limiter missing. Check Worker setup."},503);
    }'''
if src.count(guard)!=1:raise SystemExit("The original admin v2 check was not found. No changes made.")
src=src.replace(guard,replacement)
if b'\r\n' in raw:src=src.replace('\n','\r\n')
backup=Path(tempfile.mkdtemp(prefix="exrna-503-",dir=Path.cwd().parent))/path.name
shutil.copy2(path,backup)
with tempfile.NamedTemporaryFile(dir=path.parent,delete=False) as out:out.write(src.encode())
try:
    shutil.copymode(path,out.name)
    if path.read_bytes()!=raw:raise SystemExit("File changed while patching. Stopped.")
    os.replace(out.name,path)
finally:
    if Path(out.name).exists():Path(out.name).unlink()
print("Backup:",backup)
print("Deploy the updated route to the Worker serving exrna.com. Open /admin and filter Worker logs for EXRNA_CONFIG_FAILURE.")
