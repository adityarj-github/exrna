"""Run from the exRNA project root. Use --check to inspect localhost:3000."""
from pathlib import Path
import re, shutil, sys, tempfile
from urllib.request import urlopen

credit = """<!--
  Developer: Daya Shankar
  LinkedIn: https://linkedin.com/in/dayashanknar
  Instagram: https://instagram.com/dayashank_ar
-->"""
if '--check' in sys.argv:
    with urlopen('http://localhost:3000/', timeout=30) as response:
        html = response.read().decode('utf-8')
    if credit not in html.replace('\r\n','\n'):
        sys.exit('Comment missing from localhost. Check the running project and restart Next.js.')
    print('Verified in page source:')
    print(credit)
    sys.exit()

layout = next((Path(p) for p in ('src/app/layout.tsx','app/layout.tsx') if Path(p).is_file()),None)
if not layout:
    sys.exit('Run from the exRNA project root containing src/app/layout.tsx or app/layout.tsx.')
source = layout.read_text(encoding='utf-8')
if 'id="exrna-developer-credit"' in source:
    print('Credit already installed.')
    sys.exit()
old = 'Daya Shankar | https://linkedin.com/in/dayashanknar'
new = old + ' | https://instagram.com/dayashank_ar'
content = source.replace('content="'+old+'"','content="'+new+'"')
content = re.sub(r'^// Developer: '+re.escape(old)+r'$', '// Developer: '+new,content,flags=re.M)
# A template is inert and keeps a literal comment in server-rendered HTML.
tag = '<template id="exrna-developer-credit" dangerouslySetInnerHTML={{ __html: `\n'+credit+'\n` }} />'
head = re.search(r'<head\s*>',content)
if head:
    pos=head.end()
    content=content[:pos]+'\n        '+tag+content[pos:]
else:
    body=re.search(r'<body\b',content)
    if not body or re.search(r'<head\b',content):
        sys.exit('Unexpected layout markup. No files changed.')
    content=content[:body.start()]+'<head>\n        '+tag+'\n      </head>\n      '+content[body.start():]
backup=Path(tempfile.mkdtemp(prefix='.exrna-credit-',dir='.'))/'layout.tsx.bak'
shutil.copy2(layout,backup)
with tempfile.NamedTemporaryFile(dir=layout.parent, delete=False,mode='w',encoding='utf-8') as f:
    f.write(content)
temp=Path(f.name)
shutil.copymode(layout,temp)
temp.replace(layout)
print('Updated',layout,'Backup',backup)
