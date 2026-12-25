"""Don's side mission and the recording session: offer, no, yes, the key, the reveal, getting paid, phone, computer, calm motion, keys. python3 tools/tests/session.py [folder]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from v1h import me
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/session'; os.makedirs(OUT,exist_ok=True); AX='/tmp/ax/node_modules/axe-core/axe.min.js'
bad=[]; errs=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x,flush=True); (None if c else bad.append(n))
MET="localStorage.setItem('vamp-met',JSON.stringify({rex:1,silver:1,dino:1,girl:1,king:1,fang:1,dreads:1,spirit:1}));localStorage.setItem('vamp-drawer','1');"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page(w=390,h=760,touch=True,**k):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=1,has_touch=touch,is_mobile=touch,bypass_csp=True,**k); p=c.new_page(); p.set_default_timeout(7000); p.on('pageerror',lambda e: errs.append(str(e))); p.add_init_script(MET); me(p)
        p.goto('http://localhost:8811/index.html'); p.wait_for_timeout(2800); p.evaluate("VAMPCREW.TREES.forEach(t=>{t.when='x'})"); return c,p
    P=".ses-p p"; axe=lambda p:p.evaluate("async()=>(await axe.run('.ses')).violations.map(v=>v.id+' '+v.nodes.map(n=>n.target).join())")
    say=lambda p,t:(p.wait_for_function("t=>{const e=document.querySelector('.ses-p p');return e&&t.includes(e.textContent)}",arg=t if isinstance(t,list) else [t]),1)[1]
    # ---- the whole thing on a phone, from Don asking to getting paid
    c,p=page(); E=p.evaluate; W=p.wait_for_timeout; tap=lambda t:p.locator('button',has_text=t).first.click(force=True)
    E("VAMPCREW.test.time(13*60);VAMPCREW.test.clear();VAMPCREW.watch(VAMPS.offerOf('press-record'))"); p.wait_for_selector("text=What's the catch?"); W(500); p.screenshot(path=OUT+'/offer.png')
    tap("What's the catch?"); p.wait_for_selector("text=Aight, I got it"); W(400); p.screenshot(path=OUT+'/catch.png'); tap('Aight, I got it'); p.wait_for_selector('dialog.ses.up'); ok('he sends you to the studio',1)
    ok('asks if you are ready',say(p,'Yo. Ready?')); 
    p.add_script_tag(path=AX); v=axe(p); ok('axe, asking',not v,v)
    tap('No'); ok('no says it',say(p,"I'm not ready for this.")); ok('he waits',say(p,"Take your time. It's Don's clock.")); tap('I gotta go'); W(300); ok('can leave',not E("!!document.querySelector('.ses')")); ok('leaving pays nothing',E("JSON.parse(localStorage.getItem('vamp-social')).side.on['press-record'].n")==0)
    E("location.hash='#missions'"); W(900); p.locator('button',has_text='GO TO THE STUDIO').click(); say(p,'Yo. Ready?'); tap('Yep'); say(p,'Press record'); W(100)
    r=E("(()=>{const r=document.querySelector('.ses-k[data-k=n3]').getBoundingClientRect();return [r.x,r.y,r.right,r.bottom,r.width]})()"); ok('the 3 is on screen and big enough',r[0]>=0 and r[2]<=390 and r[3]<760 and r[4]>=44,r)
    v=axe(p); ok('axe, keyboard',not v,v); p.click('.ses-k[data-k=n5]'); ok('wrong key',say(p,'Not that one.')); p.click('.ses-k[data-k=n3]'); ok('he shows up',say(p,'We rolling? ...Turn that light back on.')); v=axe(p); ok('axe, him',not v,v)
    tap('Are you an iguana?'); ok('answers',say(p,"I'm a guitar player. Write down guitar player.")); p.wait_for_selector("text=I didn't see nothing"); W(300); p.screenshot(path=OUT+'/shady.png'); tap("I didn't see nothing"); p.wait_for_selector('.ses',state='detached'); W(900); p.screenshot(path=OUT+'/count.png')
    ok('counted',E("JSON.parse(localStorage.getItem('vamp-social')).side.on['press-record'].n")==1); q=E("!!VAMPS.claimFor('silver')"); ok('Don pays when you find him',q); c.close()
    # ---- computer, keys only
    for key in('3','Numpad3','Meta+Space','Control+Space'):
        c,p=page(1280,800,False); p.evaluate("VAMPSESSION.open({done:()=>{window.D=1}})"); say(p,'Yo. Ready?'); ok('yep has the focus',p.evaluate("document.activeElement.textContent")=='Yep'); p.keyboard.press('Enter'); say(p,'Press record'); p.wait_for_timeout(100)
        if key=='3': p.screenshot(path=OUT+'/keys-pc.png'); p.keyboard.press('7'); ok('7 is wrong',say(p,'Not that one.'))
        p.keyboard.press(key); ok('records with '+key,say(p,'We rolling? ...Turn that light back on.')); p.keyboard.press('Enter'); p.wait_for_selector("text=I didn't see nothing"); p.keyboard.press('Enter'); p.wait_for_function('window.D===1'); ok('done',1); c.close()
    # ---- calm motion, small and odd screens
    for n,w,h,t in(('calm',390,760,True),('small',320,568,True),('side',844,390,True),('tablet',820,1180,True),('wide',1920,1000,False)):
        c,p=page(w,h,t,**({'reduced_motion':'reduce'} if n=='calm' else {})); p.evaluate("VAMPSESSION.open({})"); say(p,'Yo. Ready?'); f=lambda: p.evaluate("[...document.querySelectorAll('.ses-b,.ses-r .btn,.ses-k[data-k=n3],.ses-x')].filter(e=>e.offsetHeight).every(e=>{const r=e.getBoundingClientRect();return r.x>=0&&r.y>=0&&r.right<=innerWidth+1&&r.bottom<=innerHeight+1})"); clash=lambda:p.evaluate("(()=>{const a=document.querySelector('.ses-b').getBoundingClientRect(),k=document.querySelector('.ses-k[data-k=n3]').getBoundingClientRect();return a.bottom>k.top&&a.right>k.left})()")
        a=[f()]; p.screenshot(path=f'{OUT}/{n}1.png'); p.click('.ses-r .btn'); say(p,'Press record'); p.wait_for_timeout(150); a.append(f()); a.append(not clash()); p.screenshot(path=f'{OUT}/{n}2.png'); p.click('.ses-k[data-k=n3]'); say(p,'We rolling? ...Turn that light back on.'); p.wait_for_timeout(200); a.append(f()); p.screenshot(path=f'{OUT}/{n}3.png'); ok('fits '+n,all(a),a); p.keyboard.press('Escape'); p.wait_for_timeout(200); ok('Escape leaves '+n,not p.evaluate("!!document.querySelector('.ses')||document.documentElement.classList.contains('in-ses')")); c.close()
    b.close()
print('errors',errs); print('ALL GOOD' if not bad and not errs else 'BAD: '+', '.join(bad))
