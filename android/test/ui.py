import json, os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); os.makedirs('out', exist_ok=True)
from playwright.sync_api import sync_playwright
from datetime import date
T=(date.today()-date(1970,1,1)).days
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox','--allow-file-access-from-files'])
    pg=b.new_page(viewport={'width':393,'height':851},device_scale_factor=2)
    pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:errs.append(m.text) if m.type=='error' else None)
    pg.goto('file://' + os.path.abspath('assets/index.html'))
    pg.screenshot(path='out/s1.png')
    pg.screenshot(path='out/s1full.png',full_page=True)
    st=lambda: json.loads(pg.evaluate('localStorage.getItem("s")'))
    ok=lambda c,m: print(('ok   ' if c else 'FAIL ')+m)
    first=pg.locator('.name').first.inner_text()
    # weights
    pg.locator('.pill').first.click(); pg.get_by_label('Weight in pounds').fill('72,5 lb'); pg.get_by_role('button',name='Save').click()
    ok(st()['weights'][first]==[[T,72.5]],'typed weight saved')
    pg.get_by_label('Weight in pounds').fill('abc'); pg.get_by_role('button',name='Save').click(); ok('Type a number' in pg.locator('.err').inner_text(),'bad weight refused')
    pg.get_by_role('button',name='+5 lb').click(); ok(st()['weights'][first]==[[T,77.5]],'+5 replaces today')
    pg.get_by_label('Next exercise').click(); ok(pg.locator('.sheet h2').inner_text()!=first,'next exercise')
    pg.get_by_label('Swap for another').click(); sw=pg.locator('.sheet h2').inner_text(); pg.evaluate('back()'); ok(sw in pg.locator('.name').all_inner_texts(),'swap shows in list: '+sw)
    # tick logs last weight
    pg.evaluate('''([n,t])=>{S.weights[n]=[[t-7,60],[t-3,65]];save();render()}''',[first,T])
    pg.locator('.tick').first.click(); ok(st()['weights'][first][-1]==[T,65,1] and first in st()['done'][str(T)],'tick logs weight')
    pg.locator('.tick').first.click(); ok(st()['weights'][first][-1]==[T-3,65],'untick takes it back')
    # add
    n=pg.locator('.row').count()
    pg.get_by_text('+ Add exercise').click(); pg.get_by_label('Exercise',exact=True).fill('<b>Cable crunch</b>'); pg.screenshot(path='out/s3.png'); pg.locator('.go.wide').click()
    ok(pg.locator('.row').count()==n+1 and '<b>Cable crunch</b>' in pg.locator('.name').all_inner_texts(),'exercise added, text not run as HTML')
    pg.get_by_text('+ Add exercise').click(); pg.get_by_label('Exercise',exact=True).fill('<b>cable crunch</b>'); pg.locator('.go.wide').click(); ok('already' in pg.locator('.err').inner_text(),'duplicate refused'); pg.evaluate('back()')
    pg.locator('.pill').last.click(); pg.get_by_text('Remove from').click(); ok(pg.locator('.row').count()==n,'added one removed')
    pg.locator('.pill').nth(2).click(); pg.get_by_text('Remove from').click(); ok(pg.locator('.row').count()==n-1,'built-in one removed'); pg.get_by_text('Bring back').click(); ok(pg.locator('.row').count()==n,'and brought back')
    # backup
    saved=pg.evaluate('JSON.stringify({app:"todays-workout",data:S})'); pg.evaluate('S=clean({});save();render()')
    pg.get_by_text('Back up or restore').click(); pg.get_by_label('Backup text').fill('nope'); pg.locator('.line').click(); ok("isn't a backup" in pg.locator('.err').inner_text(),'bad backup refused')
    pg.get_by_label('Backup text').fill(saved); pg.locator('.line').click(); pg.locator('.line').click(); ok(st()['weights'][first][-1]==[T-3,65],'backup restored')
    # damaged data
    pg.evaluate('localStorage.setItem("s",\'{"plan":"Z","weights":{"x":5},"done":[1],"added":{"1":[[1]]}}\')'); pg.reload(); ok(pg.locator('.week button').count()==7 and st()['plan']=='Z' and pg.evaluate('S.plan')=='A' and pg.evaluate('JSON.stringify([S.weights,S.done])')=='[{},{}]','damaged data still opens')
    # profiles
    names=lambda: pg.locator('.sheet .row .name' if pg.locator('.sheet').count() else '.row .name').all_inner_texts()
    act=lambda n: pg.get_by_role('button',name=n,exact=True).click()
    pg.evaluate('S=clean({});S.swaps["A1-1"]=1;S.added["1"]=[["Plank","3 × 60 s","60 s"]];S.weights["Plank"]=[[1,10]];shown=week()[0];save();render()')
    was=names(); act('Edit workouts'); act('Save as new'); pg.get_by_label('Profile name').fill('Summer'); act('Save profile')
    pg.evaluate('back()'); ok(names()==was and pg.locator('.chip').inner_text()=='Summer','saved profile keeps swaps and own exercises')
    act('Edit workouts'); pg.locator('.opt',has_text='Mon').last.click(); pg.get_by_label('Workout name').fill('Chest day')
    pg.get_by_label('Move down '+was[0]).click(); ok(names()[:2]==[was[1],was[0]],'reorder')
    pg.get_by_label('Edit Plank').click(); pg.get_by_label('Exercise',exact=True).fill('Side plank'); pg.get_by_text('Move its weight log').click(); pg.get_by_label('Sets').fill('4'); act('Save')
    x=st(); ok(x['profiles']['p1']['days']['1']['l'][-1]==['Side plank','4 × 60 s','60 s'] and 'Side plank' in x['weights'] and 'Plank' not in x['weights'],'exercise edited, weights moved')
    pg.get_by_label('Remove '+was[2]).click(); ok(was[2] not in names(),'exercise removed')
    pg.evaluate('back()'); ok(pg.locator('.sheet h2').inner_text()=='Edit workouts','back goes one step'); pg.evaluate('back()')
    ok(pg.locator('h1').inner_text().lower()=='chest day' and names()[0]==was[1],'edited day shows'); shared=pg.evaluate('JSON.stringify({app:"todays-workout",profile:own()})')
    act('Edit workouts'); pg.locator('.opt',has_text='6-day plan').click(); pg.evaluate('back()'); ok(names()==was,'loading the built-in plan leaves it as it was')
    act('Edit workouts'); act('New blank'); pg.get_by_label('Profile name').fill('Blank'); act('Create'); pg.evaluate('back()'); ok(names()==[] and pg.locator('h1').inner_text().lower()=='rest day','blank profile')
    act('+ Add exercise'); pg.get_by_label('Exercise',exact=True).fill('Row'); pg.locator('.go.wide').click(); ok(names()==['Row'] and 'added' in st() and '1' in st()['added'],'add goes to the profile only')
    act('Edit workouts'); act('Import'); pg.get_by_label('Backup text').fill('{"app":"todays-workout","profile":5}'); act('Import'); ok("isn't a backup" in pg.locator('.err').inner_text(),'bad profile refused')
    pg.get_by_label('Backup text').fill(shared); act('Import'); ok(st()['active']=='p3' and st()['profiles']['p3']['name']=='Summer 2','shared profile imported beside its twin')
    act('Rename'); pg.get_by_label('Profile name').fill('Copy'); act('Save'); act('Delete'); act('Tap to delete'); ok('p3' not in st()['profiles'] and st()['active']=='' and len(st()['profiles'])==2,'rename and delete')
    pg.evaluate('openFrom(week()[3],null,true)'); ok(pg.locator('.sheet h2').inner_text()=='Thursday','the widget opens the editor on its day'); pg.evaluate('back();back()')
    bad=pg.evaluate("""()=>{const s=clean({active:"__proto__",profiles:{p1:{name:7,days:{1:{t:5,l:[[1,2,3],["A","1 × 1","1 s"],["a","2 × 2","2 s"]]}}},p2:"x",constructor:{days:{}}}});return [s.active,Object.keys(s.profiles),s.profiles.p1.days[1].l.length,s.profiles.p1.name]}""")
    ok(bad==['',['p1'],1,'My plan'],'damaged profiles are cleaned')
    # sizes and days: overflow
    pg.evaluate('''t=>{S=clean({});S.weights["Incline DB press"]=[[t-28,55],[t-21,60],[t-14,60],[t-7,65],[t,70]];S.done[t]=["Incline DB press","Cable fly"];save();render()}''',T)
    pg.screenshot(path='out/s2.png')
    pg.evaluate('openLift("Incline DB press")'); pg.screenshot(path='out/s4.png'); pg.evaluate('back()')
    for w in (320,360,393,800):
        pg.set_viewport_size({'width':w,'height':760})
        for pl in 'ABCX':
            for d in range(7):
                o=pg.evaluate('''([p,d])=>{if(p==="X"){S.active="p9";S.profiles.p9=cleanProfile({name:"A very long profile name here",days:Object.fromEntries([0,1,2,3,4,5,6].map(i=>[i,{t:"Conditioning and abs",l:[["Single-arm half-kneeling landmine press","20 × 100–120","3–4 min"]]}]))})}else{S.active="";S.plan=p}shown=week()[d];render();return [document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll(p==="X"?"h1":".week b,.stats b,h1")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)]}''',[pl,d])
                if o[0] or o[1]: print('FAIL overflow',w,pl,d,o)
    pg.set_viewport_size({'width':393,'height':851}); pg.evaluate('S.active="";S.plan="A";shown=week()[6];render()'); pg.screenshot(path='out/s5.png')
    # what every day shows, for the native side to match
    cases=pg.evaluate('''t=>{const out=[];const base={swaps:{"A1-1":1,"B2-0":2,"C6-3":1},hidden:{"A3-2":1,"B5-0":1},added:{"0":[["Walk","1 × 30","0 s"]],"2":[["Café raise","3 × 10","90 s"]]},weights:{"Café raise":[[t-2,72.5]],"Leg press":[[t-1,0]]},done:{}};for(const p of ORDER){S=clean({...base,plan:p});const st=JSON.stringify(S);for(let w=0;w<7;w++)out.push([st,w,listOf(w).map(e=>[e.n,e.s,e.r,weightOf(e.n)===null?null:lb(weightOf(e.n))])])}
      S=clean({...base,plan:"B",active:"p2",profiles:{p1:{name:"x",days:{}},p2:{name:"Été",days:{1:{t:"Chest day",l:[["Leg press","3 × 5","2 min"],["Café raise","3 × 10","90 s"]]},4:{t:"",l:[["Row","3 × 8","90 s"]]},5:{t:"Named but empty",l:[]}}}}});{const st=JSON.stringify(S);for(let w=0;w<7;w++)out.push([st,w,listOf(w).map(e=>[e.n,e.s,e.r,weightOf(e.n)===null?null:lb(weightOf(e.n))])])}const titles=out.map(([st,w])=>{S=clean(JSON.parse(st));return [workOf(w)[0],planName()]});const ticks=[];S=clean({...base,plan:"A"});for(const n of ["Café raise","Leg press","Café raise","Dips"]){const b=JSON.stringify(S);tick(t,n);ticks.push([b,t,n,JSON.stringify(S)])}return {t,out,titles,ticks,days:week().map(d=>[d,wdOf(d)])}}''',T)
    json.dump(cases,open('out/cases.json','w'))
    b.close()
print('page errors:',errs)
