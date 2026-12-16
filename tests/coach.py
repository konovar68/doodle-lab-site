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
    page.set_input_files("#aiFile","tests/hp-drop.webm")
    page.click("#aiGo")
    page.wait_for_selector("#aiResult strong")
    print(page.inner_text("#aiResult")[:140])
    assert "100% → 50%" in page.inner_text("#aiResult")
    assert page.evaluate("document.documentElement.scrollWidth <= 360")
    assert not errors, errors

    page.fill("#aiMark input","8")
    page.click("#aiMark button:first-of-type")
    assert "Волна 8" in page.inner_text("#aiResult")

    page.click("#aiAdd")
    page.select_option("#aiCards select","1.2")
    page.click("#aiCards [data-ok]")
    assert "Взрыв плазмы" in page.inner_text("#aiCards")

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

    page.click("#aiTry")
    expect(page.locator("#aiCompare")).to_contain_text("12 боёв",timeout=60000)
    page.select_option("#aiFoe","8")
    assert page.inner_text("#aiCompare")==""
    assert not errors,errors

    page.click("#aiText")
    report=page.input_value("#aiOutput textarea")
    assert "Большой паук" in report and "hp-drop" not in report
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
