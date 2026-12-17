"""Restore the original pointer interaction after exrna_inside.py."""
from pathlib import Path
import shutil,tempfile
home=Path("src/components/home")
path=home/"WorkWave.tsx"
if not path.is_file():raise SystemExit("Run from the exRNA project root.")
s=path.read_text()
if "// Original pointer-driven particle split" in s:
    print("Hover already restored.")
    raise SystemExit
if not all(m in s for m in ('function interior(', 'const events=new AbortController()', 'let io:IntersectionObserver', 'const particles=', 'const detail=')):
    raise SystemExit("Expected the interior-image version of WorkWave.tsx. No files changed.")
start=s.index("    const events=new AbortController()")
end=s.index("    let io:IntersectionObserver",start)
s=s[:start]+'''    // Original pointer-driven particle split. Keep both layers mounted.
    let disposed=false, prepared=false, gathered=false, failed=false;
    let engine:{dispose():void}|undefined;
    const reveal=()=>{
      if(disposed || !prepared || !gathered)return;
      inner.style.opacity="1";
      inner.style.transform="translateY(0)";
    };
    const fallback=()=>{
      if(disposed)return;
      failed=true;
      canvas.style.opacity="0";
      inner.style.opacity="0";
      box.style.backgroundImage='url("'+src+'")';
    };
    const start=async()=>{
      const outer=new Image(), artImage=new Image();
      outer.src=src;
      artImage.src="/particles/"+name+"-inside.png";
      Promise.all([outer.decode(),artImage.decode()]).then(()=>{
        if(disposed || failed)return;
        interior(inner,outer,artImage,index);
        prepared=true;
        reveal();
      }).catch(()=>{ /* The particle layer remains interactive. */ });
      if(window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.ResizeObserver){
        fallback();return;
      }
      try {
        const {mountGatherCloud}=await import("./workWave");
        if(disposed)return;
        engine=mountGatherCloud(canvas,{
          src,index,alignToImage:true,autoMotion:true,clickBurst:false,
          maxPoints:320000,mobilePoints:165000,pointSize:2.15,maxDpr:1.65,
          hoverRadius:112,scatterStrength:76,gatherDuration:1.25,drift:.014,
          onGathered:()=>{gathered=true;reveal()},onError:fallback
        });
      }catch{fallback()}
    };
''' +s[end:]
s=s.replace('events.abort();io?.disconnect()', 'disposed=true;io?.disconnect()')
s=s.replace('opacity:0,transition:"opacity 350ms ease"', 'opacity:0,transform:"translateY(12px)",transition:"opacity 700ms ease, transform 700ms ease-out"')
s=s.replace('transition:"opacity 350ms ease"', 'opacity:1')
if 'events.' in s or 'tapped' in s or 'opacity 700ms' not in s:raise SystemExit('Unrecognized component version. Nothing changed.')
backup=Path(tempfile.mkdtemp(prefix="exrna-hover-",dir=Path.cwd().parent))/path.name
shutil.copy2(path,backup)
try:path.write_text(s)
except BaseException:
    shutil.copy2(backup,path)
    raise
print("Updated",path,"Backup",backup)
