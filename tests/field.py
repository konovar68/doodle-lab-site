"""Integration checks for the public and embedded field tools."""
from functools import partial
from http.server import SimpleHTTPRequestHandler as Handler, ThreadingHTTPServer
import os, shutil, threading
from playwright.sync_api import sync_playwright, expect

def check_field(page, base):
    errors=[]
    page.on('pageerror',lambda error:errors.append(str(error)))
    page.set_default_timeout(7500)
    page.goto(base+'#evidence')
    expect(page.locator('#chosenOrder')).to_contain_text('подтверждён')
    expect(page.locator('#chosenOrder a')).to_have_count(3)
    page.click('#resetCards')
    for key in ['24-6','24-5']:
        page.select_option('#chooseCard',key)
        page.click('#appendCard')
    expect(page.locator('#chosenOrder')).to_contain_text('не найден')
    page.select_option('#clip','90')
    assert page.locator('#sequence a[href*="redd.it"]').count()==9
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#hard')
    page.click('#patchReader summary')
    page.locator('#patchReader textarea').first.fill('Blizzard DMG +5%')
    page.locator('#patchReader textarea').last.fill('Blizzard DMG +8% <img src=x>')
    expect(page.locator('#patchReader [role=status] a[href="#skill/23"]')).to_have_count(2)
    expect(page.locator('#patchReader img')).to_have_count(0)
    page.goto(base+'#skill/23')
    expect(page.locator('.regional-notes')).to_contain_text('ассоциации')
    page.goto(base+'#runebag')
    page.fill('#rw','2')
    page.fill('#rh','2')
    page.click('#resizeBag')
    page.click('#board [data-cell="0"]')
    page.click('#shape [data-cell="1"]')
    page.click('#addRune')
    page.click('#shape [data-cell="1"]')
    page.fill('#rValue','20')
    page.click('#addRune')
    page.click('#solveBag')
    expect(page.locator('#layouts')).to_contain_text('30 б.')
    page.click('[data-apply="0"]')
    expect(page.locator('#board .grade1')).to_have_count(3)
    expect(page.locator('#board .gradeX')).to_have_count(1)
    page.reload()
    expect(page.locator('#board .grade1')).to_have_count(3)
    page.fill('#rw','1')
    page.click('#resizeBag')
    page.check('#rotate')
    page.check('#rotate')
    page.select_option('#rFocus','0')
    page.click('#solveBag')
    expect(page.locator('#layouts')).to_contain_text('40 б.')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    # Profile weighting changes the preferred piece in a one-cell bag.
    assert page.evaluate("""() => {
      const bag={w:1,h:1,blocked:[],items:[{value:10,rank:0,cells:[0],skill:2},{value:14,rank:0,cells:[0]}]};
      return Field.pack(bag).variants[0].picks[0].i===1 && Field.pack(bag,[2]).variants[0].picks[0].i===0;
    }""")
    page.check('#rProfile')
    page.select_option('#rItems [data-bind="0"]','2')
    page.click('#itemReader summary')
    page.evaluate("""async () => {
      const c=document.createElement('canvas');c.width=c.height=96;
      const g=c.getContext('2d'); g.fillStyle='gray';g.fillRect(0,0,96,96);
      g.fillStyle='#22cc44';g.fillRect(0,0,96,48);g.fillRect(0,48,48,48);
      const input=document.querySelector('#itemReader [type=file]'),dt=new DataTransfer();
      dt.items.add(new File([await new Promise(r=>c.toBlob(r))],'shape.png',{type:'image/png'}));
      input.files=dt.files;input.dispatchEvent(new Event('change'));
    }""")
    expect(page.locator('#itemReader canvas')).to_be_visible()
    for i in [0,1]: page.select_option(f'#itemReader [data-axis="{i}"]','2')
    page.click('#itemReader [data-read]')
    expect(page.locator('#itemReader')).to_contain_text('Зелёный · клеток 3')
    page.click('#itemReader [data-use]')
    expect(page.locator('#shape .grade2')).to_have_count(3)
    page.select_option('#scanType',index=1)
    page.click('#itemReader [data-read]')
    expect(page.locator('#itemReader [data-use]')).to_be_disabled()
    page.fill('#itemReader [type=text]','Камень')
    page.click('#itemReader [data-learn]')
    page.click('#itemReader [data-read]')
    expect(page.locator('#itemReader')).to_contain_text('похоже на Камень')
    page.click('#itemReader [data-erase]')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#account')
    page.wait_for_selector('#scan')
    assert page.evaluate('''() => {
      const rows=Field.collectFrames([381,381,420].map((n,at)=>({at,text:"Атака "+n})),Lab.context().c);
      return rows.length===2 && rows.every(r=>r.conflict) && rows[0].times.length===2;
    }''')
    if page.locator('#profileMovie').count():
        page.click('#profileMovie summary')
        page.evaluate('''() => {
          window.prevReader=Reader.create;
          let n=0;
          Reader.create=async()=>({recognize:async()=>({data:{text:'Атака '+(n++<2?381:420)}}),terminate(){}})
        }''')
        page.set_input_files('#profileMovie input','tests/stage-ru.webm')
        page.select_option('#profileMovie select','4')
        page.click('#profileMovie [data-read]')
        expect(page.locator('#profileMovie [data-found]')).to_contain_text('спорных полей 1')
        expect(page.locator('#previewRows input:not(:checked)')).to_have_count(2)
        for item in page.locator('#previewRows input').all(): item.check()
        page.click('#useRows')
        expect(page.locator('main')).to_contain_text('Оставьте одно значение')
        page.evaluate('Reader.create=window.prevReader')

    page.fill('#scan','Атака 381\nУченик 1 шаг 8\nПосох ур. 20\n№2 Легендарный ×6\nРуна Коготь | Урон +4% | 11/01\nМонеты 14306\nМетель')
    page.click('#inspect')
    expect(page.locator('#previewRows input')).to_have_count(6)
    expect(page.locator('#previewRows a[href="#skill/23"]')).to_have_count(1)
    page.click('#useRows')
    assert page.evaluate('Lab.context().c.attack===381 && Lab.context().read("inventory",{})[3]===6 && Lab.context().read("runeBag",{}).items.at(-1).cells.length===3')
    page.click('#undoImport')
    assert page.evaluate('Lab.context().c.attack!==381')
    page.fill('#foundName','<test>')
    page.fill('#observation','Босс')
    page.fill('#proofUrl','https://example.org/test')
    page.click('#keepFinding')
    expect(page.locator('#myFindings')).to_contain_text('<test>')
    expect(page.locator('#myFindings test')).to_have_count(0)
    page.click('[data-forget]')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')

    assert page.evaluate("""() => {
      const offers=[{at:4,text:['Lightning Gravity'],selected:0,keys:[],hmChecked:'24-5'},
                    {at:26,text:['Gravity Tornado'],selected:0,keys:[],hmChecked:'24-6'}];
      const r={offers,read:()=>[],outcome:2,diagnosis:{config:{hm:true}}};
      const notes=Field.timelineAdvice(r,48);
      return Field.readHM('Gravity Tornado')==='24-6' && !Field.readHM('Gravity') &&
        Field.readHM('Lghtrng Cravily','GravilyBall')==='24-5' &&
        notes.length===1 && notes[0].at===26 && notes[0].text.includes("Solo 100") &&
        Field.reportDifferences(Field.mapRun(offers),Field.mapRun(offers).reverse()).index===0;
    }""")

    page.goto(base+'#guide100')
    page.fill('#targetStage','12')
    page.select_option('#targetMode','1')
    expect(page.locator('#targetMob')).to_have_value('43')
    page.select_option('#targetMode','0')
    page.fill('#targetStage','9')
    page.select_option('#targetMob','0')
    before=page.evaluate('Lab.context().c')
    page.click('#planPool summary')
    page.check('[data-owned="1"]')
    page.click('[data-pin="1"]')
    page.click('[data-pin="10"]')
    page.fill('#planSlots','1')
    page.click('#planRun')
    expect(page.locator('#planInputs [role=status]')).to_contain_text('больше навыков')
    page.fill('#planSlots','2')
    page.click('#planPool summary')
    page.click('#planRun')
    expect(page.locator('#planResult')).to_contain_text('из 32 побед',timeout=30000)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    assert sum(map(int,page.locator('#planDelta strong').all_inner_texts()))==32
    assert page.locator('#planReference').inner_text().count(' + ')==1
    expect(page.locator('#planResult h2').first).to_contain_text('Цепная молния')
    old=page.locator('#planResult .entry b').first.inner_text()
    page.locator('#planResult [data-branch]').first.click()
    expect(page.locator('#originalPlan')).to_be_visible(timeout=30000)
    assert old!=page.locator('#planResult .entry b').first.inner_text()
    page.click('#equipPlan')
    assert page.evaluate("Lab.context().c.skills.length===2 && Lab.context().c.stage===9")
    assert page.evaluate('Lab.context().c.skills')==[1,10]
    page.click('#equipPlan')
    assert page.evaluate('Lab.context().c')==before
    page.fill('#targetStage','14')
    page.click('#planPool summary')
    page.uncheck('[data-owned="1"]')
    expect(page.locator('[data-pin="1"]')).to_have_attribute('aria-pressed','false')
    expect(page.locator('[data-pin="1"]')).to_be_disabled()

    expect(page.locator('#equipPlan')).to_have_count(0)
    page.evaluate("document.querySelector('#planRun').click(); document.querySelector('#planStop').click()")
    expect(page.locator('#planInputs [role=status]').first).to_contain_text('остановлен')

    page.goto(base+'#guide100/from/37/1/3')
    expect(page.locator('#targetStage')).to_have_value('37')
    expect(page.locator('#targetMode')).to_have_value('1')
    expect(page.locator('#targetMob')).to_have_value('3')
    page.select_option('#targetMob','0')
    page.fill('#planLimit','0')
    page.fill('#planSlots','1')
    page.click('#planRun')
    expect(page.locator('#planResult')).to_contain_text('нет доступных карт',timeout=30000)
    expect(page.locator('#planResult [data-branch]')).to_have_count(0)
    page.goto(base+'#facts')
    page.fill('#factQ','icicle volley')
    page.check('#factRules')
    expect(page.locator('#factList')).to_contain_text('Взять до Ледоруб')
    page.uncheck('#factRules')
    page.fill('#factQ','')
    page.select_option('#factKind','Противники')
    expect(page.locator('#fieldBody [role=status]')).to_contain_text('49 из')
    page.select_option('#factKind','ХМ')
    page.select_option('#factStatus','Видео боя')
    expect(page.locator('#factList a[href^="#skill/"]').first).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#draft')
    page.select_option('#drawGoal','10.6')
    expect(page.locator('#drawAdvice')).to_contain_text('Арктическая')
    page.click('#drawRun')
    expect(page.locator('#fieldBody [role=status]')).to_contain_text('/500',timeout=20000)
    for k in ['10.1','10.3','10.4','10.5']:
        page.select_option('#drawAdd',k)
        page.click('#drawTake')
    expect(page.locator('#drawRun')).to_be_disabled()
    page.click('#drawBack')
    expect(page.locator('#drawRun')).to_be_enabled()
    page.goto(base+'#future')
    page.select_option('#futureGoal','plus')
    page.fill('#farmDays','0')
    page.fill('#reserve','100')
    page.click('#forecast')
    expect(page.locator('#futureList')).to_contain_text('Песочница',timeout=20000)
    expect(page.locator('#futureList')).to_contain_text('День 90 · покупок 0')
    expect(page.locator('#futureList')).to_contain_text('нет дохода')
    page.evaluate('Lab.context().save("favorites",[{id:17,author:"<img>",code:Planner.encode(Lab.context().c)}])')
    page.goto(base+'#favorites')
    expect(page.locator('#fieldBody article')).to_contain_text('<img>')
    expect(page.locator('#fieldBody article img')).to_have_count(0)
    page.click('[data-unkeep]')
    expect(page.locator('#fieldBody article')).to_have_count(0)
    page.goto(base+'#league')
    page.fill('#leagueEnd','2')
    page.click('#leaguePlay')
    expect(page.locator('#leagueResult article')).to_have_count(2,timeout=20000)
    first=page.locator('#leagueResult').text_content()
    page.click('#leaguePlay')
    expect(page.locator('#leagueResult article')).to_have_count(2,timeout=20000)
    assert first==page.locator('#leagueResult').text_content()
    page.select_option('#leagueN','1000')
    page.click('#leaguePlay')
    page.click('#leagueStop')
    expect(page.locator('#leagueResult article')).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#home')
    page.click('[data-section="2"]')
    expect(page.locator('#launchpad section')).to_have_count(1)
    expect(page.locator('#launchpad a[href="#facts"]')).to_be_visible()
    page.fill('#global','Gravity Tornado')
    expect(page.locator('#launchpad a[href="#skill/24/v6"]')).to_be_visible()
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#offline')
    expect(page.locator('#fieldBody')).to_contain_text('Работа без интернета')
    # Next checks
    assert not errors,errors
    page.close()

if __name__ == '__main__':
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        server = ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='.'))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        base=os.getenv('SITE_URL', f'http://127.0.0.1:{server.server_port}/public/')
        for src in [base,base+'files/'+os.environ['GUIDE']]:
            check_field(browser.new_page(ignore_https_errors=True,viewport=dict(width=320,height=810)),src)
            print(src,'passed')
        server.shutdown()
        browser.close()
