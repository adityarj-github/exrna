"""Run from the exRNA project root. Requires the project's existing gsap dependency."""
from pathlib import Path
import re, shutil, tempfile
base = Path('src/components/home')
tsx = base/'ResearchPrinciples.tsx'
css = base/'ResearchPrinciples.module.css'
if not all(p.is_file() for p in (tsx,css)):
    raise SystemExit("Run from the exRNA project root. ResearchPrinciples files missing.")
s,c = (p.read_text(encoding='utf8') for p in (tsx,css))
marker = '/* exRNA principles replay */'
if marker in s and marker in c:
    print('Already applied.')
    raise SystemExit(0)
tag = re.search(r'<section\b[^>]*>',s)
fn = re.search(r'export\s+(?:default\s+)?function\s+ResearchPrinciples\s*\(\s*\)\s*\{',s)
if (not tag or not fn or marker in s+c or 'ref=' in tag[0]
    or not all('styles.'+x in s for x in ['section','heading','principle'])
    or not fn.end() < tag.start()):
    raise SystemExit('Unexpected ResearchPrinciples markup. No files changed.')
s=s[:tag.start()]+s[tag.start():].replace('<section','<section ref={principlesRoot}',1)
s=s[:fn.end()]+'''
  const principlesRoot = usePrinciplesRef<HTMLElement>(null);
  usePrinciplesEffect(() => {
    const root = principlesRoot.current;
    if (!root) return;
    principlesGsap.registerPlugin(PrinciplesTrigger);
    const media = principlesGsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const play = () => root.classList.add(styles.playPrinciples);
      const reset = () => root.classList.remove(styles.playPrinciples);
      const trigger = PrinciplesTrigger.create({
        trigger: root,
        start: "top bottom",
        end: "bottom top",
        onEnter: play,
        onEnterBack: play,
        onLeave: reset,
        onLeaveBack: reset,
      });
      if (trigger.isActive) play();
      return () => { trigger.kill(); reset(); };
    });
    return () => media.revert();
  }, []);
''' +s[fn.end():]
s=re.sub(r"""^\s*["']use client["'];?\s*""","",s)
s='''"use client";

'''+marker+'''
import { useEffect as usePrinciplesEffect, useRef as usePrinciplesRef } from "react";
import principlesGsap from "gsap";
import { ScrollTrigger as PrinciplesTrigger } from "gsap/ScrollTrigger";
'''+s
c+='\n\n'+marker+'''
@keyframes principlesFade {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes principlesRise {
  from { opacity: 0; translate: 0 18px; }
  to { opacity: 1; translate: 0 0; }
}
@media (prefers-reduced-motion: no-preference) {
  /* Fade the painted section, including its responsive background. */
  .section.playPrinciples {
    animation: principlesFade 650ms ease-out backwards;
  }
  .playPrinciples .eyebrow,
  .playPrinciples .heading,
  .playPrinciples .principle {
    animation: principlesRise 680ms cubic-bezier(.22,1,.36,1) backwards;
  }
  .playPrinciples .heading { animation-delay: 70ms; }
  .playPrinciples .principle { animation-delay: 140ms; }
  .playPrinciples .principle:nth-child(2) { animation-delay: 210ms; }
  .playPrinciples .principle:nth-child(3) { animation-delay: 280ms; }
  .playPrinciples .principle:nth-child(n+4) { animation-delay: 350ms; }
}
'''
backup=Path(tempfile.mkdtemp(prefix='exrna-principles-'))
for p in (tsx,css): shutil.copy2(p,backup/p.name)
print('Originals saved in',backup)
for p,data in [(tsx,s),(css,c)]: p.write_text(data,encoding='utf8')
print('Updated Research Principles.')
