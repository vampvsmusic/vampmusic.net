import sys; sys.path.insert(0,'/home/claude/vampmusic.net/tools/tests')
from playwright.sync_api import sync_playwright
from v1h import me
import subprocess,os
if not os.path.exists('/tmp/ax/node_modules/axe-core'): subprocess.run('mkdir -p /tmp/ax && cd /tmp/ax && npm i axe-core >/dev/null 2>&1',shell=True)
AXE=open('/tmp/ax/node_modules/axe-core/axe.min.js').read()
with sync_playwright() as pw:
    b=pw.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox']); er=[]
    # every line and every answer menu in the game: does it stay on screen, off their face, and touching them?
    for w,h,rm in((1280,760,0),(390,780,1),(320,600,1)):
        c=b.new_context(viewport=dict(width=w,height=h),bypass_csp=True,reduced_motion='reduce'); p=c.new_page(); me(p); p.on('pageerror',lambda e:er.append(str(e))); E=p.evaluate; W=p.wait_for_timeout
        p.goto('http://localhost:8811/index.html#feed'); W(2500); E("()=>VAMPCREW.test.clear()"); W(500)
        print(w,E("""async()=>{const K=VAMPCREW,T=K.test,bad={};let n=0,far=0,mx=0,cov=0;const z=ms=>new Promise(r=>setTimeout(r,ms));
        for(const who of ['rex','king','girl']){const a=T.enter(who,'pop',9e5);await z(1500);a.steps=[];
          for(const x of [innerWidth*.2,innerWidth*.5,innerWidth*.85]){a.x=x;
            const L=K.TREES.flatMap(t=>Object.values(t.nodes)).filter(q=>q.pick).sort((p,q)=>q.say.length+q.pick.join('').length-p.say.length-p.pick.join('').length).slice(0,8);
            for(const q of L){a.x=x;T.speak(a,q.say,()=>{},{pick:q.pick,solo:true});await z(90);n++;const s=a.say;if(!s){bad.none=(bad.none||0)+1;continue}
              const m=s.querySelector('.cw-m').getBoundingClientRect(),an=s.querySelector('.cw-a').getBoundingClientRect(),hh=a.hit.getBoundingClientRect();
              const gap=hh.top-m.bottom;if(gap>16)far++;mx=Math.max(mx,(m.width*m.height+an.width*an.height)/innerWidth/innerHeight);
              for(const r of [m,an]) if(r.left<0||r.right>innerWidth||r.top<0||r.bottom>innerHeight) bad.off=(bad.off||0)+1;
              const ov=(A,B)=>A.left<B.right-1&&B.left<A.right-1&&A.top<B.bottom-1&&B.top<A.bottom-1; if(ov(m,an))bad.overlap=(bad.overlap||0)+1; if(ov(an,{left:hh.left+4,right:hh.right-4,top:hh.top+10,bottom:hh.top+50}))bad.face=(bad.face||0)+1;
              s.querySelectorAll('.cw-a button').forEach(e=>{if(e.offsetHeight<44)bad.small=1;if(e.scrollWidth>e.clientWidth+1)bad.clip=(bad.clip||0)+1})}}
          T.clear();await z(400)} return {n,far,mostOfScreen:Math.round(mx*100)+'%',bad}}"""))
        E("()=>{const T=VAMPCREW.test;window.A=T.enter('rex','pop',9e5)}"); W(1500)
        E("()=>{A.steps=[];T0=VAMPCREW.TREES[0].nodes.start;VAMPCREW.test.speak(A,T0.say,()=>{},{pick:T0.pick,solo:true})}"); W(400)
        E(AXE); print('  axe',E("()=>axe.run('.crew',{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}).then(r=>r.violations.map(v=>v.id+' '+v.nodes[0].target+' '+(v.nodes[0].any[0]||{}).message))"))
        E("()=>document.querySelector('.cw-nm').focus()"); f=[]
        for i in range(6): p.keyboard.press('Tab'); f.append(E("()=>(document.activeElement.className||document.activeElement.textContent).slice(0,30)"))
        print('  tab',f); c.close()
    print(er)
