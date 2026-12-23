# Builds the writing sheet: python3 tools/sheet.py vamp.json out.xlsx
import json,sys
from openpyxl import Workbook
from openpyxl.styles import Font,PatternFill,Alignment
from openpyxl.worksheet.datavalidation import DataValidation
from openpyxl.worksheet.table import Table,TableStyleInfo
from openpyxl.utils import get_column_letter as L
d=json.load(open(sys.argv[1])); K=d['K']; C=K['CAST']
nm={k:v['name'] for k,v in C.items()}; nm.update(halo=K['HALO']['name'],vampy=K['VAMPY']['name'],lead='SHIFT LEAD',tempo='TEMPO',you='YOU')
CREW=['rex','silver','dino','girl','king','fang','dreads','spirit']; WHO=[nm[x] for x in CREW]+['HALO','VAMPY','SHIFT LEAD','TEMPO']
MOODS=['heart','vein','sweat','spark','q','ex','dots','note','moon','steam','gloom','fire','crown','gem']
STAT=['In the game','New','Change this','Cut']
EV={'visit':'Visit pages','song':'Play different songs','beat':'Play different beats','light':'Vote LIGHT','vamp':'Vote VAMP','voted':'Vote on different songs','comment':'Comment on songs','react':'React to posts','follow':'Follow people','group':'Talk in groups','open':'Open posts in explore','lights':'Flip light / vamp mode','hider':'Catch people hiding','tempo':'Catch TEMPO','late':'Show up 11 PM to 5 AM'}
wb=Workbook(); wb.remove(wb.active); n=0
def tab(name,heads,rows,widths,drops={},spare=12,stat=True):
    global n; ws=wb.create_sheet(name); n+=1
    if stat: heads=heads+['Status','Your notes']; rows=[list(r)+['In the game',None] for r in rows]; widths=widths+[14,34]; drops={**drops,'Status':STAT}
    ws.append(heads)
    for r in rows: ws.append([("'"+x if isinstance(x,str) and x[:1] in '=+' else x) for x in r])
    for i,w in enumerate(widths): ws.column_dimensions[L(i+1)].width=w
    for c in ws[1]: c.font=Font(bold=True); c.fill=PatternFill('solid',fgColor='F3F3F3'); c.alignment=Alignment(vertical='center',wrap_text=True)
    for row in ws.iter_rows(min_row=2):
        for c in row: c.alignment=Alignment(wrap_text=True,vertical='top')
    ws.freeze_panes='A2'; last=len(rows)+1
    for h,opts in drops.items():
        dv=DataValidation(type='list',formula1='"'+','.join(opts)+'"',allow_blank=True,showErrorMessage=False); assert len(dv.formula1)<257,(name,h,len(dv.formula1)); ws.add_data_validation(dv); col=L(heads.index(h)+1); dv.add(f'{col}2:{col}{last+spare}')
    if rows:
        t=Table(displayName='T%d'%n,ref=f'A1:{L(len(heads))}{last}'); t.tableStyleInfo=TableStyleInfo(name=None); ws.add_table(t)
    return ws
def hr(h): h=round(h*2)/2%24; m=int(h%1*60); H=int(h); return '%d%s %s'%((H%12) or 12,':%02d'%m if m else '','AM' if H<12 else 'PM')
tier=lambda p:[t[1] for t in K['TIERS'] if p>=t[0]][-1]
opens={w:[] for w in CREW}
for t in K['TREES2']: opens[t['who']].append((t['min'],'a new question tree'))
for q in K['SIDE2']: opens[q['needs'][0]].append((q['needs'][1],'side quest "%s"'%q['title']))
for i in K['ROOM']:
    if i.get('need'): opens[i['need'][0]].append((i['need'][1],'for your studio: '+i['name']))
for q in K['MAIN']: opens[q['needs'][0]].append((q['needs'][1],'main story ch. %d'%q['ch']))
ws=wb.create_sheet('Start here')
for r in [['How to use this'],['Every tab is what the game says right now. Change it, add to it, then tell me "pull the sheet" and I put it in word for word.'],[None],
 ['To add something','Type it in the first empty row at the bottom of a tab and set Status to New.'],['To fix something','Type over it and set Status to Change this.'],['To kill something','Set Status to Cut. Leave the words there so I know which one.'],[None],
 ['Tab','What to add there'],['Characters','Names, jobs, moods, how they talk. Five of the names are still my placeholders.'],['Main story','The big one, in order. New chapters go after 8, or start a second story.'],['Side quests','Somebody asks, you do it, you go find whoever pays.'],['Question trees','They ask, you pick. One row per answer. "Goes to" is the name of the next step.'],['Longer talks','A few lines in a row. The arrow goes to the next one.'],['One-liners','One person, one line, at a moment.'],['Two people talking','Conversations between them. One row per line, in order.'],['Music taste','What each person thinks when a genre comes on.'],['Triggers','You did something, so somebody feels something. This is where the points come from.'],['Studio','Furniture, walls and floors, and what opens them.'],['Words you can use','The list of moments, emotions and quest counters the game understands. Want one that is not there? Write it anyway and I will build it.'],[None],
 ['Three rules that keep it good','Under about 80 characters a line. They go by the genre tag, they cannot hear the song. No real people or brands.']]: ws.append(r)
