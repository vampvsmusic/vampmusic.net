"""Menu swipe, back memory, lights, help, tour back, roles and posting, on a pretend iPhone size. python3 tools/tests/feel.py [folder for pictures]"""
import sys,os; sys.path.insert(0,os.path.dirname(__file__))
from playwright.sync_api import sync_playwright
from v1h import me
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/feel'; os.makedirs(OUT,exist_ok=True)
U='http://localhost:8811/index.html'; bad=[]; errs=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x); (None if c else bad.append(n))
def swipe(c,p,pts,ms=16):
    s=c.new_cdp_session(p); t=lambda k,q: s.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[{'x':q[0],'y':q[1]}] if q else []})
    t('touchStart',pts[0])
    for a,b in zip(pts,pts[1:]):
        for i in range(1,9): t('touchMove',(a[0]+(b[0]-a[0])*i/8,a[1]+(b[1]-a[1])*i/8)); p.wait_for_timeout(ms)
    t('touchEnd',None); p.wait_for_timeout(420)
O="VAMPFEEL.isOpen()"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def phone(w=390,h=664,user=True,**k):
        c=b.new_context(viewport={'width':w,'height':h},device_scale_factor=2,has_touch=True,is_mobile=True,**k); p=c.new_page(); p.set_default_timeout(6000)
        p.on('pageerror',lambda e: errs.append(str(e)))
        if user: me(p)
        p.goto(U); p.wait_for_timeout(3500); return c,p
    c,p=phone(); W=p.wait_for_timeout; sh=lambda n:p.screenshot(path=f'{OUT}/{n}.png')
    sh('home'); hdr=p.evaluate("document.querySelector('.top').offsetHeight"); print('header',hdr)
    ok('no sideways',p.evaluate("document.documentElement.scrollWidth<=innerWidth"))
    p.locator('.tab').tap(); W(420); ok('tab opens',p.evaluate(O)); sh('menu')
    m=p.evaluate("[side.scrollHeight,side.clientHeight,innerHeight]"); ok('menu is screen height and scrolls',m[1]<=m[2] and m[0]>m[1],m)
    y=p.evaluate('scrollY'); swipe(c,p,[(150,500),(152,200)]); ok('menu scrolls by finger',p.evaluate('side.scrollTop')>100,p.evaluate('side.scrollTop')); ok('page behind stays',p.evaluate('scrollY')==y)
    swipe(c,p,[(200,300),(60,305)]); ok('swipe left shuts',not p.evaluate(O))
    W(200); swipe(c,p,[(12,300),(230,304)]); ok('drag the tab opens',p.evaluate(O))
    p.touchscreen.tap(375,400); W(420); ok('tap outside shuts',not p.evaluate(O))
    W(150); swipe(c,p,[(60,450),(280,455)]); ok('swipe on the page opens',p.evaluate(O))
    p.evaluate('history.back()'); W(500); ok('back shuts it, same page',not p.evaluate(O) and 'news' in (p.evaluate('location.hash') or '#news'))
    swipe(c,p,[(12,300),(60,302),(70,302)],40); ok('small slow drag springs back',not p.evaluate(O)); ok('nothing left covering the page',p.evaluate("document.querySelector('.scrim').hidden && !document.querySelector('main').inert"))
    # back remembers
    p.evaluate("location.hash='#feed'"); W(700); swipe(c,p,[(330,560),(330,160)]); swipe(c,p,[(330,560),(330,160)]); W(900); y=p.evaluate('scrollY')
    p.locator('.tab').tap(); W(420); p.locator('.side .nx2').tap(); W(800); ok('menu link goes and shuts',p.evaluate("location.hash")=='#missions' and not p.evaluate(O))
    p.evaluate('history.back()'); W(800); y2=p.evaluate('scrollY'); ok('back lands where you were',y>200 and abs(y-y2)<5 and p.evaluate("location.hash")=='#feed',(y,y2))
    # lights
    p.evaluate("dispatchEvent(new CustomEvent('vamp:feel',{detail:'bad'}))"); W(350); ok('bad news glows red',p.evaluate("document.documentElement.dataset.glow")=='bad'); sh('bad')
    W(2200); p.evaluate("dispatchEvent(new CustomEvent('vamp:feel',{detail:'good'}))"); W(450); sh('good'); W(2000)
    # help
    p.evaluate("scrollTo(0,0)"); p.locator('#help').tap(); W(200); m0=p.evaluate("document.documentElement.dataset.mode"); p.locator('#mode').tap(); W(250); ok('help explains and does nothing',p.locator('.tip').inner_text().startswith('Star') and p.evaluate("document.documentElement.dataset.mode")==m0); sh('help')
    p.get_by_role('button',name='DONE').tap(); W(100); p.locator('#mode').tap(); W(900); ok('star flips the lights',p.evaluate("document.documentElement.dataset.mode")!=m0); sh('light')
    p.locator('.tab').tap(); W(500); sh('menu-light'); p.touchscreen.tap(375,400); W(400); p.locator('#mode').tap(); W(300)
    # posting a picture
    p.locator('#tabs [data-t=post]').tap(); W(500); sh('post1'); p.locator('.pw-k button').nth(2).tap(); W(500); sh('post2'); ok('cannot skip the picture',p.locator('.pw-n').is_disabled())
    p.locator('.pw-drop input').set_input_files('og.png' if os.path.exists('og.png') else '../og.png'); W(400); sh('post3'); p.locator('.pw-n').tap(); W(500)
    p.locator('.pw textarea').fill('Late one at the studio'); sh('post4'); p.locator('.x-close,.pw-x').first.tap(); W(400); p.locator('.pw-n').tap(); W(400); ok('back keeps your words',p.locator('.pw textarea').input_value()=='Late one at the studio')
    p.locator('.pw-n').tap(); W(500); sh('post5'); p.locator('.pw-n').tap(); W(500); sh('post6'); ok('post waits for the boxes',p.locator('.pw-go').is_disabled())
    p.locator('#acc').check(); p.locator('#acc2').check(); p.get_by_text('tap to pass').tap(); W(150); p.locator('.pw-go').tap(); W(2500); ok('it posts',"It's in" in p.locator('#dlg').inner_text()); sh('post7'); p.keyboard.press('Escape'); W(300)
    # a song
    p.locator('#tabs [data-t=post]').tap(); W(400); p.locator('.pw-k button').nth(0).tap(); W(400); p.locator('.pw-drop input').set_input_files('/home/claude/preview/preview.mp3'); W(300); p.locator('.pw-n').tap(); W(400); p.locator('.pw-big').fill('Test'); p.locator('.pw-n').tap(); W(400); sh('song4'); p.locator('.pw-n').tap(); W(400); p.locator('.pw-n').tap(); W(400); ok('song gets to last look','Test' in p.locator('.pw-card').inner_text()); p.locator('#acc').check(); p.locator('#acc2').check(); p.get_by_text('tap to pass').tap(); p.locator('.pw-go').tap(); W(9500); ok('song sends',"It's in" in p.locator('#dlg').inner_text()); p.keyboard.press('Escape')
    c.close()
    # front desk and the tour
    c,p=phone(user=False); W=p.wait_for_timeout; W(2500); p.locator('.desk-a input').fill('Javi'); p.get_by_role('button',name='NEXT').tap(); W(1500); sh('roles')
    p.locator('.pickb',has_text='Artist').tap(); p.locator('.pickb',has_text='Engineer').tap(); p.get_by_role('button',name='NEXT').tap(); W(1200); p.get_by_role('button',name='NEXT').tap(); W(1200); p.get_by_role('button',name='LET ME IN').tap(); W(1500); p.get_by_role('button',name='WALK IN').tap(); W(1500)
    ok('roles saved',p.evaluate("[VAMPS.S.me.role,VAMPS.S.me.does.join()].join('/')")=='artist/artist,engineer')
    p.wait_for_selector('.vcue',state='visible',timeout=20000); p.locator('.vcue').tap(); p.wait_for_timeout(4500); t1=p.locator('.vsay p').inner_text(); ok('no back on the first stop',p.locator('.vback').is_hidden()); p.locator('.vcue').tap(); W(3500); sh('tour'); t2=p.locator('.vsay .sr').inner_text(); p.locator('.vback').tap(); W(2500); t3=p.locator('.vsay .sr').inner_text(); ok('tour goes back',t3!=t2 and p.locator('.vback').is_hidden(),(t2[:30],t3[:30]))
    p.evaluate("location.hash='#me'"); c.close()
    for w in (320,): c,p=phone(w,568); p.screenshot(path=f'{OUT}/w{w}.png'); ok(f'{w} fits',p.evaluate("document.documentElement.scrollWidth<=innerWidth")); c.close()
    c,p=phone(reduced_motion='reduce'); p.locator('.tab').tap(); p.wait_for_timeout(100); ok('reduced motion menu',p.evaluate(O)); p.keyboard.press('Escape'); p.wait_for_timeout(100); ok('escape shuts',not p.evaluate(O)); c.close()
    p=b.new_page(viewport={'width':1280,'height':800}); p.on('pageerror',lambda e: errs.append(str(e))); me(p); p.goto(U); p.wait_for_timeout(3500); p.screenshot(path=f'{OUT}/desk.png'); p.locator('#post').click(); p.wait_for_timeout(500); p.screenshot(path=f'{OUT}/deskpost.png')
    b.close()
print('errors',errs); print('BAD',bad)
