import sys; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
AXE=open('/root/tools/node_modules/axe-core/axe.min.js').read()
def ok(n,v,x=''): print('PASS' if v else 'FAIL',n,x)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
    for n,w,h in(('d',1440,900),('m',390,844)):
        c=b.new_context(viewport=dict(width=w,height=h),has_touch=n=='m',bypass_csp=True); p=c.new_page(); me(p); E=p.evaluate; W=p.wait_for_timeout; errs=[]; p.on('pageerror',lambda e:errs.append(str(e)))
        p.goto('http://localhost:8811/index.html#news'); W(2500); E("VAMPS.S.side.last=Date.now();VAMPCREW.test.time(22*60);VAMPCREW.test.clear()")
        def press(q):
            bx=p.locator(q).first.bounding_box(); x=bx['x']+bx['width']*.4; y=bx['y']+bx['height']*.5
            p.touchscreen.tap(x,y) if n=='m' else p.mouse.click(x,y)
        p.click('.vampy'); p.wait_for_selector('.vsay:not([hidden]) .vcue',timeout=15000); W(600); p.locator('.vsay .vcue').click(); 
        p.wait_for_function("document.querySelector('.vsay:not([hidden]) .vcue.quiet')",timeout=15000); W(3200); ok(n+' song on',E("!!VAMPN.playing()"),E("[location.hash,document.querySelector('.vsay p').textContent]")); p.screenshot(path=f'/tmp/t_{n}_1.png')
        press('.wv-h.v'); W(300); ok(n+' wrong side says so','higher' in E("document.querySelector('.vsay p').textContent")); 
        press('.wv-h.l'); W(4500); t=E("document.querySelector('.vsay p').textContent"); ok(n+' moves to vamp','down here' in t or 'bottom half' in t,t); p.screenshot(path=f'/tmp/t_{n}_2.png')
        bx=p.locator('.wv-h.v').first.bounding_box(); X,Y=bx['x']+bx['width']*.7,bx['y']+bx['height']*.5; p.touchscreen.tap(X,Y) if n=='m' else p.mouse.click(X,Y); W(4500); t=E("document.querySelector('.vsay p').textContent"); ok(n+' wraps up','24' in t,t); p.screenshot(path=f'/tmp/t_{n}_3.png')
        for i in range(4): p.locator('.vsay .vcue').click(); W(3600)
        ok(n+' song off after',not E("!!VAMPN.playing()"),E("[location.hash,document.querySelector('.vsay .vcue').textContent]")); p.locator('.vsay .vcue').click(); W(3500)
        # side quest goes to quests
        E("VAMPS.S.side={on:{},done:{},last:0};location.hash='#feed'"); W(800); E("VAMPS.act('side:'+VAMPCREW.SIDE[0].id)"); W(1700); ok(n+' lands on quests',E("location.hash=='#missions'&&!!document.querySelector('[data-q].fresh')")); r=E("document.querySelector('[data-q].fresh').getBoundingClientRect().top"); ok(n+' in view',60<r<h-80,r); p.screenshot(path=f'/tmp/t_{n}_4.png')
        p.evaluate(AXE)
        for md in('vamp','light'):
            E("m=>VAMPT.mode(m)",md); 
            for pg in('news','feed','me','missions'):
                E("h=>{location.hash='#'+h;scrollTo(0,0)}",pg); W(1100); v=E("axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+': '+v.nodes.slice(0,3).map(n=>n.target+' '+(n.any[0]?n.any[0].message:'')).join(' | ').slice(0,300)))"); print(n,md,pg,v or 'ok',E("document.documentElement.scrollWidth-innerWidth")); 
                if md=='light' and pg in('news','feed'): 
                    if pg=='feed': E("const w=document.querySelector('.wv');w.scrollIntoView({block:'center'})"); p.locator('.wv-go.l').first.click(); W(600)
                    p.screenshot(path=f'/tmp/t_{n}_L{pg}.png')
        print(errs); c.close()
