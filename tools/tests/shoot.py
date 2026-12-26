"""Photo jobs, the hourly pay and the promotion announcement. python3 tools/tests/shoot.py [folder]"""
import sys,os,re,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from playwright.sync_api import sync_playwright
from v1h import me
OUT=sys.argv[1] if len(sys.argv)>1 else '/tmp/shoot'; os.makedirs(OUT,exist_ok=True); AX='/tmp/ax/node_modules/axe-core/axe.min.js'
bad=[]; errs=[]
def ok(n,c,x=''): print('PASS' if c else 'FAIL',n,x,flush=True); (None if c else bad.append(n))
MET="localStorage.setItem('vamp-met',JSON.stringify({rex:1,silver:1,dino:1,girl:1,king:1,fang:1,dreads:1,spirit:1}));localStorage.setItem('vamp-drawer','1');"
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    def page(w=390,h=760,touch=True,calm=True,clock=False,theme=None):
        c=b.new_context(viewport={'width':w,'height':h},has_touch=touch,is_mobile=touch,bypass_csp=True,reduced_motion='reduce' if calm else 'no-preference'); p=c.new_page(); p.set_default_timeout(7000); p.on('pageerror',lambda e: errs.append(str(e)+(e.stack or '')[:200])); p.add_init_script(MET); me(p)
        p.goto('http://localhost:8811/index.html'); p.wait_for_timeout(2600); p.evaluate("VAMPCREW.TREES.forEach(t=>{t.when='x'})"); return c,p
    S=lambda p,q:p.evaluate("q=>eval('VAMPS.S.'+q)",q)
    # every line reads, every answer goes somewhere, every step can be reached
    c,p=page(); r=p.evaluate("""()=>{const bad=[];VAMPCREW.SHOOTS.forEach(q=>{const steps={};let cur;q.text.split('\\n').map(l=>l.trim()).filter(Boolean).forEach(l=>{let m;if(m=/^== (\\w+)$/.exec(l)){cur=m[1];steps[cur]={to:[],n:0};return}
      if(!/^(> .+ -> \\w+|!! .+ -> \\w+|-> \\w+|@ .+|(king|girl|rex|silver|dino|fang|dreads|spirit|client|grat|toosie): .+)$/.test(l))bad.push(q.id+' cant read '+l);if(m=/-> (\\w+)$/.exec(l))steps[cur].to.push(m[1]);if(l[0]==='>')steps[cur].n++;if(/\\u2014/.test(l))bad.push('dash '+l)});
      const seen={};(function go(k){if(seen[k])return;if(!steps[k]){bad.push(q.id+' no step '+k);return}seen[k]=1;steps[k].to.forEach(go)})('start');['back','studio','got','kept'].forEach(k=>(function go(k){if(seen[k])return;if(!steps[k]){bad.push(q.id+' no step '+k);return}seen[k]=1;steps[k].to.forEach(go)})(k));
      Object.keys(steps).forEach(k=>{if(!seen[k])bad.push(q.id+' cant reach '+k);if(steps[k].n&&steps[k].n!==2)bad.push(q.id+' '+k+' has '+steps[k].n+' answers')})});return bad}"""); ok('all five read clean',not r,r)
    def play(p,choose,stopat=None,each=None):
        """walks a scene. choose(list of answers) -> index"""
        said=[]
        for k in range(400):
            q=p.evaluate("(()=>{const d=document.querySelector('.sho');if(!d)return null;const b=d.querySelector('.sho-b');return {say:b.hidden?'':d.querySelector('.sr').textContent,next:!!d.querySelector('.sho-f')&&!b.hidden,pick:[...d.querySelectorAll('.sho-r .btn')].map(e=>e.textContent),photo:!!d.querySelector('.sho-p')}})()")
            if q is None: return said
            if q['say'] and (not said or said[-1]!=q['say']): said.append(q['say'])
            if each: each(q)
            if stopat and stopat(q): return said
            if q['photo']: p.click('.sho-p')
            elif q['pick']:
                i=choose(q['pick'])
                if i is None: p.keyboard.press('ArrowRight')
                else: p.locator('.sho-r .btn').nth(i).click()
            elif q['next']: p.keyboard.press('ArrowRight')
            p.wait_for_timeout(25)
        raise Exception('stuck '+str(q))
    good=lambda l:0 if l[0]!="I'm reporting you." else 1
    # ---- report them: they go quiet, they leave, they like you less, they come back
    p.evaluate("location.hash='#missions'"); p.wait_for_timeout(700); ok('on the missions page',p.locator('.shox').inner_text().startswith('Photo jobs')); g0=S(p,'gems'); like=p.evaluate("[VAMPB.pts('king'),VAMPB.pts('girl')]")
    p.locator('.shox .btn').click(); said=play(p,lambda l:0,stopat=lambda q:q['pick']==['OKAY']); ok('report: they go quiet',said[-2:]==['KING VAMP: says nothing','VAMP GIRL: says nothing'],said[-3:]); p.screenshot(path=OUT+'/report.png'); p.locator('.sho-r .btn').click(); p.wait_for_timeout(300)
    l2=p.evaluate("[VAMPB.pts('king'),VAMPB.pts('girl')]"); ok('respect lost',l2!=like and l2[1]<like[1],(like,l2)); ok('no pay for that',S(p,'gems')==g0); ok('card says wait',"not speaking to you" in p.locator('.shox').inner_text() and not p.locator('.shox-c .btn').count(),p.locator('.shox-c').inner_text()[:90]); p.evaluate("VAMPS.S.shoot.mice.until=1;VAMPS.redraw();VAMPSHOOT.open('mice')")
    # ---- they come back. Let the mice go
    said=play(p,lambda l:1 if 'TAKE THE PICTURE' in l else (None if l==['INTERRUPT'] else 0)); ok('they come back',any('We forgive you' in x for x in said)); ok('nobody interrupted',any('movements' in x for x in said) and not any('cameras shoot' in x for x in said)); ok('the man',any('you are the man' in x for x in said)); p.wait_for_timeout(3000); ok('the cut',S(p,'gems')==g0+3,(g0,S(p,'gems'))); ok('not done',S(p,"shots").get('mice') is None and S(p,'shoot').get('mice')['k']=='kept')
    # ---- go again, take it
    p.evaluate("VAMPS.S.shoot.mice.until=1;VAMPS.redraw()"); p.evaluate("location.hash='#missions'"); p.wait_for_timeout(500); ok('try again',p.locator('.shox-c .btn').inner_text()=='TRY AGAIN'); p.locator('.shox-c .btn').click(); p.wait_for_timeout(300); p.add_script_tag(path=AX); viol=[]
    def ax(q):
        if len(q['pick'])==2 or q['photo'] or q['next'] and len(viol)<1: viol.append(p.evaluate("async()=>(await axe.run('.sho')).violations.map(v=>v.id)"))
    said=play(p,lambda l:0,each=ax); ok('axe in the scene',viol and not any(viol),viol[:3]); ok('straight to the studio',not any('immortal' in x for x in said)); p.wait_for_selector('.raise'); t=p.locator('.raise').inner_text(); ok('announcement',all(x in t for x in('You got promoted','Coffee Runner','20','gems an hour','+55 gems up front')),t.replace('\n',' | ')); ok('paid up front',S(p,'gems')==g0+3+55,S(p,'gems')-g0); v=p.evaluate("async()=>(await axe.run('.raise')).violations.map(v=>v.id)"); ok('axe announcement',not v,v); p.screenshot(path=OUT+'/raise.png'); p.locator('.raise .btn').click(); p.wait_for_timeout(300); ok('rate',p.evaluate("VAMPPAY.rate()")==20); p.locator('.shox').scroll_into_view_if_needed(); p.screenshot(path=OUT+'/card.png'); ok('photo kept',p.locator('.shox-g img').count()==1); ok('next one up','Fridge' in p.locator('.shox-c').inner_text())
    # ---- the other four, with interrupts
    for i in('sandwich','sleep','band','profile'):
        p.evaluate("i=>VAMPSHOOT.open(i)",i); said=play(p,lambda l:0); p.wait_for_selector('.raise'); t=p.locator('.raise').inner_text().replace('\n',' | '); print('   ',i,len(said),'lines |',t[:150]); p.locator('.raise .btn').click(); p.wait_for_timeout(150); ok('done '+i,i in S(p,'shots') and any(x.startswith('You:') for x in said))
    ok('job and pay',(S(p,'job'),p.evaluate('VAMPPAY.rate()'))==(4,55),(S(p,'job'),p.evaluate('VAMPPAY.rate()'))); ok('nothing left',p.evaluate("VAMPSHOOT.current()") is None and p.evaluate("VAMPSHOOT.offer(['king','girl'])") is None)
    p.evaluate("VAMPS.S.job=8;VAMPS.S.side.count=99"); ok('top is 100',p.evaluate("VAMPPAY.rate()")==100); c.close()
    # ---- the clock: an hour is an hour, stops when you're gone, three hours a day, no pay for a sleeping laptop
    c,p=page(1280,800,False); p.evaluate("""()=>{const D=Date;window.OFF=new D(2026,11,26,9,0,0)-D.now();window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+window.OFF)}static now(){return D.now()+window.OFF}};VAMPS.S.job=5;VAMPS.S.side.count=20;VAMPS.S.clock=null;
      window.pass=(sec,act)=>{for(let i=0;i<sec/10;i++){window.OFF+=10000;if(act)dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));VAMPPAY.tick()}}}""")
    R=p.evaluate("VAMPPAY.rate()"); G=S(p,'gems'); hour=lambda a:p.evaluate("a=>pass(3600,a)",a); p.evaluate("pass(10,1)"); z=S(p,'clock.got')
    hour(1); e1=S(p,'clock.got'); ok('an hour pays an hour',abs(e1-z-R)<=1,(e1,R)); ok('and it lands in your gems',S(p,'gems')-G==e1,(S(p,'gems')-G,e1)); hour(0); e2=S(p,'clock.got')-e1; ok('walk away and it stops',0<e2<=R*6/60+1,e2); hour(1); hour(1); hour(1); ok('three hours a day',abs(S(p,'clock.got')-3*R)<=1,(S(p,'clock.got'),3*R)); p.evaluate("window.OFF+=20*3600000;dispatchEvent(new KeyboardEvent('keydown',{key:'Shift'}));VAMPPAY.tick()"); ok('new day, and no pay for the night',S(p,'clock.got')<=1,S(p,'clock')); c.close()
    # ---- fits everywhere, words and answers on the screen
    for n,w,h,t in(('small',320,568,True),('side',844,390,True),('tablet',820,1180,True),('wide',1920,1000,False)):
        c,p=page(w,h,t); off=[]
        def fit(q):
            r=p.evaluate("[...document.querySelectorAll('.sho-b:not([hidden]),.sho-b:not([hidden]) button,.sho-r .btn,.sho-x,.sho-p')].filter(e=>e.offsetHeight&&getComputedStyle(e).visibility!='hidden').filter(e=>{const r=e.getBoundingClientRect();return r.x<-12||r.y<-1||r.right>innerWidth+12||r.bottom>innerHeight+1||(e.tagName=='BUTTON'&&r.height<44)}).map(e=>e.className+e.textContent.slice(0,20))"); off.extend(r)
        p.evaluate("VAMPSHOOT.open('mice')"); shot=[0]
        def each(q):
            fit(q)
            if 'TAKE THE PICTURE' in q['pick'] and not shot[0]: shot[0]=1; p.wait_for_timeout(200); p.screenshot(path=f'{OUT}/{n}.png')
        play(p,good,each=each); ok('fits '+n,not off,off[:4]); c.close()
    # ---- vamp and light announcement, missions page
    for th in('light','vamp'):
        c,p=page(1280,800,False); p.evaluate("t=>{if(document.documentElement.dataset.mode!==t)document.getElementById('mode').click();location.hash='#missions'}",th); p.wait_for_timeout(700); p.screenshot(path=f'{OUT}/page-{th}.png'); p.evaluate("VAMPPAY.tell({promo:true,title:'Night Manager',who:'girl',say:'Here is the key.',was:35,now:45,gems:40})"); p.wait_for_selector('.raise'); p.add_script_tag(path=AX); v=p.evaluate("async()=>(await axe.run('.raise,.shox,.jobx')).violations.map(v=>v.id+' '+v.nodes[0].target)"); ok('axe '+th,not v,v); p.screenshot(path=f'{OUT}/raise-{th}.png'); c.close()
    # ---- somebody brings it up while they wander
    c,p=page(calm=False); p.evaluate("VAMPCREW.test.time(13*60);VAMPCREW.watch(VAMPSHOOT.offer(['girl']))"); p.wait_for_selector("text=Yeah, what's up?"); p.locator('button',has_text="Yeah, what's up?").click(); p.wait_for_selector('.sho.up'); ok('she takes you there',1); p.keyboard.press('Escape'); p.wait_for_timeout(300); ok('Escape leaves',not p.locator('.sho').count()); c.close(); b.close()
print('errors',errs); print('ALL GOOD' if not bad and not errs else 'BAD: '+', '.join(bad))
