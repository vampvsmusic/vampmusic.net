"""The talks: ??? until they tell you, two answers, points, the writing page."""
import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
def ok(n,v,x=''): print('PASS' if v else 'FAIL',n,x)
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    for n,w,h,md in (('d',1280,760,'vamp'),('m',390,780,'light')):
        c=b.new_context(viewport=dict(width=w,height=h)); p=c.new_page(); me(p); p.add_init_script(f"localStorage.setItem('vamp-mode','{md}')"); p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); E=p.evaluate; W=p.wait_for_timeout
        def until(js,t=20000): p.wait_for_function(js,timeout=t)
        def ans(txt):
            for i in range(14):
                q=p.locator('.cw-a button',has_text=txt)
                if q.count(): q.first.click(); return
                if E("()=>!!document.querySelector('.cw-say.done .cw-n')"): p.locator('.cw-say .cw-n').first.click(force=True)
                W(400)
            print('   no answer',txt)
        p.goto('http://localhost:8811/index.html#feed'); W(2500); E("()=>{VAMPS.S.side.last=Date.now();VAMPCREW.TREES.forEach(t=>{t.when='x'});VAMPCREW.test.time(13*60);VAMPCREW.test.clear()}"); W(700)
        E("()=>{window.A=VAMPCREW.test.enter('silver','pop',9e5)}"); W(3000); E("()=>{A.into=Date.now();VAMPCREW.test.poke(A)}"); 
        until("document.querySelectorAll('.cw-a button').length"); W(300)
        ok(n+' starts as ???',E("()=>document.querySelector('.cw-nm').textContent.trim()")=='???'); ok(n+' two answers',p.locator('.cw-a button').count()==2,E("()=>[...document.querySelectorAll('.cw-a button')].map(e=>e.textContent)")); p.screenshot(path=f'/tmp/f1_{n}1.png')
        p0=E("()=>VAMPB.pts('silver')"); ans('Sup.'); W(700); p.screenshot(path=f'/tmp/f1_{n}2.png'); ans("Who's Iggy?"); ok(n+' two right answers = +4',E("()=>VAMPB.pts('silver')")-p0==4,E("()=>VAMPB.pts('silver')")-p0)
        for i in range(30):
            if E("()=>VAMPCREW.met('silver')"): break
            if E("()=>!!document.querySelector('.cw-say.done .cw-n')"): p.locator('.cw-say .cw-n').first.click(force=True)
            W(400)
        W(300); ok(n+' tells you his name',E("()=>[document.querySelector('.cw-nm').textContent.trim(),VAMPCREW.CAST.silver.role].join()")=='DON,engineer'); p.screenshot(path=f'/tmp/f1_{n}3.png')
        # the wrong way with somebody else
        E("()=>{VAMPCREW.test.clear()}"); W(700); E("()=>{window.A=VAMPCREW.test.enter('rex','pop',9e5)}"); W(3000); p0=E("()=>VAMPB.pts('rex')"); E("()=>{A.into=Date.now();VAMPCREW.test.poke(A)}"); until("document.querySelectorAll('.cw-a button').length"); ans("Who's asking?"); ans("strangers"); W(4500)
        ok(n+' wrong way: still ???, -1 each',E("()=>VAMPCREW.CAST.rex.name")=='???',E("()=>VAMPB.pts('rex')")-p0)
        # old talks: never more than two
        r=E("""async()=>{const T=VAMPCREW.test;let mx=0,k=0;VAMPCREW.meet('rex');for(const t of VAMPCREW.TREES)for(const q of Object.values(t.nodes))if(q.pick){T.speak(A,q.say,()=>{},{pick:q.pick,solo:true});await new Promise(r=>setTimeout(r,5));A.next&&A.next();mx=Math.max(mx,A.say.querySelectorAll('.cw-a button').length);k++}return [k,mx]}"""); ok(n+' two answers everywhere',r[1]==2,r)
        E("()=>{VAMPCREW.test.clear();location.hash='#staff'}"); W(1200); p.screenshot(path=f'/tmp/f1_{n}4.png')
        # the writing page
        E("()=>{location.hash='#write'}"); W(1200); E("()=>VAMPCREW.test.clear()"); W(300); p.locator('.wr-g button',has_text='First time').nth(1).click(); W(500); p.screenshot(path=f'/tmp/f2_{n}1.png'); ok(n+' fits',E("()=>document.documentElement.scrollWidth-innerWidth")<=0)
        p.locator('.wr-g button',has_text='+ write').nth(5).click(); W(500); t=p.locator('#wr-t'); v=t.input_value(); ok(n+' template reads clean',E("()=>document.querySelectorAll('.wr-e li').length")==0,v[:60].replace('\n',' | '))
        t.fill(v.replace('What they say first.','You hear that?').replace('Untitled','The hum')+'\nBA\nDon: hey\nnonsense'); W(900); ok(n+' explains mistakes',E("()=>document.querySelectorAll('.wr-e li').length")==2,E("()=>[...document.querySelectorAll('.wr-e li')].map(e=>e.textContent)"))
        t.fill(v.replace('What they say first.','You hear that?').replace('Untitled','The hum')); W(900); p.get_by_role('button',name='WATCH IT').click(); W(4500); ok(n+' plays it','You hear that?' in E("()=>(document.querySelector('.cw-say')||{}).innerText||''")); p.screenshot(path=f'/tmp/f2_{n}2.png')
        p.reload(); W(2500); ok(n+' kept after reload',E("()=>VAMPCREW.TREES.some(t=>t.flow&&t.nodes.start.say=='You hear that?')")); c.close()
    print(er)
