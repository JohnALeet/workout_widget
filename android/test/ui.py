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
    # sizes and days: overflow
    pg.evaluate('''t=>{S=clean({});S.weights["Incline DB press"]=[[t-28,55],[t-21,60],[t-14,60],[t-7,65],[t,70]];S.done[t]=["Incline DB press","Cable fly"];save();render()}''',T)
    pg.screenshot(path='out/s2.png')
    pg.evaluate('openLift("Incline DB press")'); pg.screenshot(path='out/s4.png'); pg.evaluate('back()')
    for w in (320,360,393,800):
        pg.set_viewport_size({'width':w,'height':760})
        for pl in 'ABC':
            for d in range(7):
                o=pg.evaluate('''([p,d])=>{S.plan=p;shown=week()[d];render();return [document.documentElement.scrollWidth>innerWidth,[...document.querySelectorAll(".week b,.stats b,h1")].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent)]}''',[pl,d])
                if o[0] or o[1]: print('FAIL overflow',w,pl,d,o)
    pg.set_viewport_size({'width':393,'height':851}); pg.evaluate('S.plan="A";shown=week()[6];render()'); pg.screenshot(path='out/s5.png')
    # what every day shows, for the native side to match
    cases=pg.evaluate('''t=>{const out=[];const base={swaps:{"A1-1":1,"B2-0":2,"C6-3":1},hidden:{"A3-2":1,"B5-0":1},added:{"0":[["Walk","1 × 30","0 s"]],"2":[["Café raise","3 × 10","90 s"]]},weights:{"Café raise":[[t-2,72.5]],"Leg press":[[t-1,0]]},done:{}};for(const p of ORDER){S=clean({...base,plan:p});const st=JSON.stringify(S);for(let w=0;w<7;w++)out.push([st,w,listOf(w).map(e=>[e.n,e.s,e.r,weightOf(e.n)===null?null:lb(weightOf(e.n))])])}
      const ticks=[];S=clean({...base,plan:"A"});for(const n of ["Café raise","Leg press","Café raise","Dips"]){const b=JSON.stringify(S);tick(t,n);ticks.push([b,t,n,JSON.stringify(S)])}return {t,out,ticks,days:week().map(d=>[d,wdOf(d)])}}''',T)
    json.dump(cases,open('out/cases.json','w'))
    b.close()
print('page errors:',errs)
