import re
from pathlib import Path
exec(Path("tests/check.py").read_text().split("def check_catalog")[0])
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("google-chrome") or shutil.which("chromium"))
    server = ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory="public"))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    page = browser.new_page(viewport={"width":360,"height":800})
    errors = []
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.set_default_timeout(8000)
    page.goto(f"http://127.0.0.1:{server.server_port}/#aicoach")
    page.click("#aiHand summary")
    page.locator("#aiHand select").first.select_option("10.1")
    page.click("#aiHand button")
    expect(page.locator("#aiHand [data-ranking]")).to_contain_text("/8")
    page.click("#aiHand summary")
    page.click('.aiNav [data-tab="account"]')
    page.click("[data-open=Odds]")
    page.click("#aiOdds [data-start]")
    expect(page.locator("#aiOdds [data-answer]")).to_contain_text("из 48",timeout=30000)
    page.click("#aiOdds summary")
    page.click("#aiTwinBook summary")
    page.click("#aiTwinBook [data-store]")
    page.click("#aiTwinBook [data-copies] summary")
    page.click("#aiTwinBook [data-load]")
    page.click("#aiTwinBook [data-back]")
    page.click("#aiTwinBook [data-copies] summary")
    page.click("#aiTwinBook [data-remove]")
    assert page.locator("#aiTwinBook [data-copies] summary").count()==0
    page.click("#aiTwinBook summary")
    page.click("#aiEconomy summary")
    page.select_option("#aiEconomy select","100")
    page.click("#aiEconomy [data-start]")
    expect(page.locator("#aiEconomy [data-answer]")).to_contain_text("Останется с резервом",timeout=30000)
    page.click("#aiEconomy summary")
    page.click("#aiDuo summary")
    page.select_option("#aiDuo [data-p='0']","3")
    page.click("#aiDuo [data-start]")
    expect(page.locator("#aiDuo [data-answer]")).to_contain_text("Останется книг",timeout=30000)
    page.click("#aiDuo summary")
    page.click("#aiWorkshop summary")
    page.select_option("#aiWorkshop [name=mode]","1")
    page.fill("#aiWorkshop [name=slots]","1")
    page.fill("#aiWorkshop [name=size]","1")
    page.click("#aiWorkshop details summary")
    page.select_option("#aiWorkshop [data-src='20'] select","1")
    page.click("#aiWorkshop .btn")
    expect(page.locator("#aiWorkshop [data-best]")).to_contain_text("Проверено наборов · 1",timeout=30000)
    assert page.locator("#aiWorkshop [data-best] a").count()==1
    page.click("#aiWorkshop summary")
    page.click("#aiWinBook summary")
    sample=page.evaluate("""()=>({number:77,title:'[DL15] test',body:new URL(Journey.draft(Sim.config({stage:10,skills:[10]})).url).searchParams.get('body')+'\\nDL60-WIN 1\\nDL79-PATH 10.1'})""")
    page.route("https://api.github.com/**",lambda route: route.fulfill(json=[sample]))
    page.click("#aiWinBook [data-load]")
    expect(page.locator("#aiWinBook [data-posts]")).to_contain_text("№77")
    page.check("#aiWinBook [type=checkbox]")
    expect(page.locator("#aiWinBook [data-posts]")).not_to_contain_text("№77")
    page.click("#aiWinBook [data-clear]")
    page.unroute("https://api.github.com/**")
    page.click("#aiWinBook summary")
    page.click("#aiDiary summary")
    page.click("#aiRecord")
    page.wait_for_selector("#aiTrend [data-erase]")
    page.click("#aiAccount [data-auto]")
    expect(page.locator("#aiAccount .aiFirst")).to_contain_text("Первый шаг",timeout=60000)
    page.click('.aiNav [data-tab="battle"]')
    page.set_input_files("#aiFile",["tests/hp-drop.webm","tests/hp-drop.webm"])
    page.wait_for_function("document.querySelector('#aiPlayer').readyState>=2")
    page.click("#aiZoom summary")
    page.click("#aiZoom button")
    expect(page.locator("#aiZoom [role=status]")).to_contain_text(re.compile("WebGPU|WebAssembly"), timeout=60000)
    assert page.evaluate("document.documentElement.scrollWidth <= 360")
    page.click("#aiZoom summary")
    page.click("#aiBatch")
    page.wait_for_function("document.querySelector('#aiBatch').textContent==='Разобрать все' && document.querySelectorAll('#aiQueue [data-index]')[1].textContent.includes('50%')",timeout=30000)
    assert not errors,errors
    page.click("#aiPoster")
    assert page.get_attribute("#aiOutput a","href").startswith("data:image/png")
    page.set_input_files("#aiFile","tests/hp-drop.webm")
    page.click("#aiGo")
    page.wait_for_selector("#aiResult strong")
    print(page.inner_text("#aiResult")[:140])
    assert "100% → 50%" in page.inner_text("#aiResult")
    assert page.locator("#aiNextThree [data-focus]").count()==3
    page.click("#aiNextThree [data-focus=Episodes]")
    assert page.locator("#aiEpisodes").evaluate("el=>el.open")
    assert page.locator("#aiSpecies select option").count()==49
    assert page.is_disabled("#aiExchange [data-create]")
    assert page.evaluate("document.documentElement.scrollWidth <= 360")
    assert not errors, errors

    page.fill("#aiMark input","8")
    page.click("#aiMark button:first-of-type")
    assert "Волна 8" in page.inner_text("#aiResult")

    page.click("#aiAdd")
    page.select_option("#aiCards select","1.2")
    page.click("#aiCards [data-ok]")
    assert "Взрыв плазмы" in page.inner_text("#aiCards")

    if page.locator("#aiMoments [data-clip]").count():
        page.locator("#aiMoments [data-clip]").first.click()
        expect(page.locator("#aiReplayStatus a")).to_be_visible(timeout=12000)
        assert page.evaluate("fetch(document.querySelector('#aiReplayStatus a').href).then(r=>r.blob()).then(x=>x.size)")>100
    page.click("#aiEditor summary")
    page.wait_for_function("document.querySelector('#aiPlayer').readyState>=2 && !document.querySelector('#aiPlayer').seeking")
    page.click("#aiSnap")
    page.select_option("#aiClass","8")
    page.click("#aiBox")
    page.click("#aiSave")
    page.click("#aiExport")
    import json
    labels=json.loads(page.input_value("#aiData textarea"))
    assert labels["boxes"][0]["foe"]==8 and "hp-drop" not in str(labels)
    assert not errors,errors

    page.click("#aiInspect")
    page.wait_for_selector("#aiOverlay:visible")
    expect(page.locator("#aiBoxInfo")).to_contain_text("вертикальная запись")
    expect(page.locator("#aiSources>div")).to_have_count(0)
    # Landscape footage still permits frame review but has no enemy detections.
    before=page.inner_text("#aiPosition")
    page.click("#aiNextHit" if page.is_enabled("#aiNextHit") else "#aiPrevHit")
    expect(page.locator("#aiPosition")).not_to_have_text(before)
    page.wait_for_selector("#aiOverlay:visible")

    assert "Движение" in page.inner_text("#aiResult")

    page.click("[data-tab=wall]")
    page.click("#aiFeed button")
    page.wait_for_function("Math.abs(document.querySelector('#aiPlayer').currentTime - Number(document.querySelector('#aiFeed button').dataset.seek)) < 0.02 && document.querySelector('#aiPlayer').currentTime>=1.9")
    page.click("#aiLog")
    assert any(e['source']=='Игрок' for e in json.loads(page.input_value("#aiLogData textarea"))["events"])

    page.select_option("#aiFoe","3")
    page.select_option("#aiOutcome","2")
    assert "Иммунитет" in page.inner_text("#aiReview")
    assert "Взрыв плазмы" in page.inner_text("#aiReview")

    assert "Этап не распознан" in page.inner_text("#aiTitle")
    assert page.locator("#aiTry").is_disabled()
    page.click("#aiProfileStage")
    page.click("#aiPanelchance summary")
    page.click("#aiPanelchance [data-run]")
    expect(page.locator("#aiPanelchance [data-out]")).to_contain_text("из 48",timeout=30000)
    page.click("#aiPanelchance summary")
    page.click("#aiPanelwaste summary")
    page.click("#aiPanelwaste [data-run]")
    expect(page.locator("#aiPanelwaste [data-out]")).to_contain_text("Промахи снарядов")
    assert "Из профиля" in page.inner_text("#aiTitle")
    page.click("#aiResetStage")
    page.fill("#aiStage","101")
    page.click("#aiStageForm button:first-of-type")
    assert page.locator("#aiTry").is_disabled()
    page.fill("#aiStage","49")
    page.click("#aiStageForm button:first-of-type")
    assert "Этап 49" in page.inner_text("#aiTrials")
    page.click("#aiTry")
    expect(page.locator("#aiCompare")).to_contain_text("12 боёв",timeout=60000)
    page.fill("#aiStage","19")
    page.click("#aiStageForm button:first-of-type")
    assert not page.inner_text("#aiCompare")
    assert "Этап 19" in page.inner_text("#aiTitle")
    page.select_option("#aiFoe","8")
    assert page.inner_text("#aiCompare")==""
    assert not errors,errors

    page.click("#aiText")
    report=page.input_value("#aiOutput textarea")
    assert "Большой паук" in report and "hp-drop" not in report
    assert "Этап 19" in report and "Этап 10" not in report
    page.click("#aiKeep")
    page.reload()
    page.click("#aiArchive summary")
    page.click("#aiHistory summary")
    assert page.input_value("#aiHistory textarea")==report
    page.click("#aiHistory button")
    assert not page.locator("#aiHistory details").count()
    page.set_input_files("#aiFile","tests/hp-drop.webm")
    page.click("#aiGo")
    page.evaluate("document.getElementById('aiStop').click()")
    assert page.locator("#aiGo").is_enabled()
    assert not errors,errors
    page.reload()
    page.click("#aiDemo")
    expect(page.locator("#aiTitle")).to_contain_text("100% → 50%",timeout=15000)
    page.click('[data-go="Wall"]')
    page.select_option("#aiMoment","7")
    page.wait_for_selector("#aiSample:visible")
    page.fill("#aiValue","35")
    page.click("#aiSetHP .btn")
    assert "100% → 35%" in page.inner_text("#aiTitle")
    page.click("#aiText")
    assert "HP · 35%" in page.input_value("#aiOutput textarea")
    page.click("#aiSkip")
    assert "100% → 50%" in page.inner_text("#aiTitle")
    page.click("#aiUndo")
    expect(page.locator("#aiUndo")).to_be_disabled()
    page.set_input_files("#aiFile","tests/hp-drop.webm")
    page.wait_for_selector("#aiGo:enabled")
    assert page.locator('[data-last="0"]').get_attribute("aria-pressed")=="true"
    page.click("#aiCustom summary")
    page.fill("#aiStart","5")
    assert page.locator("#aiGo").is_disabled()
    page.click('[data-last="0"]')
    assert page.locator("#aiGo").is_enabled()
    assert not errors,errors
    # Synthetic portrait clip with "Этап 57" and no wave counter.
    page.set_input_files("#aiFile","tests/stage-ru.webm")
    page.click("#aiGo")
    expect(page.locator("#aiStage")).to_have_value("57",timeout=60000)
    assert "Этап 57" in page.inner_text("#aiTrials")
    page.fill("#aiStage","21")
    page.click("#aiStageForm button:first-of-type")
    assert "Этап 21" in page.inner_text("#aiTitle")
    page.click("#aiResetStage")
    assert page.input_value("#aiStage")=="57"
    assert page.evaluate("Lab.context().c.stage===10")
    assert not errors,errors

    page.select_option("#aiMode","2")
    assert page.input_value("#aiMode")=="2"
    assert page.input_value("#aiStage")=="57"

    page.click("#aiLoadout summary")
    page.fill("#scan","Staff\nLv. 20\n#2 Legendary\nPupil 1\nIcicle\nStep 8\n#2\nLegendary\nx5")
    assert page.locator("#aiFields input:checked").count()==5
    page.fill("#scan","Посох ур. 20 №2 Легендарный\nУченик 1 Сосулька шаг 8")
    page.click("#aiParse")
    assert page.locator("#aiFields input").count()==4
    page.uncheck("#aiFields label:first-of-type input")
    page.click("#aiApplyGear")
    assert "Ученик 1" in page.inner_text("#aiGearStatus")
    page.click("#aiRestore")
    assert page.locator("#aiRestore").is_hidden()
    assert not errors,errors

    page.click("#aiRisks summary")
    page.select_option("#aiAnother","4")
    page.click("#aiInclude")
    assert "Ледяной голем" in page.inner_text("#aiRisks p:nth-of-type(2)")
    page.click("#aiMatrix summary")
    page.select_option("#aiColumn","1")
    assert page.locator("#aiGrid tbody tr").count()==49
    assert "Блок" in page.inner_text("#aiGrid")
    page.click("#aiPanelrobust summary")
    page.click("#aiPanelrobust [data-run]")
    expect(page.locator("#aiPanelrobust [data-out]")).to_contain_text("Проверено наборов",timeout=60000)
    page.fill("#aiLimits [name=limit]","3")
    page.click("#aiLimits button")
    assert page.input_value("#aiLimits [name=limit]")=="3"

    page.click("#aiAdd")
    page.locator("#aiCards select").first.select_option("1.1")
    page.click("#aiCards [data-ok]")
    page.click("#aiPanelregret summary")
    page.click("#aiPanelregret [data-run]")
    expect(page.locator("#aiPanelregret [data-out]")).to_contain_text("Антирейтинг",timeout=30000)
    page.click("#aiPanelbranches summary")
    page.select_option("#aiPanelbranches select","0")
    page.click("#aiPanelbranches [data-run]")
    expect(page.locator("#aiPanelbranches [data-out]")).to_contain_text("Гипотеза",timeout=20000)
    page.click("#aiCards summary")
    page.select_option("[data-alt]","1.5")
    page.click("[data-test-alt]")
    assert "/12" in page.inner_text("[data-alt-result]")
    assert not errors,errors

    page.click("#aiSearch summary")
    page.click("#aiRunSearch")
    expect(page.locator("#aiBest")).to_contain_text("Исходная сборка",timeout=60000)
    assert page.locator("#aiBest a").count()==5
    assert not errors,errors

    page.select_option("#aiOutcome","1")
    page.click("#aiKeep")
    page.select_option("#aiOutcome","2")
    page.click("#aiKeep")
    if not page.locator("#aiArchive").evaluate("(el)=>el.open"):
        page.click("#aiArchive summary")
    assert "Победы · 1 из 2" in page.inner_text("#aiWins")
    assert "Поражение" in page.inner_text("#aiDiff")
    assert not errors,errors

    page.click("#aiChat summary")
    page.locator("#aiChat [data-question]").first.click()
    assert "По правилам отчёта" in page.inner_text("#aiReplies")
    page.fill("#aiQuestion","<img src=x onerror=alert(1)>")
    page.click("#aiAnswer")
    assert not page.locator("#aiReplies img").count()
    page.evaluate("""Object.defineProperty(window, 'LanguageModel', {configurable:true,value:{
      availability: async()=>"available",
      create: async()=>({prompt:async text=>text.includes("Этап 57")?"local-test":"missing",destroy:()=>window.done=true})
    }})""")
    page.click("#aiChat summary")
    page.click("#aiChat summary")
    page.check("#aiModel")
    page.fill("#aiQuestion","Какая сборка?")
    page.click("#aiAnswer")
    expect(page.locator("#aiReplies")).to_contain_text("local-test")
    assert page.evaluate("window.done")
    page.set_input_files("#aiFile","tests/hard-defeat.webm")
    page.click("#aiGo")
    expect(page.locator("#aiOutcome")).to_have_value("2",timeout=60000)
    assert page.input_value("#aiMode")=="2"
    assert page.input_value("#aiStage")==""
    if not page.locator("#aiEditor details").first.evaluate("(el)=>el.open"):
        page.locator("#aiEditor summary").first.click()
    page.click("#aiSnap")
    page.select_option("#aiClass","0")
    expect(page.locator("#aiPortrait")).to_be_disabled()
    page.select_option("#aiClass","20")
    page.click("#aiPortrait")
    expect(page.locator("#aiPortraitStatus")).to_contain_text("Повелитель бури")
    expect(page.locator("#aiSpecies img.game-photo")).to_have_count(1)
    assert page.evaluate("localStorage.getItem('doodle-photo.mob-20').startsWith('data:image/jpeg;base64,')")
    assert page.evaluate("Lab.context().read('vision',[]).length===0")
    page.select_option("#aiClass","19")
    page.check("#aiLearn")
    page.locator("#aiBox").evaluate("""el=>{const b=el.getBoundingClientRect();el.dispatchEvent(new MouseEvent("click",{clientX:b.x+b.width*.5,clientY:b.y+b.height*.25}))}""")
    page.click("#aiSave")
    assert page.evaluate("Lab.context().read('vision',[])[0].foe===19")
    page.click("#aiForget")
    assert page.evaluate("Lab.context().read('vision',[]).length===0")
    assert not errors,errors

    page.click("#aiDamage summary")
    page.select_option("#aiNumbers select","1")
    page.fill("#aiNumbers input","17m178k")
    page.click("#aiCalcDamage")
    assert "100.0%" in page.inner_text("#aiShares")

    page.fill("#aiStage","27")
    page.click("#aiStageForm button:first-of-type")
    page.click("#aiPanelkit summary")
    page.click("#aiPanelkit [data-run]")
    expect(page.locator("#aiPanelkit [data-out]")).to_contain_text("/12")
    assert not errors,errors

    page.click("#aiPanelpriorities summary")
    page.select_option("#aiPanelpriorities select","hold")
    page.click("#aiPanelpriorities [data-run]")
    expect(page.locator("#aiPanelpriorities [data-out]")).to_contain_text("Без покупок",timeout=30000)
    page.click("#aiPanelpurchases summary")
    page.click("#aiPanelpurchases [data-run]")
    expect(page.locator("#aiPanelpurchases [data-out]")).to_contain_text("покуп")
    assert not errors,errors

    page.click("#aiReplay summary")
    page.click("#aiPlayPair")
    page.click("#aiDelta")
    page.click("#aiEnd")
    assert page.input_value("#aiScrub")==page.get_attribute("#aiScrub","max")
    assert "HP" in page.inner_text("#aiFrame1")
    assert not errors,errors

    page.select_option("#aiOutcome","1")
    page.check("#aiTeach")
    page.click("#aiKeep")
    assert "Примеров · 1" in page.text_content("#aiLearnStats")
    assert "0 боёв" in page.text_content("#aiBias")
    assert page.evaluate("Number.isInteger(Lab.context().read('coachHistory',[])[0].data.simWins)")
    page.click("#aiHub summary")
    page.click('#aiHub .aiTools [data-go="Panelrating"]')
    assert page.locator("#aiPanelrating").evaluate("el=>el.open")
    page.click("#aiPanelrating [data-run]")
    expect(page.locator("#aiPanelrating [data-out]")).to_contain_text("Этап 30",timeout=60000)
    page.click("#aiCommunity summary")
    page.check("#aiSame")
    page.locator("#aiMatches [data-win]").first.click()
    assert "С вашей экипировкой" in page.inner_text("#aiMatches")
    page.click("#aiDraft")
    assert "DL60-WIN" in page.get_attribute("#aiPost a","href")
    page.click("#aiAdd")
    page.locator("#aiCards details[open] select").last.select_option("10.6")
    page.locator("#aiCards details[open] [data-effect]").last.fill("+2 projectiles")
    assert "Сверьте кадр" in page.inner_text("#aiCards")
    page.locator("#aiCards details[open] [data-ok]").last.click()
    assert "Сверьте расхождения" in page.inner_text("#aiHub")
    page.goto(f"http://127.0.0.1:{server.server_port}/#profiles")
    page.click("#profileQR summary")
    page.click("#makeProfile")
    link=page.input_value("#qrProfileOut input")
    assert "#profiles/" in link
    page.fill("#profileLink",link)
    page.click("#previewProfile")
    assert page.locator("#inspectProfile button").count()==1
    assert not errors,errors
    page.close()

    # Four seconds of synthetic contrast patterns, generated from the 16x16
    # filters. The moving pattern persists. No player footage is used.
    page=browser.new_page(viewport={"width":320,"height":864})
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.goto(f"http://127.0.0.1:{server.server_port}/#aicoach")
    page.set_input_files("#aiFile","tests/sightings.webm")
    page.click("#aiGo")
    page.wait_for_selector("#aiHitMode",timeout=60000)
    expect(page.locator("#aiSpecies")).to_have_count(1)
    page.select_option("#aiHitMode","verified")
    expect(page.locator("#aiInspect")).to_be_disabled()
    page.select_option("#aiHitMode","long")
    page.click("#aiHitSpecies [data-foe='12']")
    expect(page.locator("#aiOverlay")).to_be_visible(timeout=12000)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#aiNextHit")
    expect(page.locator("#aiPosition")).to_contain_text("2 /")
    expect(page.locator("#aiOverlay")).to_be_visible(timeout=12000)
    saved_time=page.locator("#aiPlayer").evaluate("v=>v.currentTime")
    page.locator("#aiSources [data-review-track]").first.click()
    panel=page.locator("#aiTrackReview")
    expect(panel.locator("[role]")).to_contain_text("Нажмите",timeout=15000)
    panel.locator("select").first.select_option("3")
    panel.locator("[data-apply]").click()
    expect(panel.locator("[role]")).to_contain_text("Нажмите",timeout=15000)
    page.click("#aiBackToFrame")
    expect(page.locator("#aiSources")).to_contain_text("Подтверждено")
    assert abs(page.locator("#aiPlayer").evaluate("v=>v.currentTime")-saved_time)<.08
    page.select_option("#aiHitMode","verified")
    page.click("#aiHitSpecies [data-foe='3']")
    expect(page.locator("#aiSources")).to_contain_text("Земляной голем")
    page.locator("#aiSources [data-review-track]").first.click()
    page.click("#aiTrackReview [data-reset]")
    page.click("#aiBackToFrame")
    page.select_option("#aiHitMode","verified")
    expect(page.locator("#aiInspect")).to_be_disabled()
    assert not errors,errors
    page.close()
    # Shift the existing synthetic pattern to the wall in the input buffer.
    # Hide it once before a 50-point HP drop at the two-second mark.
    page=browser.new_page(viewport={"width":320,"height":864})
    page.on("pageerror",lambda e: errors.append(str(e)))
    page.add_init_script("""{
      const read=CanvasRenderingContext2D.prototype.getImageData;
      CanvasRenderingContext2D.prototype.getImageData=function(...args){
        const image=read.apply(this,args);
        if(image.width===240 && image.height===480){
          const t=document.querySelector('#aiPlayer').currentTime;
          const p=image.data;
          p.copyWithin(214*240*4,0,205*240*4);
          p.fill(0,0,214*240*4);
          if(t>0.85 && t<1.15)p.fill(0);
          for(let x=0;x<(t<1.9?240:120);x++)p[4*(435*240+x)+1]=255;
        }
        return image;
      };
    }""")
    page.goto(f"http://127.0.0.1:{server.server_port}/#aicoach")
    page.set_input_files("#aiFile","tests/sightings.webm")
    page.click("#aiGo")
    page.click("#aiEpisodes summary",timeout=30000)
    page.click("#aiEpisodes [data-check-loss]",timeout=5000)
    expect(page.locator("#aiTrackReview")).to_contain_text("Один пропуск")
    page.select_option("#aiTrackReview select","3")
    page.click("#aiTrackReview [data-apply]")
    page.click("#aiBackToLoss")
    expect(page.locator("#aiEpisodes article")).to_contain_text("Земляной голем")
    expect(page.locator("#aiEpisodes article")).to_contain_text("Цель подтверждена")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.click("#aiEpisodes [data-check-loss]")
    page.click("#aiTrackReview [data-reject]")
    page.click("#aiBackToLoss")
    expect(page.locator("#aiEpisodes [data-check-loss]")).to_have_count(0)
    assert not errors,errors
    page.close()
