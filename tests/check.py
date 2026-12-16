"""Exercise the actual static build under a project subpath or on Pages."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
import shutil
import threading
from playwright.sync_api import sync_playwright, expect


class Handler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_catalog(page):
    assert page.evaluate("""() => {
        if (trees.flatMap(t=>t.nodes).filter(n=>n.levelStatus==='unclear').length!==4) return false;
        for (const [t,n,l] of [[2,4,5],[2,8,9],[2,10,13],[2,13,1],[8,4,21],[8,5,1]]) {
            if (trees[t-1].nodes[n-1].level!==l) return false;
        }
        return trees.every(t=>{
            const svg = new DOMParser().parseFromString(charts[t.kind],'image/svg+xml');
            return t.description && !t.stats && catalog.sources[t.guide] && t.nodes.every(n=>{
                const card = svg.querySelector('[data-card="'+t.source+','+n.id+'"]');
                return card && card.lastElementChild.textContent===n.effect &&
                    evidence[n.status] && n.detail && n.refs.every(k=>catalog.sources[k]) &&
                    !['modifier','amount','example'].some(k=>k in n);
            });
        });
    }""")
    for old in ['Доп. цели +2','Сила удара +13','Сила удара +8','Сила удара +17','Экспериментальные бонусы']:
        assert not page.evaluate('s=>JSON.stringify([trees,charts]).includes(s)', old)


def check_offline(page, base):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base+'files/DoodleLab-3.1-guide.html#skill/10/5')
    page.context.set_offline(True)
    expect(page.locator('#detail')).to_contain_text('Раскол при попадании')
    check_catalog(page)
    assert page.locator('[download="shard.svg"]').get_attribute('href').startswith('data:image/svg+xml')
    page.click('#detail .btn')
    expect(page.locator('#total')).to_contain_text('Ледоруб')
    assert not errors, errors
    print('Passed standalone guide checks')


def check(page, base):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("response", lambda r: errors.append(r.url) if r.status >= 400 else None)
    page.goto(base)
    page.evaluate("document.fonts.ready")
    expect(page.locator(".card")).to_have_count(15)
    assert page.evaluate("trees.flatMap(unique).length") == 174
    assert page.evaluate("""trees.every(t => unique(t).every(n => {
        const ids=pathTo(t,n.id)
        return [...ids].some(k=>t.nodes[k-1].levelStatus==='unclear') || !blocked(t,ids,30)
    }))""")
    check_catalog(page)
    for w in [320,360,390,600,768,1024,1440]:
        page.set_viewport_size({"width":w,"height":820})
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth && document.querySelector('nav').scrollWidth<=document.querySelector('nav').clientWidth"), w
    page.click('[data-filter=bolt]')
    expect(page.locator('.card')).to_have_count(4)
    page.click('.mark >> nth=0')
    page.reload()
    page.click('#saved')
    expect(page.locator('.card')).to_have_count(1)
    page.click('#saved')
    page.fill('.search input','Lightning Tornado')
    expect(page.locator('.card')).to_have_count(1)
    page.fill('.search input','грозовой торнадо')
    page.click('.card a')
    expect(page.locator('#detail')).to_contain_text('Связка с цепной молнией')
    page.click('#locate')
    page.click('#plus')
    assert page.evaluate('document.querySelector("#graph").scrollWidth > document.querySelector("#graph").clientWidth')
    page.click('#fit')
    page.click('[data-card="7,8"]')
    page.click('#detail .btn')
    expect(page.locator('#total')).to_contain_text('Цепная молния')
    expect(page.locator('#total')).to_contain_text('Карт в ветке · 4')
    expect(page.locator('#options :checked')).to_have_count(4)
    page.select_option('#level','8')
    expect(page.locator('#options :checked')).to_have_count(0)
    page.select_option('#spell','10')
    page.check('#options input[value="1"]')
    expect(page.locator('#options input[value="6"]')).to_be_disabled()
    page.select_option('#spell','15')
    page.select_option('#level','24')
    page.check('#options input[value="9"]')
    expect(page.locator('#options input[value="10"]')).to_be_disabled()
    page.select_option('#level','25')
    expect(page.locator('#options input[value="10"]')).to_be_enabled()
    page.set_viewport_size({"width":360,"height":800})
    for i in range(1,16):
        page.goto(base+'#skill/'+str(i))
        page.wait_for_selector(f'g[data-card="{i},1"]')
        assert page.locator('[data-node]').count()==page.locator('g[data-card]').count()
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), i
    page.goto(base+'#skill/10/5')
    expect(page.locator('#detail')).to_contain_text('наследуют все усиления')
    expect(page.locator('#detail .badge')).to_have_text('Снимок игры')
    expect(page.locator('#detail .refs a').first).to_have_attribute('href','https://i.redd.it/deqhzeur2vfc1.png')
    page.click('#detail .btn')
    expect(page.locator('#options :checked')).to_have_count(4)
    expect(page.locator('#options input[value="2"]')).not_to_be_checked()
    page.goto(base+'#skill/1/8')
    expect(page.locator('#detail')).to_contain_text('на 60%')
    page.goto(base+'#skill/9/9')
    expect(page.locator('#detail')).to_contain_text('Уровень неизвестен')
    page.click('#detail .btn')
    expect(page.locator('#options input[value="9"]')).to_be_disabled()
    for route in ['calc','gems','enemies','download','updates','atlas']:
        page.goto(base+'#'+route)
        page.wait_for_function("document.title.startsWith(document.querySelector('h1').textContent) && location.hash === '#'+current.split('/')[0]")
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), route
    assert not errors, errors
    print('Passed atlas, navigation, diagrams, calculator, bookmarks and layout checks')


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='.'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        base = os.getenv('SITE_URL', f'http://127.0.0.1:{server.server_port}/public/')
        check(browser.new_page(), base)
        check_offline(browser.new_page(), base)
    finally:
        server.shutdown()
        browser.close()