ws.column_dimensions['A'].width=30; ws.column_dimensions['B'].width=95
ws['A1'].font=Font(bold=True,size=14)
for r in ws.iter_rows(min_row=4):
    for c in r: c.alignment=Alignment(wrap_text=True,vertical='top')
for r in (4,5,6,8,21): ws.cell(r,1).font=Font(bold=True)
ws.cell(8,2).font=Font(bold=True)
rows=[]
for w in CREW+['halo','vampy']:
    T=K['TASTE'][w]; c=C.get(w) or {'name':nm[w],'role':K[w.upper()]['role'],'actA':'runs the day tour' if w=='halo' else 'runs the night tour','actB':'argues with VAMPY' if w=='halo' else 'argues with HALO','voice':'Management voice. Laminates things. Thinks naps are alignment.' if w=='halo' else 'Slept in his suit. Dry. Technically your boss.'}
    r=d['ROTA'].get(w); hrs=hr(r[0])+' to '+hr(r[1]) if r else ('8 AM to 8 PM' if w=='halo' else '8 PM to 8 AM')
    rows.append([c['name'],'placeholder' if w in('fang','silver','spirit','dino','dreads','halo') else 'final',c['role'],hrs,T['base'],c['voice'],', '.join(T['love']),', '.join(T['like']),', '.join(T['hate']) or 'nothing',c['actA'],c['actB'],K['START'][w],'\n'.join('%d%% (%s): %s'%(a,tier(a),b) for a,b in sorted(opens.get(w,[])))])
tab('Characters',['Name','Name is','Job','On shift (Miami time)','Usual mood','How they talk','Loves','Likes',"Can't stand",'Does this','And this','Starts at %','What opens as they like you more'],rows,[14,12,18,20,14,44,20,24,16,24,22,10,46],{'Name is':['final','placeholder']},4)
def qr(q,ch=False):
    r=[q['title'],nm[q['from']],nm[q['to']],q['how'],EV[q['ev']],', '.join(q.get('of',[])) or None,q['goal'],(nm[q['needs'][0]] if q.get('needs') else None),(q['needs'][1] if q.get('needs') else None),q['offer'],q['pay'],q['yes'],q['no'],q['page'],q['hint'],q['claim'],q['gems'],q['xp']]
    return [q['ch']]+r if ch else r
QH=['Title','Who asks','Who pays','What you do','What the game counts','Which pages','How many','Needs this person','to like you this much %','They ask','"What\'s it pay?"','You say yes','You say no','Where to find who pays','The hint','They pay you','Gems','XP']; QW=[22,14,14,30,22,20,9,14,12,44,34,34,34,16,30,44,8,8]
pp=[x for x in WHO if x!='SHIFT LEAD']
dd={'Who asks':WHO,'Who pays':WHO,'What the game counts':list(EV.values())[:9]}
dd={'Who asks':WHO,'Who pays':WHO,'Needs this person':pp}
tab('Main story',['Chapter']+QH,[qr(q,1) for q in K['MAIN']],[9]+QW,dd,10)
tab('Side quests',QH,[qr(q) for q in K['SIDE']+K['SIDE2']],QW,dd,25)
ans={(a[0],a[1],a[2]):a[3] for a in K['ANSWERS']}; rows=[]
for t in K['TREES']+K['TREES2']:
    for k,x in t['nodes'].items():
        P=x.get('pick') or [None]
        for i,p in enumerate(P):
            f=i==0
            rows.append([t['id'],nm[t['who']],t['when'] if k=='start' and f else None,t.get('min',0) if k=='start' and f else None,k,x['say'] if f else None,x.get('mood') if f else None,p[0] if p else None,(p[1] or 'ends') if p else 'ends',(p[3] if p and len(p)>3 else ans.get((t['id'],k,p[0])) if p else None),(p[2] or None) if p and len(p)>2 else None])
tab('Question trees',['Tree','Who asks','When it can happen','Needs %','Step','They say','Emotion','Your answer','Goes to','Points','Also does'],rows,[18,14,20,9,12,50,10,32,12,8,18],{'Who asks':WHO,'Emotion':MOODS},60)
rows=[]
for i,t in enumerate(K['TALKS']):
    s=t['say']+[None]*(6-len(t['say'])); rows.append([nm[t['who']],t['min'],tier(t['min'])]+s)
