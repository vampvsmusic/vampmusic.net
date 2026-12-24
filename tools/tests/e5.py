import sys,time; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    c=b.new_context(viewport=dict(width=1280,height=760)); p=c.new_page(); me(p); p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    p.goto('http://localhost:8811/index.html#feed'); p.wait_for_timeout(3000)
    p.evaluate("()=>{VAMPCREW.TREES.length=0;const w=Object.keys(VAMPCREW.present())[0];window.__a=VAMPCREW.test.enter(w,'pop',60000)}"); p.wait_for_timeout(3500)
    a=p.evaluate("()=>VAMPORB.at().slice(0,2)"); t=p.evaluate("()=>{const r=__a.hit.getBoundingClientRect();return [r.left+r.width/2,r.top+40]}"); print(a,t)
    p.mouse.move(*a); p.mouse.down()
    for i in range(1,15): p.mouse.move(a[0]+(t[0]-a[0])*i/14,a[1]+(t[1]-a[1])*i/14); p.wait_for_timeout(20)
    p.wait_for_timeout(300); p.mouse.move(t[0]+1,t[1]); p.mouse.up(); p.wait_for_timeout(1800); print('drop',p.evaluate("()=>[VAMPORB.mode(),!!__a.spin]")); p.screenshot(path='/tmp/ab0.png'); p.wait_for_timeout(1500); p.screenshot(path='/tmp/ab1.png'); p.wait_for_timeout(9000); print(p.evaluate("()=>[VAMPORB.mode(),VAMPORB.at()[0]]"))
    # promotion
    p.goto('http://localhost:8811/index.html#missions'); p.reload(); p.wait_for_timeout(2500)
    print(p.evaluate("()=>{const K=VAMPCREW,S=VAMPS.S;const q=K.SIDE.filter(x=>K.CAST[x.to]&&!x.ch&&K.CAST[x.from]).slice(0,2);S.side.count=1;S.side.on[q[0].id]={n:q[0].goal,seen:{}};const c=VAMPS.claimFor(q[0].to);c&&c.done();return [!!c,VAMPS.job()]}"))
    for i in range(40):
        p.wait_for_timeout(1000)
        if p.evaluate("()=>[...document.querySelectorAll('.cw-say')].some(e=>/coffee now/.test(e.innerText))"): break
    p.wait_for_timeout(1500); p.screenshot(path='/tmp/pr.png'); print(i, p.evaluate("()=>[document.querySelector('[data-jobname]').textContent,[...document.querySelectorAll('.chipb')].map(e=>e.textContent)]"))
    p.wait_for_timeout(200)
    p.goto('http://localhost:8811/index.html#dialogue'); p.wait_for_timeout(2500); print(p.evaluate("()=>document.querySelectorAll('main select option').length"),er)
