import sys; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
AXE=open([x for x in __import__('glob').glob('/root/tools/node_modules/axe-core/axe.min.js')][0]).read()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    for name,vw,mode,rm in [('dk',1280,'vamp',0),('li',1280,'light',0),('ph',390,'light',0),('calm',1280,'vamp',1)]:
        c=b.new_context(viewport=dict(width=vw,height=780),reduced_motion='reduce' if rm else 'no-preference',has_touch=vw<700,is_mobile=vw<700,bypass_csp=True); p=c.new_page(); me(p)
        p.add_init_script(f"localStorage.setItem('vamp-mode','{mode}')")
        p.on('pageerror',lambda e:er.append(name+str(e)+(e.stack or '')[:300]))
        p.goto('http://localhost:8811/index.html#missions'); p.wait_for_timeout(3000)
        p.evaluate("()=>{const l=document.querySelectorAll('.qb button'); l[l.length-1].click()}")
        ok=0
        for i in range(30):
            p.wait_for_timeout(500)
            if p.evaluate("()=>!!document.querySelector('.cw-say.asks .cw-a')"): ok=1; break
        p.wait_for_timeout(900); p.screenshot(path=f'/tmp/x_{name}.png')
        p.evaluate(AXE); r=p.evaluate("()=>axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.length+' '+v.nodes[0].target+' '+(v.nodes[0].any[0]?v.nodes[0].any[0].message:'').slice(0,160)))")
        print(name,ok,r, p.evaluate("()=>document.documentElement.scrollWidth-innerWidth"))
        c.close()
    # front desk with new girl
    c=b.new_context(viewport=dict(width=1280,height=780)); p=c.new_page(); p.goto('http://localhost:8811/index.html'); p.wait_for_timeout(6000); p.screenshot(path='/tmp/x_desk.png'); c.close()
    c=b.new_context(viewport=dict(width=1280,height=780)); p=c.new_page(); me(p); p.goto('http://localhost:8811/index.html#staff'); p.wait_for_timeout(2500); p.screenshot(path='/tmp/x_staff.png')
    print(er)