tab('Longer talks',['Who','Needs %','Level','Line 1','Line 2','Line 3','Line 4','Line 5','Line 6'],rows,[14,9,18,40,40,40,40,30,30],{'Who':WHO},30)
tab('One-liners',['Who','When','Line','Emotion'],[[nm[l[0]],l[1],l[2],l[3] if len(l)>3 else None] for l in sorted(K['LINES'],key=lambda l:CREW.index(l[0]))],[14,20,70,10],{'Who':WHO,'Emotion':MOODS},60)
rows=[]
def conv(kind,name,when,talk):
    for i,l in enumerate(talk): rows.append([kind,name,when if i==0 else None,i+1,nm[l[0]],l[1]])
cn={}
for c in K['CHATS']:
    a=' and '.join(nm[x] for x in c['with']); cn[a]=cn.get(a,0)+1; conv('Conversation','%s #%d'%(a,cn[a]),c.get('when') or 'any time',c['talk'])
for s in K['STORIES']:
    for i,p in enumerate(s['parts']): conv('Running story','%s, part %d'%(s['id'],i+1),'next time they meet',p)
for i,t in enumerate(K['LEADS']['TALKS']): conv('Shift leads','HALO and VAMPY #%d'%(i+1),t['when'],t['talk'])
tab('Two people talking',['Kind','Which one','When','Line','Who','What they say'],rows,[16,30,18,7,14,64],{'Kind':['Conversation','Running story','Shift leads'],'Who':WHO},60)
rows=[]
for w in CREW+['halo','vampy']:
    T=K['TASTE'][w]
    for kind,lab in (('love','loves'),('like','likes'),('hate',"can't stand")):
        for g in T[kind]: rows.append([nm[w],lab,g,None])
        S=T['say'].get(kind,[])
        base=len(rows)-len(T[kind])
        for i,s in enumerate(S):
            if i<len(T[kind]): rows[base+i][3]=s
            elif T[kind]: rows.append([nm[w],lab,T[kind][0],s])
tab('Music taste',['Who','Feeling','Genre tag','What they say when it comes on'],rows,[14,14,16,64],{'Who':WHO[:10],'Feeling':['loves','likes',"can't stand"],'Genre tag':K['GENRES']},30)
wm={'them':'Whoever it happened with','giver':'Whoever gave the quest','payer':'Whoever pays'}
tab('Triggers',['When this happens','Who cares','Points','Most times a day','Face they make','Mood it leaves them in'],[[r['note'],nm.get(r['who']) or wm[r['who']],r['pts'],r['cap'] or 'no limit',r['feel'],r['mood']] for r in K['RULES']],[56,26,8,14,14,26],{'Face they make':MOODS},30)
tab('Studio',['Piece','Where it goes','Price in gems','Or a gift from','when they like you this much %'],[[i['name'],{'wall':'Wallpaper','floor':'Floor','thing':'On the floor','flat':'Flat on the floor','hang':'On the wall','room':'Bigger room'}[i['kind']],0 if i.get('free') else i.get('gems'),nm[i['need'][0]] if i.get('need') else ('Main story, chapter 8' if i.get('main') else None),i['need'][1] if i.get('need') else None] for i in K['ROOM']],[32,18,14,22,20],{'Where it goes':['Wallpaper','Floor','On the floor','Flat on the floor','On the wall','Bigger room']},30)
W=[['Moment','idle','Nothing is happening'],['Moment','poke','You tapped them'],['Moment','caught','You found them hiding'],['Moment','called','You tapped them in the shift panel'],['Moment','play / beat / song / end / replay','You played something, or it ended'],['Moment','light / vamp','You voted'],['Moment','sent','You uploaded'],['Moment','win','Somebody won a mission'],['Moment','shop / bought','You are in the shop, or bought something'],['Moment','studios / people / missions','You are on that page'],['Moment','back','You came back after a while'],['Moment','day / night / late / morning','Time in Miami'],['Moment','sit / swing / stroll / nap / actA / actB','What they are doing'],['Moment','toolong','You have been here for ages'],['Moment','artist / producer / fan / new / rich / broke / work / nowork','Who you are'],['Moment','use + for both, ! for not','idle+night+!producer']]
W+=[['Emotion',m,x] for m,x in zip(MOODS,['love','angry vein','nervous','sparkle','question','surprised','speechless','music','sleepy','annoyed','sad','hyped','royal','money'])]
W+=[['Quest counter',v,None] for v in EV.values()]
W+=[['Answer can also','#missions (or any page)','Takes them there'],['Answer can also','work:on','Puts LOOKING FOR WORK on their page'],['Answer can also','role:producer','Sets what they do'],['Answer can also','beats','Shows producers taking work'],['Answer can also','gems:5','Gives gems, once a day'],['Answer can also','break','The crew goes quiet for a while']]
W+=[['Like level',t[1],'from %d%%'%t[0]] for t in K['TIERS']]
W+=[['Fill-in','{title} {name} {bpm} {key} {spot} {color}','Only shows when the game really knows it']]
tab('Words you can use',['Kind','Word','What it means'],W,[18,50,44],{},0,False)
wb.save(sys.argv[2])
for ws in wb: print(ws.title,ws.max_row,ws.max_column)
