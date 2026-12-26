"""Throwing the crew and the shift lead, pinching TEMPO, missions showing you where, the sun and moon, the menu's up and down. python3 tools/tests/toss.py [folder]"""
import sys,os; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from v1h import me
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/toss'; os.makedirs(OUT,exist_ok=True)
bad=[]; errs=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x,flush=True); (None if c else bad.append(n))
MET="localStorage.setItem('vamp-met',JSON.stringify({rex:1,silver:1,dino:1,girl:1,king:1,fang:1,dreads:1,spirit:1}));localStorage.setItem('vamp-drawer','1');"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page(w=390,h=664,touch=True,**k):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2 if touch else 1,has_touch=touch,is_mobile=touch,**k); p=c.new_page(); p.set_default_timeout(6000); p.on('pageerror',lambda e: errs.append(str(e)+(e.stack or '')[:200])); p.add_init_script(MET); me(p)
        p.goto('http://localhost:8811/index.html#news'); p.wait_for_timeout(3000); p.evaluate("VAMPCREW.TREES.forEach(t=>{t.when='x'})"); return c,p
    c,p=page(); W=p.wait_for_timeout; E=p.evaluate; sh=lambda n:p.screenshot(path=f'{OUT}/{n}.png'); s=c.new_cdp_session(p)
    def t(k,*q): s.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':a[0],'y':a[1],'id':i} for i,a in enumerate(q)]})
    def bring(w): E("w=>{VAMPCREW.test.time(13*60);VAMPCREW.test.clear();VAMPCREW.test.enter(w,'pop',9e6)}",w); W(1800); return E("()=>{const r=VAMPCREW.test.cast()[0].hit.getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}")
    A="VAMPCREW.test.cast()[0]"
    # ---- carry and throw
    x,y=bring('rex'); like=E("VAMPB.pts('rex')"); t('touchStart',(x,y)); 
    for i in range(12): t('touchMove',(x+(200-x)*i/11,y-i*18)); W(16)
    ok('picked up',E(A+".held")); W(500); ok('says the first thing',E(A+".say.querySelector('p').textContent")==E("VAMPCREW.TOSS.rex.up[0]")); sh('hold1')
    for i in range(40): t('touchMove',(200+60*__import__('math').sin(i/4),y-200)); W(16)
    for i in range(30):
        if E(A+".say.querySelector('p').textContent")!=E("VAMPCREW.TOSS.rex.up[0]"): break
        W(100)
    ok('second thing',E(A+".say.querySelector('p').textContent")==E("VAMPCREW.TOSS.rex.up[1]")); sh('hold2'); W(3000); ok('third thing',E(A+".say.querySelector('p').textContent")==E("VAMPCREW.TOSS.rex.up[2]"))
    for i in range(8): t('touchMove',(200+i*9,y-200-i*8)); W(16)
    t('touchEnd'); W(260); sh('fly'); lo=1e9
    said=0
    for i in range(45):
        if E(A+"&&"+A+".say&&"+A+".say.querySelector('p').textContent")==E("VAMPCREW.TOSS.rex.back[0]"): said=1; sh('back'); break
        W(400)
    ok('comes back and says so',said); ok('likes you less',E("VAMPB.pts('rex')")<like,(like,E("VAMPB.pts('rex')")))
    W(4500); ok('back to normal',E(f"!{A}.held&&!{A}.quiet&&!{A}.rot"))
    # thrown off the screen
    x,y=bring('dino'); t('touchStart',(x,y))
    for i in range(6): t('touchMove',(x-i*8,y-i*22)); W(16)
    x-=40;y-=110; d=1 if x<200 else -1
    for i in range(6): t('touchMove',(x+d*i*90,y))
    t('touchEnd'); W(500); off=E(A+".x"); ok('hard throw leaves the screen',off<0 or off>390,off)
    for i in range(30):
        W(400)
        if E(f"{A}&&{A}.x>0&&{A}.x<390&&!!{A}.say"): break
    ok('and he walks back in',E(f"{A}&&{A}.x>0&&{A}.x<390&&!!{A}.say"))
    # a tap still talks
    x,y=bring('girl'); t('touchStart',(x,y)); t('touchEnd'); W(300); E("()=>1"); ok('a tap is not a pick up',not E(A+".held")); E("VAMPCREW.test.clear()")
    # ---- the lead
    def lead(n):
        E("scrollTo(0,0)"); W(300); r=p.locator('.vampy').bounding_box(); x,y=r['x']+r['width']/2,r['y']+r['height']/2; t('touchStart',(x,y))
        for i in range(20): t('touchMove',(x-(x-190)*i/19,y+i*6)); W(16)
        for i in range(30): t('touchMove',(190+(i%6)*3,y+120)); W(16)
        sh(f'lead{n}'); 
        for i in range(6): t('touchMove',(190-i*12,y+120-i*4)); W(12)
        t('touchEnd')
    lead(1); W(1900); sh('mad'); ok('first time: mad',p.locator('.tossv.mad').count()==1 and p.locator('.eagle').count()==0); W(5200); ok('home and asleep',p.locator('.tossv').count()==0 and not E("document.querySelector('.vampy').classList.contains('away')"))
    lead(2); W(2300); sh('eagle1'); ok('second time: the eagle',p.locator('.eagle').count()==1)
    for i in range(12):
        W(60)
        if p.locator('.eagle.hit').count(): break
    W(1); sh('eagle2'); W(160); sh('eagle3'); W(6500); ok('and home again',p.locator('.tossv,.eagle').count()==0)
    # ---- the planet
    E("scrollTo(0,0)"); W(300); o=lambda: E("(()=>{const r=document.querySelector('.orb').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2,r.width]})()"); x,y,w0=o()
    t('touchStart',(x-20,y),(x+14,y))
    for i in range(14): t('touchMove',(x-20-i*6,y),(x+14,y+i*4)); W(16)
    t('touchEnd'); W(600); w1=o()[2]; ok('pinch out makes it bigger',w1>w0*1.4,(w0,w1)); sh('planet')
    x,y,_=o(); t('touchStart',(x-90,y),(x+10,y))
    for i in range(14): t('touchMove',(x-90+i*6,y),(x+10,y)); W(16)
    t('touchEnd'); W(600); w2=o()[2]; ok('pinch in makes it smaller',w2<w1*.6,(w1,w2)); ok('it keeps',float(E("localStorage.getItem('vamp-orb-big')"))<1.3); ok('page did not zoom',E("visualViewport.scale")==1)
    # ---- sun and moon
    m0=E("document.documentElement.dataset.mode"); p.locator('#mode').tap()
    for i in range(6): W(170); sh(f'sun{i}')
    W(1300); ok('mode changed and the sky is gone',E("document.documentElement.dataset.mode")!=m0 and p.locator('.dayn').count()==0); p.locator('#mode').tap(); W(900); sh('moon'); W(1500)
    # ---- the menu
    p.locator('.tab').tap(); W(450); ok('down arrow shows',p.locator('.ud-d').is_visible() and not p.locator('.ud-u').is_visible()); sh('menu'); p.locator('.ud-d').tap(); W(700); ok('it goes down',E("side.scrollTop")>200 and p.locator('.ud-u').is_visible())
    E("side.style.touchAction='none';side.scrollTop=0"); W(100); t('touchStart',(150,500))
    for i in range(20): t('touchMove',(150,500-i*14)); W(16)
    t('touchEnd'); W(500); ok('still scrolls when the phone will not',E("side.scrollTop")>120,E("side.scrollTop")); E("side.style.touchAction=''"); p.touchscreen.tap(375,300); W(500)
    # ---- missions
    E("location.hash='#missions'"); W(900); g=p.locator('[data-quests] li',has_text='Say something').get_by_role('button'); g.scroll_into_view_if_needed(); g.tap(); W(2200); ok('goes to the feed with a ring',E("location.hash")=='#feed' and p.locator('.gd').is_visible() and 'comment' in p.locator('.gd-t').inner_text(),p.locator('.gd-t').inner_text()); sh('guide1')
    r=p.locator('.gd').bounding_box(); ok('ring is on the screen',r['y']>100 and r['y']+r['height']<664,r); p.touchscreen.tap(r['x']+r['width']/2,r['y']+r['height']/2); W(900); ok('then the box to type in','Say something here' in p.locator('.gd-t').inner_text()); sh('guide2')
    p.locator('.un-f input').first.fill('hard'); p.locator('.un-f button').first.tap(); W(900); ok('count pops top right',p.locator('.pp-c').first.inner_text().startswith('1/2 commented'),p.locator('.pp-c').first.inner_text()); r=p.locator('.pp-c').first.bounding_box(); ok('on the right',r['x']+r['width']>370 and r['y']<200); sh('count')
    p.locator('.pp-c').first.tap(); W(1200); ok('tap it for the next one',p.locator('.gd').is_visible()); p.keyboard.press('Escape')
    for id in E("VAMPCREW.SIDE.map(q=>q.id)")[:0]: pass
    # every kind of mission finds something
    kinds=E("(()=>{const o={};VAMPCREW.SIDE.forEach(q=>{o[q.ev]=o[q.ev]||q.id});return o})()"); miss=[]
    for ev,i in kinds.items():
        if ev in('invite','late','star','hider','tempo','fetch','visit'): continue
        E("i=>{VAMPS.S.side.on={};VAMPS.S.side.on[i]={n:0,of:[],t:1};VAMPCREW.test.clear();location.hash='#news'}",i); W(400); E("location.hash='#missions'"); W(500); q=p.get_by_role('button',name='SHOW ME WHERE'); 
        if ev=='record': continue          # opens the studio instead, see session.py
        if not q.count(): miss.append(ev+' no button'); continue
        q.first.scroll_into_view_if_needed(); q.first.tap(); W(2600)
        if not p.locator('.gd').is_visible(): miss.append(ev)
        p.keyboard.press('Escape')
    ok('every kind points at something',not miss,miss)
    c.close()
    # ---- a computer, and reduced motion
    c,p=page(1280,800,False); p.evaluate("VAMPCREW.test.time(13*60);VAMPCREW.test.clear();VAMPCREW.test.enter('king','pop',9e6)"); p.wait_for_timeout(1800); r=p.evaluate("(()=>{const r=VAMPCREW.test.cast()[0].hit.getBoundingClientRect();return [r.x+r.width/2,r.y+20]})()"); p.mouse.move(*r); p.mouse.down(); p.mouse.move(r[0]+50,r[1]-200,steps=10); p.wait_for_timeout(600); p.screenshot(path=f'{OUT}/desk.png'); p.mouse.move(r[0]+130,r[1]-260,steps=5); p.mouse.up(); p.wait_for_timeout(9000); ok('mouse works too',p.evaluate("!VAMPCREW.test.cast()[0].held")); c.close()
    c,p=page(reduced_motion='reduce'); p.locator('#mode').tap(); p.wait_for_timeout(100); ok('reduced motion: just switches',p.locator('.dayn').count()==0); c.close(); b.close()
print('errors',errs); print('BAD',bad)
