"""Run from the exRNA project root after installing the homepage loader."""
from pathlib import Path
import tempfile,shutil,re
app=Path("src/app")
home=Path("src/components/home")
loader=app/"HomeLoader.tsx"
helix=home/"GatherHelix.tsx"
css=home/"hero.module.css"
page=app/"page.tsx"
if not all(f.is_file() for f in [loader,helix,css,page]):raise SystemExit("Run from the exRNA project root with HomeLoader installed.")
s,h,c=[f.read_text() for f in (loader,helix,css)]
if all('data-home-intro' in text for text in [s,h,c]):
    print('Already installed.')
    raise SystemExit
if not re.search(r'<HomeLoader\s*/>\s*<Hero\s*/>',page.read_text()):raise SystemExit('Unexpected homepage layout. No files changed.')
def replace(text,old,new):
    if text.count(old)!=1:raise SystemExit('Unexpected source near '+old[:42]+'. Nothing changed.')
    return text.replace(old,new)
a=s.index('    const observer = new MutationObserver(check);')
b=s.index('      const ready = () =>',a)
s=s[:a]+'''    // The loader waits for assets only. The hero starts after the overlay exits.
    const overlay = panel;
    let fallback = 0;
    function release() {
      if (!alive || overlay.dataset.homeIntro === "ready") return;
      window.clearTimeout(fallback);
      overlay.removeEventListener("animationend", onExit);
      overlay.dataset.homeIntro = "ready";
    }
    function onExit(event: AnimationEvent) {
      if (event.target === overlay && done) release();
    }
    function finish() {
      if (!alive || done) return;
      done = true;
      events.abort();
      window.clearTimeout(timer);
      overlay.addEventListener("animationend", onExit);
      overlay.dataset.done = "true";
      overlay.setAttribute("aria-hidden","true");
      if (reduced || getComputedStyle(overlay).display === "none") release();
      else fallback = window.setTimeout(release, 600);
    }
    function check() {
      if (loaded && fonts && decoded) finish();
    }
    const timer = window.setTimeout(finish, 8000);
    if (photo) {
'''+s[b:]
s=replace(s,'alive=false;clearTimeout(timer);observer.disconnect();events.abort();','''alive=false;clearTimeout(timer);clearTimeout(fallback);
      overlay.removeEventListener("animationend",onExit);events.abort();''')
s=replace(s,'className={styles.screen} ref={ref}', 'className={styles.screen} data-home-intro="waiting" ref={ref}')
h=replace(h,'''    const cloud = mountGatherCloud(canvas, host);
    return () => cloud.dispose();''','''    const loader = host.previousElementSibling;
    let cloud: ReturnType<typeof mountGatherCloud> | undefined;
    const observer = new MutationObserver(start);
    function start() {
      if (!canvas || !host || cloud || loader?.getAttribute("data-home-intro") === "waiting") return;
      observer.disconnect();
      try {
        cloud = mountGatherCloud(canvas, host);
      } catch (error) {
        host.querySelector("img")?.setAttribute("data-helix-ready","true");
        console.error("Hero particles unavailable",error);
      }
    }
    if (loader) observer.observe(loader,{attributes:true,attributeFilter:["data-home-intro"]});
    start();
    return () => { observer.disconnect(); cloud?.dispose(); };''')
c+='''
/* Pause every entrance from the first paint, including stagger delays. */
@media (scripting: enabled) and (prefers-reduced-motion: no-preference) {
  [data-home-intro="waiting"] + .hero,
  [data-home-intro="waiting"] + .hero * {
    animation-play-state: paused !important;
  }
}
'''
files={loader:s,helix:h,css:c}
backup=Path(tempfile.mkdtemp(prefix="exrna-hero-intro-",dir=Path.cwd().parent))
for file in files:shutil.copy2(file,backup/file.name)
try:
    for file,text in files.items():file.write_text(text)
except BaseException:
    for file in files:shutil.copy2(backup/file.name,file)
    raise
print("Hero sequence updated. Backup",backup)
