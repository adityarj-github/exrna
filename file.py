"""Add the capabilities introduction and shared contact section to /science."""
from pathlib import Path
import re, shutil, tempfile
base=Path("src/app/science")
page=base/"page.tsx"
home=Path("src/components/home")
cta=home/"ResearchCTA.tsx"
css=home/"ResearchCTA.module.css"
if not all(p.is_file() for p in (page,cta,css,Path("src/components/PageMotion.tsx"))):
    raise SystemExit("Run from the exRNA project root with the Science page and homepage ResearchCTA installed.")
s,t,c=[p.read_text(encoding="utf8") for p in (page,cta,css)]
def swap(text,old,new):
    if text.count(old)!=1:
        raise SystemExit(f"Unexpected component markup near {old[:42]}. No changes written.")
    return text.replace(old,new)

if "type ResearchCTAProps" not in t:
    t=swap(t,"export function ResearchCTA() {",'''type ResearchCTAProps = {
  heading?: string;
  description?: string;
  actions?: readonly { label: string; href: string }[];
};

export function ResearchCTA({ heading, description, actions }: ResearchCTAProps) {''')
    for prop,cls in [('heading','title'),('description','description')]:
        pattern=r'(className=\{styles\.'+cls+r'\}>)([^<{}]+)(</)'
        t,n=re.subn(pattern,lambda m:m[1]+'{'+prop+' ?? "'+m[2].strip().replace('"','\\"')+'"}'+m[3],t)
        if n!=1: raise SystemExit("Unexpected CTA content. No changes written.")
    match=re.search(r'(<Reveal[^>]*className=\{styles.actions\}>)(.*?)(</Reveal>)',t,re.S)
    if not match or '<a ' not in match[2]: raise SystemExit("Unexpected homepage buttons. No edits made.")
    original='\n'.join('    '+line for line in match[2].splitlines() if line.strip())
    t=t[:match.start()]+'''<Reveal delay={120} className={actions ? styles.customActions : styles.actions}>
          {actions ? actions.map(({ href, label }, index) => (
            <a key={href} href={href} className={index === 0 ? styles.primary : undefined}>
              {label}
            </a>
          )) : (
            <>
'''+original+'''
            </>
          )}
        </Reveal>'''+t[match.end():]
if '.customActions {' not in c:
    c+='''

.customActions {
  composes: actions;
}

@media (max-width: 540px) {
  .customActions a { grid-column: 1 / -1; }
}
'''
if '<ScienceCapabilities />' not in s:
    if 'ResearchCTA' in s or 'ScienceCapabilities' in s:
        raise SystemExit("Existing Science CTA found. No changes written.")
    s=swap(s,'<ScienceMicrobial />','''<ScienceMicrobial />
      <ScienceCapabilities />
      <ResearchCTA
        heading="Questions about the research"
        description="If you are a researcher, prospective collaborator or student with a question about our areas of work, we are glad to hear from you."
        actions={[
          { label: "Email us", href: "mailto:admin@exrna.com" },
          { label: "Contact details", href: "https://exrna.com/contact.html" },
        ]}
      />''')
    i=s.index("import ")
    s=s[:i]+'''import { ResearchCTA } from "@/components/home/ResearchCTA";
import { ScienceCapabilities } from "./ScienceCapabilities";
'''+s[i:]
component='''import { PageMotion } from "@/components/PageMotion";
import styles from "./ScienceCapabilities.module.css";

export function ScienceCapabilities() {
  return (
    <section className={styles.section} aria-labelledby="science-capabilities">
      <PageMotion>
        <h2 id="science-capabilities" data-reveal="0">How this work is carried out</h2>
        <p data-reveal="70">
          Research questions only become useful when there is a way to answer them carefully.
          Our capabilities page describes the kinds of work we are set up to do, including
          computational analysis, molecular characterization, cell-based research,
          research-stage evaluation, and the documentation that holds them together.
        </p>
        <div data-reveal="120">
          <a href="https://exrna.com/capabilities.html">See our capabilities</a>
        </div>
      </PageMotion>
    </section>
  );
}
'''
styles='''.section {
  padding: clamp(3rem, 5vw, 6rem) var(--gutter) 0;
  background: white;
  color: var(--primary-bg);
}
.section h2 {
  font-size: clamp(1.65rem, 2.65vw, 3.25rem);
  line-height: 1.12;
  letter-spacing: -.04em;
  margin-bottom: clamp(1.2rem, 2vw, 2rem);
}
.section p {
  font-size: clamp(1rem, 1.17vw, 1.32rem);
  line-height: 1.68;
  margin-bottom: 1.65rem;
}
.section a {
  display: inline-flex;
  align-items: center;
  min-height: 46px;
  border-radius: 999px;
  padding: .75rem 1.5rem;
  font-size: .95rem;
  font-weight: 600;
  background: var(--primary-bg);
  color: white;
  transition: background-color .2s, color .2s;
}
.section a:hover {
  background: var(--primary);
  color: var(--primary-bg);
}
.section a:focus-visible { outline: 3px solid #007673; outline-offset: 3px; }
'''
changes={}
for p,data in [(base/"ScienceCapabilities.tsx",component),(base/"ScienceCapabilities.module.css",styles),(css,c),(cta,t),(page,s)]:
    if p.exists():
        if p.read_text(encoding='utf8')==data: continue
        if p not in (page,cta,css): raise SystemExit(f"Custom file at {p}. No changes made.")
    changes[p]=data
if not changes:
    print("Already installed.")
    raise SystemExit(0)
backup=Path(tempfile.mkdtemp(prefix="science-contact-"))
for p in changes:
    if p.exists(): shutil.copy2(p,backup/p.name)
print("Backup:",backup)
for p,data in changes.items():
    p.write_text(data,encoding="utf8")
    print("Updated",p)
