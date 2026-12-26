# the building, the full screen feed, the crate and player, the crew chat and the bottom buttons
import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
FULL="\nif(!sessionStorage.f){sessionStorage.f=1;const s=JSON.parse(localStorage.getItem('vamp-social'));s.feed={};localStorage.setItem('vamp-social',JSON.stringify(s))}"
bad=[]
def ok(n,v,x=''):
    print(('ok   ' if v else 'FAIL ')+n,x if not v else ''); v or bad.append(n)
only=sys.argv[1:] 
with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--autoplay-policy=no-user-gesture-required'])
  for n,w,h,calm in(('phone',390,844,0),('small',320,568,1),('pc',1280,800,0)):
    if only and n not in only: continue
    ph=w<700
    c=b.new_context(viewport={'width':w,'height':h},has_touch=ph,is_mobile=ph,bypass_csp=True,reduced_motion='reduce' if calm else 'no-preference'); p=c.new_page(); me(p,FULL)
    p.on('pageerror',lambda e:ok(n+' no errors',0,e.message+(e.stack or '')[:400]))
    E=p.evaluate; W=p.wait_for_timeout; shot=lambda k:p.screenshot(path=f'/tmp/s/{n}-{k}.png')
    p.goto('http://localhost:8811/'); W(5500)
    ok(n+' opens on the building',E("!!document.querySelector('.bld')"))
    rooms=E("[...document.querySelectorAll('.door')].map(a=>a.className.split('door-')[1])"); ok(n+' ten rooms',len(rooms)==10,rooms)
    ok(n+' names fit in their rooms',E("[...document.querySelectorAll('.rm-n')].every(e=>e.scrollWidth<=e.clientWidth+1)"))
    for r in rooms:
      E("location.hash='#home'"); W(250); p.locator('.door-'+r).evaluate('e=>e.click()'); W(700)
      if r=='people': ok(n+' lobby has doors',p.locator('.doors a').count()>=6); E('VAMPN.closeDlg()')
      else: ok(n+' room '+r,E("location.hash")!='#home' and E("document.querySelector('#view').innerText.length>40"),E('location.hash'))
    # people in the rooms
    E("location.hash='#home'"); W(500)
    if p.locator('.rp').count():
      p.locator('.rp').first.click(); W(2500); ok(n+' tap somebody and they talk',E("!!document.querySelector('.cw-say')"))
    # feed
    E("document.querySelectorAll('.cw-x').forEach(e=>e.click());location.hash='#feed'"); W(1800); shot('feed')
    ok(n+' feed fills it',E("(()=>{const r=document.querySelector('.rl').getBoundingClientRect(),b=document.querySelector('.reels').getBoundingClientRect();return Math.abs(r.height-b.height)<2})()"))
    ok(n+' it plays',E("!VAMPN.au.paused"))
    fit=E("(()=>{const r=document.querySelector('.rl').getBoundingClientRect(),o=[];document.querySelectorAll('.rl:first-child .rl-t,.rl:first-child .wv,.rl:first-child .rl-a,.rl:first-child .rl-f').forEach(e=>{const q=e.getBoundingClientRect();o.push([Math.round(q.top),Math.round(q.bottom),Math.round(q.right-r.right)])});return [o,Math.round(r.bottom)]})()")
    o=fit[0]; ok(n+' nothing overlaps',all(o[i][1]<=o[i+1][0]+1 for i in range(3)) and o[-1][1]<=fit[1] and all(q[2]<=0 for q in o),fit)
    cur="VAMPREEL.cur()"
    v0=E(cur+".wave.mine.slice()"); r=p.locator('.rl').first.bounding_box()
    def hold(y,ms=1300):
      E("""([y,ms])=>new Promise(ok=>{const e=VAMPREEL.cur().e,r=e.getBoundingClientRect(),t=document.elementFromPoint(r.left+30,r.top+y)||e,o={bubbles:true,clientX:r.left+30,clientY:r.top+y,pointerId:5,button:0};(t.closest('.rl')||e).dispatchEvent(new PointerEvent('pointerdown',o));setTimeout(()=>{e.dispatchEvent(new PointerEvent('pointerup',o));ok()},ms)})""",[y,ms])
    hold(r['height']*.2); W(300); v1=E(cur+".wave.mine.slice()"); ok(n+' hold the top is LIGHT',v1.count(1)==v0.count(1)+1,[v0,v1])
    E("VAMPN.au.currentTime=60"); W(500)
    hold(r['height']*.8); W(300); v2=E(cur+".wave.mine.slice()"); ok(n+' hold the bottom is VAMP',v2.count(-1)==v1.count(-1)+1,v2)
    TY=r['height']*.2 if h>600 else 84; hold(TY,60); W(500); ok(n+' tap stops it',E("VAMPN.au.paused")); hold(TY,60); W(500); ok(n+' tap starts it',E("!VAMPN.au.paused"))
    lk=E("VAMPS.liked("+cur+".key)"); hold(r['height']*.2,40); hold(r['height']*.2,40); W(500); ok(n+' two taps like it',E("VAMPS.liked("+cur+".key)"))
    f=p.locator('.rl:not([inert]) .rl-f input'); f.fill('this part right here'); f.press('Enter'); W(300)
    ok(n+' comment is on the song',E("VAMPS.commentsOf("+cur+".key).some(c=>c.text==='this part right here'&&c.at>0)"))
    if h>600: ok(n+' and floats',p.locator('.rl-b',has_text='this part right here').count()==1)
    g0=E('VAMPS.S.gems'); p.locator('.rl:not([inert]) .rl-a .rb').nth(2).click(); W(200); p.locator('.rs').nth(1).click(); W(400); ok(n+' gives ten gems',E('VAMPS.S.gems')<=g0-10+20 and E("VAMPS.giftsOf("+cur+".song.id).some(g=>g.n===10&&g.who==='me')")); shot('gift')
    p.locator('.rl:not([inert]) .rl-a .rb').nth(1).click(); W(500); ok(n+' comments open over it, still playing',p.locator('.rl-sheet').count()==1 and E("!VAMPN.au.paused")); shot('sheet'); p.keyboard.press('Escape'); W(400); ok(n+' escape shuts them',p.locator('.rl-sheet').count()==0)
    k0=E(cur+".key"); p.locator('.reels').focus(); p.keyboard.press('ArrowDown'); W(1200); ok(n+' next one',E(cur+".key")!=k0)
    live=E("document.querySelectorAll('.rl .wv').length"); ok(n+' only a few waves alive',live<=3,live)
    seen=set()
    for i in range(24):
      seen.add(E(cur+".it.u?'u':VAMPN.picOf("+cur+".it.p)?'pic':'words'"))
      if E("!"+cur+".song") and i<20: shot('post')
      E("VAMPREEL.step(1)"); W(900 if not calm else 250)
    ok(n+' pictures and words mixed in',len(seen)>1,seen)
    p.locator('button.rl-g').click(); W(300); shot('settings'); p.locator('dialog .seg button',has_text='none').click(); W(200); ok(n+' settings stick',E('VAMPS.S.feed.pics')==0); E('VAMPN.closeDlg()')
    p.locator('.rl-bar .seg button',has_text='scroll').click(); W(600); ok(n+' regular feed is there',p.locator('.fcard').count()>3 and not E("document.documentElement.classList.contains('reeling')")); shot('scroll')
    E("VAMPREEL.set('full')"); W(500)
    # crate
    E("location.hash='#library'"); W(900); shot('crate'); ok(n+' likes are in the crate',E("VAMPLIB.likes().length")>=1 and p.locator('.lib-h h2').inner_text()=='Liked')
    E("location.hash='#library-all'"); W(700); s=p.locator('.crate'); s.focus(); p.keyboard.press('ArrowDown'); p.keyboard.press('ArrowDown'); W(700); ok(n+' flips',s.get_attribute('aria-valuenow')=='3'); p.keyboard.press('Enter'); W(900); shot('pulled')
    ok(n+' pulled one plays',E("String(VAMPN.track().id)===VAMPLIB.Q.ids[2]&&!VAMPN.au.paused"))
    t=E("VAMPN.track().id"); p.locator('.mini .ib').nth(2).click(); W(700); ok(n+' next',E("VAMPN.track().id")!=t); ok(n+' crate follows',s.get_attribute('aria-valuenow')=='4',s.get_attribute('aria-valuenow'))
    p.locator('.mini-o').click(); W(600); shot('player'); ok(n+' big player',p.locator('dialog.np').count()==1 and p.locator('.np-q li').count()>3)
    p.locator('.np-b .ib').nth(0).click(); ok(n+' shuffle',E('VAMPLIB.L.shuffle')); p.locator('.np-b .ib').nth(0).click(); p.locator('.np-b .ib').nth(4).click(); p.locator('.np-b .ib').nth(4).click(); W(100)
    t=E("VAMPN.track().id"); E("VAMPN.au.currentTime=VAMPN.au.duration-.3"); W(1300); ok(n+' repeat one',E("VAMPN.track().id")==t and E("!VAMPN.au.paused"))
    p.locator('.np-b .ib').nth(4).click(); E("VAMPN.au.currentTime=VAMPN.au.duration-.3"); W(1500); ok(n+' goes to the next by itself',E("VAMPN.track().id")!=t and E("!VAMPN.au.paused"))
    p.locator('.np header .ib').nth(1).click(); W(300); p.locator('.mrow',has_text='playlist').click(); W(300); p.locator('dialog .un-f input').fill('drive home'); p.locator('dialog .un-f .btn').click(); W(300); ok(n+' made a playlist',E("VAMPLIB.L.lists[0].name==='drive home'&&VAMPLIB.L.lists[0].ids.length===1"))
    p.keyboard.press('Escape'); W(400); ok(n+' escape shuts the player',p.locator('dialog.np').count()==0)
    E("location.hash='#library-'+VAMPLIB.L.lists[0].id"); W(600); shot('playlist'); ok(n+' playlist page',p.locator('.trow').count()==1)
    p.locator('.trow .ib').click(); W(300); shot('menu'); p.locator('.mrow',has_text='Take it out of drive').click(); W(400); ok(n+' take it out',p.locator('.cr-e').count()==1)
    p.reload(); W(5500); ok(n+' still there after a reload',E("VAMPLIB.L.lists.length===1&&VAMPLIB.likes().length>0"))
    # chat
    if ph: p.locator('#tabs [data-t=dm]').click()
    else: p.locator('.blip').click()
    W(500); shot('dms'); d=p.locator('.dmp').bounding_box(); ok(n+' chat leaves room',not ph or d['height']<=h*.72,d)
    p.locator('.tc-r').click(); W(4500 if not calm else 2500); shot('chat'); 
    m=E("VAMPS.S.crewchat.log.filter(m=>m.song).slice(-1)[0]"); ok(n+' somebody dropped a song',bool(m))
    n0=E("Object.keys(localStorage).length"); bb=p.locator('.sw-c').last.bounding_box(); 
    p.mouse.move(bb['x']+90,bb['y']+20); p.mouse.down(); p.mouse.move(bb['x']+130,bb['y']+20); p.mouse.move(bb['x']+190,bb['y']+22); p.mouse.up(); W(700); ok(n+' swipe right is LIGHT',E("VAMPS.S.crewchat.log.filter(m=>m.song).slice(-1)[0].v")==1); shot('chat2')
    for i in range(60):
      if p.locator('.tc-b').count(): p.locator('.tc-b').last.click()
      if p.locator('.tc-f p').count(): break
      W(500)
    ok(n+' chat gets to the end',p.locator('.tc-f p').count()==1 and E("VAMPS.S.crewchat.log.some(m=>m.gems)")); shot('chat3')
    if ph: p.locator('#tabs a').first.click(); W(500); ok(n+' home shuts the chat',E("!VAMPS.dm.open()"))
    # look and size
    p.add_script_tag(path='/tmp/ax/node_modules/axe-core/axe.min.js')
    for md in('vamp','light'):
      if E("document.documentElement.dataset.mode")!=md: E("document.getElementById('mode').click()"); W(1500)
      for r in('home','feed','library-all'):
        E("location.hash='#"+r+"'"); W(1000); shot(md+'-'+r)
        x=E("axe.run('#main,#tabs,#mini',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes.slice(0,3).map(q=>q.target+' '+(q.any[0]||{}).message).join(' | ')))"); ok(n+' axe '+md+' '+r,not x,x)
        ok(n+' no sideways scroll '+r,E("document.documentElement.scrollWidth")<=w)
        sm=E("[...document.querySelectorAll('.home a,.home button,.rlw button,.rlw input,.lib button,.lib a,.tabs>*,.mini button')].filter(e=>e.getClientRects().length&&!e.closest('[inert]')).map(e=>[e.className||e.tagName,Math.round(e.getBoundingClientRect().width),Math.round(e.getBoundingClientRect().height)]).filter(e=>Math.min(e[1],e[2])<44)"); ok(n+' 44px '+r,not sm,sm[:6])
    c.close()
  b.close()
print('ALL GOOD' if not bad else bad)
