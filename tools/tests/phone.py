"""Phone: people wander, a bit bigger, nothing slides, and every share button opens something."""
import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
def ok(n,v,x=''): print('PASS' if v else 'FAIL',n,x)
UA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1'
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    for native in (1,0):
        c=b.new_context(viewport=dict(width=393,height=760),has_touch=True,is_mobile=True,device_scale_factor=2,user_agent=UA); p=c.new_page(); me(p)
        p.add_init_script("localStorage.setItem('vamp-met',JSON.stringify({rex:1,silver:1,dino:1,girl:1,king:1,fang:1,dreads:1,spirit:1}));window.SENT=[];"+("navigator.share=d=>{SENT.push({title:d.title,text:d.text,url:d.url,files:(d.files||[]).length});return Promise.resolve()};navigator.canShare=()=>true" if native else "Object.defineProperty(navigator,'share',{value:()=>Promise.reject(new DOMException('no','NotAllowedError')),configurable:true});navigator.canShare=()=>true"))
        p.on('pageerror',lambda e:er.append(str(e)+(e.stack or '')[:300])); E=p.evaluate; W=p.wait_for_timeout
        p.goto('http://localhost:8811/index.html#feed'); W(2500)
        if native:
            E("()=>{VAMPCREW.TREES.forEach(t=>{t.when='x'});VAMPS.wants=()=>false;VAMPCREW.test.time(13*60);VAMPCREW.test.clear()}"); W(600); xs=set(); mx=0
            for w in ('rex','dino','silver','rex'):
                E("w=>{VAMPCREW.test.enter(w,null,9e6)}",w); W(4500)
                for i in range(4): xs|=set(E("()=>VAMPCREW.test.cast().map(a=>Math.round(a.x))")); mx=max(mx,E("()=>VAMPCREW.test.here().length")); W(700)
            ok('they wander',len(xs)>2,xs); ok('more than one can be out',mx>1); ok('nobody leaves the screen',min(xs)>=0 and max(xs)<=393); p.screenshot(path='/tmp/p1.png')
            y=E("()=>VAMPCREW.test.cast()[0].hit.getBoundingClientRect().bottom-innerHeight"); p.set_viewport_size(dict(width=393,height=672)); W(500); ok('Safari bar moving does not move them',abs(E("()=>VAMPCREW.test.cast()[0].hit.getBoundingClientRect().bottom-innerHeight")-y)<2,[E("()=>VAMPCREW.test.cast()[0].hit.getBoundingClientRect().bottom-innerHeight"),y]); p.set_viewport_size(dict(width=393,height=760)); W(400)
            E("()=>{VAMPCREW.test.warm('rex');const a=VAMPCREW.test.cast()[0];VAMPCREW.test.poke(a)}"); W(2600); p.screenshot(path='/tmp/p2.png')
            E("()=>{const a=VAMPCREW.test.cast()[0];VAMPCREW.test.speak(a,'Hold on. You eat today?',()=>{},{pick:[['Not yet.','','',5],[\"Who's asking?\",'','',-2]],solo:true})}"); W(1500); E("()=>VAMPCREW.test.cast()[0].next()"); W(600); p.screenshot(path='/tmp/p3.png')
            r=E("()=>{const a=document.querySelector('.cw-a').getBoundingClientRect();return a.left>=0&&a.right<=innerWidth}"); ok('answers on screen',r)
        E("()=>VAMPCREW.test.clear()")
        for h in ('feed','p-s-artist','m-open-verse-2'):
            E("h=>{location.hash='#'+h}",h); W(900); q=p.locator('main button',has_text='share' if h=='feed' else 'SHARE').filter(has_not_text='STORY').first; q.scroll_into_view_if_needed(); q.click(); W(500)
            if native: s=E("()=>SENT.pop()"); ok(h+' opens the Apple sheet',bool(s) and s['url'].startswith('https://vampmusic.net/#'),s)
            else:
                L=E("()=>[...document.querySelectorAll('dialog .sh a')].map(a=>a.textContent+' '+a.getAttribute('href'))"); ok(h+' has links instead',len(L)==6,L if h=='feed' else ''); p.screenshot(path='/tmp/p4.png'); E("()=>VAMPN.closeDlg()"); W(200)
        q=p.locator('main button',has_text='SHARE TO STORY').first; q.click(); W(1500)
        if native: s=E("()=>SENT.pop()"); ok('story card goes as a picture',s and s['files']==1,s)
        else: ok('story card shows the picture',E("()=>!!document.querySelector('dialog .storyimg')")); E("()=>VAMPN.closeDlg()"); W(200)
        E("()=>{VAMPS.S.side={on:{},done:{},last:0};VAMPS.act('side:plus-one')}"); W(1800); p.get_by_role('button',name='WRITE THE INVITE').first.click(); W(400); p.fill('#inv-n','Tasha'); p.get_by_role('button',name='SEND IT').click(); W(500)
        if not native: p.screenshot(path='/tmp/p5.png'); p.evaluate("document.querySelectorAll('dialog .sh a').forEach(a=>a.addEventListener('click',e=>e.preventDefault()))"); p.locator('dialog .sh a',has_text='Messages').click(); W(300)
        ok('invite counts',E("()=>VAMPS.S.side.on['plus-one'].n")==1); ok('nothing slides sideways',E("()=>{scrollTo(200,scrollY);return scrollX}")==0); c.close()
    print(er)
