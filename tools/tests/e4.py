import sys,time; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
ph='phone' in sys.argv; T='p' if ph else 'd'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    c=b.new_context(viewport=dict(width=390,height=780) if ph else dict(width=1280,height=760),has_touch=ph,is_mobile=ph); p=c.new_page(); me(p); p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300]))
    p.goto('http://localhost:8811/index.html#news'); p.wait_for_timeout(2500)
    p.evaluate("()=>{VAMPFX.watch=f=>{window.__t=f}}")
    at=lambda:p.evaluate("()=>VAMPORB.at().slice(0,2).map(Math.round)")
    a=at(); print('rest',a)
    p.mouse.move(*a); p.wait_for_timeout(300); p.mouse.down(); 
    for i in range(12): p.mouse.move(a[0]-i*(12 if ph else 40),a[1]-i*20); p.wait_for_timeout(25)
    p.wait_for_timeout(300); p.mouse.move(a[0]-11*(12 if ph else 40)-1,a[1]-220); p.mouse.up(); p.wait_for_timeout(1600); print('dropped',at(),p.evaluate("()=>localStorage.getItem('vamp-orb-at')")); p.screenshot(path=f'/tmp/{T}_o0.png')
    # seven taps
    z=at(); p.mouse.move(5,300)
    for i in range(7): p.mouse.click(*at()); p.wait_for_timeout(120)
    print('mode',p.evaluate("()=>VAMPORB.mode()"))
    want=[5.55,5.98,6.15,6.4,6.8,7.4,8.2]; i=0; t0=time.time()
    while i<len(want) and time.time()-t0<40:
        t=p.evaluate("window.__t?window.__t():0")
        if t>=want[i]: p.screenshot(path=f'/tmp/{T}_s{i}.jpg',type='jpeg',quality=85); i+=1
        else: p.wait_for_timeout(10)
    p.wait_for_timeout(2500); p.screenshot(path=f'/tmp/{T}_u0.png')
    W,H=(390,780) if ph else (1280,760)
    for y in range(120,H-60,90):
        for x in range(20,W,40): p.mouse.move(x,y); p.wait_for_timeout(8)
    p.wait_for_timeout(500); p.screenshot(path=f'/tmp/{T}_u1.png'); print(p.evaluate("()=>[document.querySelector('.sweep')&&document.querySelector('.sweep').textContent,VAMPS.S.gems]"))
    p.evaluate("()=>{const b=document.querySelector('.sweep button'); b&&b.click()}"); p.wait_for_timeout(2600); p.screenshot(path=f'/tmp/{T}_u2.png'); print(p.evaluate("()=>[!!document.querySelector('.sweep'),VAMPS.S.gems,document.querySelectorAll('canvas.vfx').length]"),er)
