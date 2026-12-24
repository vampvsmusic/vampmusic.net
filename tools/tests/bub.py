import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
tag=sys.argv[1]
M="""()=>[...document.querySelectorAll('.cw-say')].map(b=>{const r=b.getBoundingClientRect();const a=VAMPCREW.test.cast().find(q=>q.say===b);const h=a&&a.hit.getBoundingClientRect();return {w:Math.round(r.width),h:Math.round(r.height),pct:+(100*r.width*r.height/innerWidth/innerHeight).toFixed(1),top:Math.round(r.top),gap:h&&Math.round(h.top-r.bottom),x:Math.round(r.left),hx:h&&Math.round(h.left+h.width/2),hy:h&&Math.round(h.top)}})"""
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    for n,w,h,md in(('d',1280,760,'vamp'),('m',390,780,'light')):
        c=b.new_context(viewport=dict(width=w,height=h),has_touch=n=='m',is_mobile=n=='m'); p=c.new_page(); me(p); p.add_init_script(f"localStorage.setItem('vamp-mode','{md}')"); p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
        E=p.evaluate; W=p.wait_for_timeout
        p.goto('http://localhost:8811/index.html#feed'); W(2500)
        E("()=>{VAMPS.S.side.last=Date.now();const T=VAMPCREW.test;T.clear();}"); W(600)
        E("()=>{const T=VAMPCREW.test;window.A=T.enter('rex','pop',90000)}"); W(3000)
        E("()=>{A.into=Date.now();VAMPCREW.test.speak(A,\"Read the rules first. My nephew didn't. We don't bring it up.\",null,{solo:true,re:[['What happened to him?',2,'He owes me a truck.'],['I read them',1,'No you did not.'],['Rules are for kings',-1,'Then get a crown.']]})}"); W(2600); p.screenshot(path=f'/tmp/{tag}_{n}1.png'); print(n,'line',E(M))
        E("()=>A.next()"); W(900); p.screenshot(path=f'/tmp/{tag}_{n}2.png'); print(n,'answers',E(M))
        p.locator('.cw-a button').first.click(); W(2600); p.screenshot(path=f'/tmp/{tag}_{n}3.png'); print(n,'reply',E(M))
        E("()=>{const T=VAMPCREW.test;T.clear()}"); W(500)
        E("()=>{window.D=VAMPCREW.test.talk('king','fang')}")
        for i in range(24):
            W(700)
            if E("()=>document.querySelectorAll('.cw-say').length>1"): break
        W(1200); p.screenshot(path=f'/tmp/{tag}_{n}4.png'); print(n,'duo',E(M)); c.close()
    print(er)
