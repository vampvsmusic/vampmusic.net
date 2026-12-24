import sys; sys.path.insert(0,'/home/claude')
from playwright.sync_api import sync_playwright
from v1h import me
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); p=b.new_page(viewport=dict(width=1200,height=850)); er=[]; p.on('pageerror',lambda e:er.append(str(e))); p.on('response',lambda r:r.status>=400 and 'localhost' in r.url and er.append(r.url)); p.goto('http://localhost:8812/index.html'); p.wait_for_timeout(5000); print('off build',p.evaluate("[!!VAMPNET.social,!!window.VAMPBAN,!!window.VAMPB]"),er)
    c=b.new_context(viewport=dict(width=1280,height=900),reduced_motion='reduce'); q=c.new_page(); me(q); er=[]; q.on('pageerror',lambda e:er.append(str(e))); q.goto('http://localhost:8811/index.html#feed'); q.wait_for_timeout(2500); pad=q.locator('.wv-pad').first; pad.focus(); 
    for k in('ArrowRight','ArrowRight','l','ArrowRight','v','ArrowUp',' '): q.keyboard.press(k); q.wait_for_timeout(80)
    print('keys',q.evaluate("document.querySelector('.wv').wave.mine.join('')"),pad.get_attribute('aria-valuetext'),er); q.evaluate("location.hash='#missions'"); q.wait_for_timeout(1500); q.evaluate("document.querySelector('.mq-l').scrollIntoView({block:'center'})"); q.screenshot(path='/tmp/pips.png')
    q.evaluate("location.hash='#news'"); q.wait_for_timeout(1500); print('frame ms',q.evaluate("new Promise(r=>{let n=0,t=performance.now();(function f(){if(++n<90)requestAnimationFrame(f);else r(((performance.now()-t)/90).toFixed(1))})()})"))
