"""Tapping people: the triangle, no repeats, the cooldown, faces, missions about people, nobody gets abducted."""
import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
def ok(n,v,x=''): print('PASS' if v else 'FAIL',n,x)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    for n,w,h,md in (('d',1280,760,'vamp'),('m',390,780,'light')):
        c=b.new_context(viewport=dict(width=w,height=h)); p=c.new_page(); me(p); p.add_init_script(f"localStorage.setItem('vamp-mode','{md}');if(!localStorage.getItem('vamp-met'))localStorage.setItem('vamp-met',JSON.stringify({{rex:1,silver:1,dino:1,girl:1,king:1,fang:1,dreads:1}}))")
        p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); E=p.evaluate; W=p.wait_for_timeout
        p.on('response',lambda r:er.append('404 '+r.url) if r.status==404 and 'favicon' not in r.url else None)
        p.goto('http://localhost:8811/index.html#feed'); W(2500)
        quiet="()=>{VAMPCREW.TREES.forEach(t=>{t.when='x'});VAMPCREW.TALKS.length=0;VAMPCREW.test.time(13*60);VAMPCREW.test.clear()}"
        E(quiet); E("()=>{window.F=VAMPS.wants;VAMPS.wants=()=>false}"); W(800)
        E("()=>{window.A=VAMPCREW.test.enter('rex','pop',9e6);A.asked=true}"); W(3000); ok(n+' triangle is up',E("()=>A.cue")=='talk',E("()=>A.hit.getAttribute('aria-label')")); 
        for i in range(3): p.screenshot(path=f'/tmp/k{i}_{n}.png'); W(250)
        seen=[]
        def say():
            E("()=>{A.into=Date.now();VAMPCREW.test.poke(A)}"); W(250)
            for i in range(20):
                if E("()=>!!document.querySelector('.cw-say.done')"): break
                W(200)
            return E("()=>(document.querySelector('.cw-m p')||{}).textContent")
        def end():
            for i in range(12):
                if E("()=>!A.say"): return
                q=p.locator('.cw-a button')
                if q.count(): q.first.click(); W(1500)
                E("()=>A.next&&A.next()"); W(350)
        for k in range(9):
            t=say(); seen.append(t); end(); 
            if k==0:
                E("()=>{A.asked=true}") # keep a second person from walking in and taking the floor
                if E("()=>VAMPCREW.test.chatting()"): print('NOTE',n,'somebody else had the floor',E("()=>VAMPCREW.test.here()"))
                bye=say(); ok(n+' too soon: something short',bye in E("()=>[VAMPCREW.BYE.rex[0],...VAMPCREW.BYE_ALL[0]]"),bye); end(); ok(n+' no triangle while it cools down',E("()=>{A.cueAt=0;return new Promise(r=>setTimeout(()=>r(A.cue),700))}")=='')
            E("()=>{VAMPCREW.test.warm&&VAMPCREW.test.warm('rex')}")
        s=[x for x in seen if x in E("()=>VAMPCREW.SAYS.filter(q=>q[0]=='rex').map(q=>q[1])")]; ok(n+' no line twice',len(s)==len(set(s)) and len(s)>=4,[len(s),len(set(s))])
        # hearts and a level
        E("()=>{VAMPB.B.p.rex=23;VAMPB.add('rex',2)}"); W(350); ok(n+' + heart by the face',E("()=>!!document.querySelector('.lvp .ht')")); ok(n+' new face at a new level',E("()=>!!document.querySelector('.lvup .hs')&&VAMPB.level('rex')")==2); p.screenshot(path=f'/tmp/k3_{n}.png')
        # a mission to bring something back
        E("()=>{VAMPS.wants=F;VAMPS.S.side={on:{},done:{},last:0};VAMPS.act('side:good-cord')}"); W(1600); ok(n+' lands in side missions, with a number on the button',E("()=>[location.hash,document.querySelector('[data-n=jobs]').textContent].join()")=='#missions,1'); p.screenshot(path=f'/tmp/k4_{n}.png')
        E("()=>{VAMPCREW.test.clear()}"); W(700); E("()=>{window.A=VAMPCREW.test.enter('silver','pop',9e6)}"); W(3200); ok(n+' Don has the cord',E("()=>A.cue")=='job'); t=say(); ok(n+' hands it over','Gerald' in t,t[:50]); end(); W(500)
        E("()=>{location.hash='#studios'}"); g=E("()=>VAMPS.S.gems")
        for i in range(40):
            W(500)
            if E("()=>VAMPCREW.test.here().includes('rex')"): break
        W(4200); E("()=>{window.A=VAMPCREW.test.cast().find(q=>q.who=='rex')}"); ok(n+' Rex waits with a gem',E("()=>A.cue")=='gem'); p.screenshot(path=f'/tmp/k5_{n}.png'); t=say(); ok(n+' and pays',E("()=>VAMPS.S.gems")-g==20,t[:40]); end()
        # an invite
        E("()=>{VAMPCREW.test.clear();VAMPS.act('side:plus-one')}"); W(1800); p.get_by_role('button',name='WRITE THE INVITE').first.click(); W(400); p.fill('#inv-n','Tasha'); W(200); p.screenshot(path=f'/tmp/k6_{n}.png'); p.get_by_role('button',name='SEND IT').click(); W(400); p.locator('dialog .sh-c').click(); W(500); ok(n+' invite counts',E("()=>VAMPS.S.side.on['plus-one'].n")==1); W(1500)
        ok(n+' nobody gets taken',E("()=>!VAMPCREW.abduct&&!VAMPCREW.scoop&&!VAMPORB.grab&&!VAMPY.scoop"))
        E("()=>{location.hash='#staff'}"); W(1000); E("()=>VAMPCREW.test.clear()"); W(400); p.screenshot(path=f'/tmp/k7_{n}.png'); ok(n+' fits',E("()=>document.documentElement.scrollWidth-innerWidth")<=0); c.close()
    print(er)
