import sys; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
ph='phone' in sys.argv; T='p' if ph else 'd'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    c=b.new_context(viewport=dict(width=390,height=780) if ph else dict(width=1280,height=760),has_touch=ph,is_mobile=ph); p=c.new_page(); me(p); p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    p.goto('http://localhost:8811/index.html#feed'); p.wait_for_timeout(3200)
    p.evaluate("()=>{VAMPCREW.TREES.length=0;VAMPS.offer=()=>null;window.__p=VAMPCREW.test.talk('king','fang')}"); n=0; seen=False
    for i in range(70):
        p.wait_for_timeout(450)
        s=p.evaluate("()=>[document.querySelectorAll('.cw-say.duo').length,!!document.querySelector('.cw-say.asks')]")
        if (s[0]==2 and n<2 and i%4==0) or (s[1] and not seen):
            p.screenshot(path=f'/tmp/{T}_duo{n}.png'); n+=1
            if s[1]: 
                seen=True; p.evaluate("()=>document.querySelector('.cw-say.asks .cw-a button')?.click()"); p.wait_for_timeout(1900); p.screenshot(path=f'/tmp/{T}_duo9.png')
        if n>=3 and seen: break
    print(n,seen,er)
