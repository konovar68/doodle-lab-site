"""Exercise the actual static build under a project subpath or on Pages."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
import re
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
        return allTrees.every(t=>{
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


def amount(page, name):
    return int(''.join(page.locator(f'[data-cost="{name}"]').inner_text().split()))


def check_costs(page, base):
    page.set_viewport_size({"width":320,"height":800})
    page.goto(base+'#skill/10/5')
    page.click('#detail .cost-link')
    expect(page.locator('#goal')).to_have_value('9')
    assert (amount(page,'shards'),amount(page,'coins')) == (4125,27500)
    page.click('#max')
    assert (amount(page,'shards'),amount(page,'coins')) == (496500,4210000)
    page.click('.breakdown summary')
    expect(page.locator('tr.included')).to_have_count(40)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.select_option('#start','25')
    page.click('#step')
    assert (amount(page,'shards'),amount(page,'coins')) == (8000,60000)
    expect(page.locator('tr.included')).to_have_count(1)
    assert page.url.endswith('#upgrade/mage/25/26')
    page.reload()
    expect(page.locator('#start')).to_have_value('25')
    expect(page.locator('#goal')).to_have_value('26')
    page.click('[data-role=student]')
    assert amount(page,'books') == 4783
    page.click('.breakdown summary')
    page.click('[data-mode=all]')
    totals = page.locator('.breakdown tbody td').all_inner_texts()
    assert [int(''.join(t.split())) for t in totals] == [
        10,21,38,66,109,171,257,371,518,702,928,1200,1522,1899,2336,2837,3409,4056,4783]
    page.select_option('#start','18')
    assert amount(page,'books') == 727
    page.select_option('#start','19')
    expect(page.locator('#step')).to_be_disabled()
    assert amount(page,'books') == 0
    page.click('[data-role=mage]')
    assert amount(page,'shards') == 8000
    page.click('.calc-tabs a[href="#calc"]')
    expect(page.locator('#level')).to_have_value('40')


def check_sources(page, base):
    page.goto(base+'#updates')
    page.goto(base+'#updates/pending')
    expect(page.locator('#pending[open] a')).to_have_count(29)
    expect(page.locator('#by-name a')).to_have_count(15)
    expect(page.locator('#hard-branches a')).to_have_count(24)
    expect(page.locator('#pending a[href="#skill/4/9"]')).to_have_count(0)
    expect(page.locator('#pending a[href="#skill/6/8"]')).to_have_count(1)
    page.select_option('#source-skill','10')
    expect(page.locator('[data-source]:visible:not([data-source="10"])')).to_have_count(0)
    assert page.locator('[data-source="10"]:visible').count() > 0
    for card, text in [('2/13','малый торнадо'),('7/7','большой торнадо'),
                       ('8/12','на 2 секунды дольше'),('11/3','Эффект не суммируется'),
                       ('11/4','ещё 5 ударов'),('10/1','+30%, пробивание +2'),
                       ('10/2','−30%, урон +50%, пробивание +1')]:
        page.goto(base+'#skill/'+card)
        expect(page.locator('#detail')).to_contain_text(text)
        expect(page.locator('#detail .badge')).to_have_text('Видео боя')
        assert '#t=' in page.locator('#detail .refs a').first.get_attribute('href')
    page.goto(base+'#skill/12/6')
    expect(page.locator('#detail')).to_contain_text('Giant Log нельзя заблокировать')
    for key, text in [('4/9', 'на 1,5 секунды'), ('2/4', 'уменьшает урон Урагана на 30%'),
                      ('12/13', 'поджигать монстров'), ('5/6', 'периодический урон')]:
        page.goto(base+'#skill/'+key)
        expect(page.locator('#detail')).to_contain_text(text)
        expect(page.locator('#detail .badge')).to_have_text('Снимок игры')
    page.goto(base+'#skill/9/16')
    expect(page.locator('#detail .badge')).to_contain_text('требуется проверка')
    page.goto(base+'#skill/6/8')
    expect(page.locator('#detail .badge')).to_have_text('Расхождение названий')


def check_hard_mode(page, base):
    page.goto(base+'#atlas')
    page.click('.atlas-tabs a[href="#hard"]')
    expect(page.locator('.card')).to_have_count(8)
    page.click('.hard-note summary')
    expect(page.locator('.hard-note')).to_contain_text('112 осколков')
    page.fill('.search input','Steady Saw')
    expect(page.locator('.card')).to_have_count(1)
    page.click('.card a')
    expect(page.locator('#detail')).to_contain_text('десять ударов')
    page.click('g[data-card="18,2"]')
    expect(page.locator('#detail')).to_contain_text('на 120%')
    page.click('.back')
    page.fill('.search input','')
    page.click('[data-filter=fire]')
    expect(page.locator('.card')).to_have_count(2)
    for i in range(16,24):
        page.goto(base+f'#skill/{i}')
        page.wait_for_selector(f'g[data-card="{i},1"]')
        assert page.locator('[data-node]').count()==page.locator('g[data-card]').count()
        expect(page.locator('main a[href^="#calc"],main .cost-link')).to_have_count(0)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), i
        assert page.evaluate("""() => [...document.querySelectorAll('g[data-card]')].every(g=>{
            const box = g.querySelector('rect').getBBox()
            return [...g.querySelectorAll('text')].every(t=>t.getBBox().x+t.getBBox().width<=box.x+box.width)
        })"""), i
    page.goto(base+'#skill/19/11')
    expect(page.locator('#detail')).to_contain_text('Феникс + пончик + шар')
    expect(page.locator('#detail a[href^="#skill/19/"]')).to_have_count(3)
    expect(page.locator('#detail')).not_to_contain_text('перезарядк')
    page.click('#detail a[href="#skill/19/12"]')
    expect(page.locator('#detail a[href="#skill/17"]')).to_have_count(1)
    page.goto(base+'#hard')
    page.fill('.search input','пончик')
    expect(page.locator('.card a[href="#skill/19/13"]')).to_have_count(1)
    page.fill('.search input','')
    page.goto(base+'#skill/23/7')
    expect(page.locator('#detail')).to_contain_text('вероятностью 10%')
    expect(page.locator('#detail')).to_contain_text('игнорирует сопротивление')
    expect(page.locator('path[stroke-dasharray]')).to_have_count(3)
    page.click('g[data-card="23,3"]')
    page.click('#detail a[href="#skill/23/2"]')
    expect(page.locator('#detail')).to_contain_text('от чего считается процент')
    page.goto(base+'#skill/16/10')
    expect(page.locator('#detail')).to_contain_text('уменьшается вдвое')
    expect(page.locator('#detail a[href^="#skill/16/"]')).to_have_count(4)
    page.goto(base+'#skill/17/10')
    expect(page.locator('#detail')).to_contain_text('Ур. 17 · по данным игроков')
    expect(page.locator('#detail .warn a')).to_have_count(2)
    page.click('#detail .warn a[href="#skill/17/8"]')
    expect(page.locator('#detail .warn a[href="#skill/17/10"]')).to_have_count(1)
    page.goto(base+'#skill/16/3')
    expect(page.locator('#detail')).to_contain_text('на 240%')
    expect(page.locator('#detail')).to_contain_text('Ур. 9')
    assert page.locator('#detail .refs a').first.get_attribute('href').endswith('#t=275')
    page.goto(base+'#hmplan/19/11')
    expect(page.locator('#hm-result li')).to_have_count(4)
    expect(page.locator('#hm-result')).to_contain_text('монет')
    page.fill('#hm-level','21')
    expect(page.locator('#hm-result')).not_to_contain_text('монет')
    page.goto(base+'#hmplan/17/10')
    page.click('[data-goal="8"]')
    expect(page.locator('#hm-result')).to_contain_text('Несовместимы')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('#clear-hm')
    expect(page.locator('#hm-result li')).to_have_count(0)
    page.goto(base+'#updates')
    page.select_option('#source-skill','16')
    expect(page.locator('[data-source="16"]:visible')).to_have_count(10)
    for card, text in [('2/9','оглушает цель на 2 секунды'), ('2/11','ещё один малый ураган'),
                       ('6/5','увеличивается на 25%'), ('13/10','1% максимального'),
                       ('14/8','постепенно растёт до 200%')]:
        page.goto(base+'#skill/'+card)
        expect(page.locator('#detail')).to_contain_text(text)


def check_planner(page, base):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.set_viewport_size(dict(width=320, height=800))
    page.set_default_timeout(6000)
    def visit(name):
        page.goto(base+'#'+name)
        expect(page.locator('.planTabs a[aria-current]')).to_have_attribute('href','#'+name)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), name
    visit('pupils')
    page.select_option('[data-option=skill]','10')
    page.fill('[data-option=level]','0')
    page.press('[data-option=level]','Tab')
    expect(page.locator('#need')).to_contain_text("4 783")
    page.click('[data-talent="2"]')
    page.reload()
    expect(page.locator('[data-talent="2"]')).to_have_attribute('aria-pressed','true')
    visit('equipment')
    page.fill('[data-option=end0]','200')
    expect(page.locator('#total')).to_contain_text("20 100")
    page.fill('[data-option=end0]','201')
    expect(page.locator('[data-act=equip]')).to_be_disabled()
    visit('scan')
    page.fill('#scan','Ученик 1 шаг 12\nStaff Lv. 65')
    page.click('[data-act=parse]')
    page.uncheck('[data-keep="0"]')
    page.click('[data-act=importStats]')
    expect(page.locator('[data-option="gear.0.level"]')).to_have_value('65')
    expect(page.locator('[data-option="pupils.0.level"]')).to_have_value('0')
    visit('bestiary')
    expect(page.locator('#beasts article')).to_have_count(19)
    assert page.evaluate("new Set([...document.querySelectorAll('[data-beast]')].map(c=>c.toDataURL())).size") == 19
    page.select_option('#enemyRole','Элита')
    expect(page.locator('#beasts article')).to_have_count(2)
    page.select_option('#enemyRole','')
    page.select_option('#sighting',label='Обычный 14')
    expect(page.locator('#beasts article')).to_have_count(3)
    page.click('[data-match="17"] summary')
    expect(page.locator('[data-match="17"]')).to_contain_text('5 общих',timeout=20000)
    page.select_option('#sighting',label='ХМ 10')
    expect(page.locator('#beasts article')).to_have_count(1)
    expect(page.locator('#beasts')).to_contain_text('Паучок')
    page.select_option('#sighting','')
    page.click('[data-trial="6"]')
    expect(page.locator('[data-option=trial]')).to_have_value('6')
    page.select_option('[data-option=trial]','0')
    visit('bestiary')
    page.fill('#monster','голем')
    expect(page.locator('#beasts article')).to_have_count(2)
    page.check('#risk')
    expect(page.locator('#beasts article')).to_have_count(1)
    visit('advisor')
    page.fill('[data-option=books]','10')
    page.click('[data-act=advise]')
    page.click('[data-act=take0]')
    expect(page.locator('[data-option=books]')).to_have_value('0')
    page.click('[data-act=undo]')
    expect(page.locator('[data-option=books]')).to_have_value('10')
    visit('inventory')
    page.click('[data-act=add]')
    page.click('[data-act=solve]')
    expect(page.locator('#result')).to_contain_text('Комплект 1')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    visit('stages')
    page.select_option('[data-option=hm]','1')
    page.fill('[data-option=size]','1')
    page.select_option('[data-option=foe]','2')
    expect(page.locator('[data-allow][value="3"]')).to_be_disabled()
    page.click('[data-act=search]')
    page.click('[data-act=battle0]')
    expect(page.locator('#hm')).to_be_checked()
    page.goto(base+'#hero')
    page.click('[data-act=share]')
    expect(page.locator('#qr svg')).to_be_visible()
    link=page.input_value('#output input')
    page.goto(base+'#'+link.split('#')[1])
    expect(page.locator('main')).to_contain_text('По ссылке ·')
    assert not errors, errors
    print('Planner pages, budget undo, import, item limits and QR sharing passed')

def check_offline(page, base):
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.goto(base+'files/DoodleLab-18.0-guide.html#skill/10/5')
    page.context.set_offline(True)
    expect(page.locator('#detail')).to_contain_text('Раскол при попадании')
    # Enumerate ordered goals with their prerequisites, separately from level gates.
    audit = page.evaluate("""() => {
      const differences = [];
      let tested = 0;
      for (const t of allTrees) {
        for (const a of t.nodes) for (const b of t.nodes) {
          if (a === b) continue;
          const ids = pathTo(t,b.id,pathTo(t,a.id));
          const cards = [...ids].map(k=>t.nodes[k-1]);
          if (cards.some(n=>n.levelStatus==='unclear')) continue;
          const expected = cards.some(n=>n.excludes.some(k=>ids.has(k))) ||
            (t.source===10 && ids.has(5) && ids.has(6) && cards.indexOf(t.nodes[4])<cards.indexOf(t.nodes[5]));
          if (!!blocked(t,ids,40)!==expected) differences.push([t.source,a.id,b.id]);
          tested++;
        }
      }
      return {tested,differences};
    }""")
    assert not audit['differences'], audit
    print('Ordered pairs including prerequisites', audit['tested'])
    check_catalog(page)
    assert page.locator('[download="shard.svg"]').get_attribute('href').startswith('data:image/svg+xml')
    page.click('#detail .btn')
    expect(page.locator('#total')).to_contain_text('Ледоруб')
    page.click('nav a[href="#upgrade"]')
    page.click('[data-role=student]')
    page.select_option('#start','5')
    page.select_option('#goal','15')
    assert amount(page,'books') == 2227
    page.click('nav a[href="#atlas"]')
    page.click('.atlas-tabs a[href="#hard"]')
    page.click('.card a[href="#skill/16"]')
    expect(page.locator('#detail')).to_contain_text('два дополнительных пуска')
    assert page.locator('[download="crescent.svg"]').get_attribute('href').startswith('data:image/svg+xml')
    page.click('.back')
    page.click('.card a[href="#skill/23"]')
    page.click('g[data-card="23,4"]')
    expect(page.locator('#detail')).to_contain_text('Знака прибавки нет')
    assert page.locator('[download="blizzard.svg"]').get_attribute('href').startswith('data:image/svg+xml')
    page.click('nav a[href="#gems"]')
    page.fill('#gemQuery','№81')
    page.select_option('[data-option=slot]','2')
    page.select_option('[data-option=rank]','2')
    page.click('[data-act^=try]')
    page.click('[data-act=applyTry]')
    expect(page.locator('[data-slot="2"][open] summary')).to_contain_text('Глубокая заморозка')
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
    # Enumerate ordered goals with their prerequisites, separately from level gates.
    audit = page.evaluate("""() => {
      const differences = [];
      let tested = 0;
      for (const t of allTrees) {
        for (const a of t.nodes) for (const b of t.nodes) {
          if (a === b) continue;
          const ids = pathTo(t,b.id,pathTo(t,a.id));
          const cards = [...ids].map(k=>t.nodes[k-1]);
          if (cards.some(n=>n.levelStatus==='unclear')) continue;
          const expected = cards.some(n=>n.excludes.some(k=>ids.has(k))) ||
            (t.source===10 && ids.has(5) && ids.has(6) && cards.indexOf(t.nodes[4])<cards.indexOf(t.nodes[5]));
          if (!!blocked(t,ids,40)!==expected) differences.push([t.source,a.id,b.id]);
          tested++;
        }
      }
      return {tested,differences};
    }""")
    assert not audit['differences'], audit
    print('Ordered pairs including prerequisites', audit['tested'])
    check_catalog(page)
    page.goto(base+'#gems/14')
    page.select_option('[data-option=rank]','6')
    expect(page.locator('.gemCard')).to_contain_text('Эпический · +12%')
    page.fill('[data-personal="14"]','Тест')
    page.select_option('[data-option=rank]','3')
    expect(page.locator('[data-personal="14"]')).to_have_value('')
    page.goto(base+'#en/10/6')
    expect(page.locator('#enDetail')).to_contain_text('One extra projectile')
    assert page.evaluate('Sim.trees.every((t,i)=>t.nodes.length===English.effects[i].length)')
    page.goto(base+'#mission/35/1')
    expect(page.locator('#encounters')).to_contain_text('ледяной стены')
    page.fill('#nSkills','1')
    page.fill('#cardcap','0')
    page.click('#recommend')
    expect(page.locator('#advisory')).to_contain_text('ХМ · 35')
    expect(page.locator('#advisory')).to_contain_text('нет доступных стартовых')
    page.select_option('#mode','0')
    expect(page.locator('#encounters')).to_contain_text('Ледяная кукла')
    page.goto(base+'#library')
    assert page.locator('#publicLink').input_value().startswith('https://konovar68.github.io/doodle-lab-site/#hero/')
    page.goto(base+'#workshop')
    page.click('#compareGear')
    expect(page.locator('#gearReport')).to_contain_text('/30 побед')
    page.goto(base+'#buildpath/10/6')
    page.click('[data-target="10.5"]')
    expect(page.locator('#planresult')).to_contain_text('Карт · 5')
    page.click('#empty')
    page.click('[data-target="10.5"]')
    expect(page.locator('[data-target="10.6"]')).to_be_disabled()
    page.click('#empty')
    page.select_option('#branch','12')
    page.click('[data-target="12.17"]')
    expect(page.locator('#planresult')).to_contain_text('Арктическая сосулька')
    expect(page.locator('#planresult')).to_contain_text('Навыков · 3')
    page.click('#empty')
    page.goto(base+'#atlas')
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
    expect(page.locator('#detail')).to_contain_text('Торнадо становится электрическим')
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
    volley = page.locator('#options input[value="6"]')
    pick = page.locator('#options input[value="5"]')
    page.select_option('#level','12')
    expect(volley).to_be_disabled()
    page.select_option('#level','13')
    for card in [1,8]:
        page.check(f'#options input[value="{card}"]')
    volley.check()
    pick.check()
    expect(volley).to_be_checked()
    expect(volley).to_be_enabled()
    expect(page.locator('#total')).to_contain_text('Залп сохраняется')
    volley.uncheck()
    expect(volley).to_be_disabled()
    expect(page.locator('#options')).to_contain_text('нужно взять до')
    pick.uncheck()
    expect(volley).to_be_enabled()
    page.goto(base+'#skill/10/10')
    expect(page.locator('#detail h2')).to_have_text('Расщепление сосульки')
    expect(page.locator('g[data-card="10,10"]')).to_contain_text('Расщепление сосульки')
    expect(page.locator('g[data-card="10,9"]')).to_contain_text('Удар сосульки')
    page.goto(base+'#calc/10/5')
    expect(volley).to_be_disabled()
    page.select_option('#spell','15')
    page.select_option('#level','24')
    page.check('#options input[value="9"]')
    page.check('#options input[value="10"]')
    expect(page.locator('#total')).to_contain_text('Взрыв до Серии')
    page.uncheck('#options input[value="9"]')
    page.check('#options input[value="9"]')
    expect(page.locator('#total')).to_contain_text('Серия до Взрыва')
    page.check('#options input[value="11"]')
    expect(page.locator('#total')).to_contain_text('несколькими дополнительными')
    page.select_option('#level','25')
    expect(page.locator('#total')).to_contain_text('снятие ограничений')
    expect(page.locator('#options input[value="10"]')).to_be_checked()
    page.goto(base+'#calc/7/7')
    page.check('#options input[value="8"]')
    expect(page.locator('#total')).to_contain_text('финального вихря')
    page.goto(base+'#calc/1/8')
    expect(page.locator('#total')).to_contain_text('Сильный разряд')
    page.check('#options input[value="3"]')
    expect(page.locator('#total')).to_contain_text('после Проводимости')
    page.goto(base+'#hmplan/17/13')
    expect(page.locator('#hm-result li')).to_have_count(3)
    expect(page.locator('#hm-result')).to_contain_text('могут помешать')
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
    check_costs(page, base)
    check_sources(page, base)
    check_hard_mode(page, base)
    page.goto(base+'#lab')
    page.check('#spatial')
    page.locator('#timeline').evaluate("e => { e.value=e.max; e.dispatchEvent(new Event('input')) }")
    expect(page.locator('#result')).to_contain_text('Траектории')
    page.uncheck('#spatial')
    page.locator('#timeline').evaluate("e => { e.value=e.max; e.dispatchEvent(new Event('input')) }")
    expect(page.locator('[data-pick]')).to_have_count(3)
    page.click('[data-pick]:first-child')
    page.locator('#timeline').evaluate("e => { e.value=e.max; e.dispatchEvent(new Event('input')) }")
    page.click('#undoPick')
    expect(page.locator('[data-pick]')).to_have_count(3)
    page.goto(base+'#hero')
    page.click('[data-slot="0"] summary')
    page.select_option('[data-option="gear.0.gem"]','11')
    page.fill('#buildname','<img src=x onerror=alert()>')
    page.click('[data-act=save]')
    expect(page.locator('[data-load] img')).to_have_count(0)
    # A saved 9.0 build predates spatial simulation. Restore its original mode.
    page.evaluate("""() => {
        const saved = JSON.parse(localStorage.getItem('lab.builds'))
        delete saved[0].c.spatial
        localStorage.setItem('lab.builds', JSON.stringify(saved))
    }""")
    page.goto(base+'#lab')
    page.check('#spatial')
    page.goto(base+'#hero')
    page.click('[data-load="0"]')
    page.goto(base+'#lab')
    expect(page.locator('#spatial')).not_to_be_checked()
    page.goto(base+'#hero')
    page.click('[data-act=share]')
    link=page.input_value('#output input')
    page.goto(base+'#'+link.split('#')[1])
    page.click('[data-act=use]')
    page.goto(base+'#analysis')
    page.select_option('[data-option=n]','10000')
    page.click('[data-act=compare]')
    page.click('[data-act=cancel]')
    expect(page.locator('#status')).to_have_text('Остановлено')
    page.select_option('[data-option=n]','10')
    page.click('[data-act=compare]')
    expect(page.locator('#ranking')).to_contain_text('Лидер')
    page.click('[data-act=suggest]')
    expect(page.locator('#advice')).to_contain_text('Прогноз')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#growth')
    expect(page.locator('#stones h3')).to_contain_text('13 255')
    expect(page.locator('#books')).to_contain_text('4 783')
    page.goto(base+'#gems')
    expect(page.locator('.gemCard')).to_have_count(99)
    page.fill('#gemQuery','№81')
    expect(page.locator('.gemCard')).to_have_count(1)
    expect(page.locator('.gemCard')).to_contain_text('Глубокая заморозка')
    page.click('[data-star="81"]')
    page.click('[data-act=resetGems]')
    page.click('[data-toggle=favorite]')
    expect(page.locator('.gemCard')).to_have_count(1)
    page.click('[data-star="81"]')
    expect(page.locator('.gemCard')).to_have_count(0)
    page.goto(base+'#gems/76')
    expect(page.locator('.focusRank b')).to_have_text('—')
    page.select_option('[data-option=slot]','4')
    expect(page.locator('[data-act^=equip]')).to_have_count(0)
    page.select_option('[data-option=rank]','2')
    expect(page.locator('.focusRank b')).to_have_text('-20%')
    expect(page.locator('[data-act^=equip]')).to_have_count(1)
    page.goto(base+'#gems')
    before=page.evaluate("localStorage.getItem('lab.active')")
    page.select_option('[data-option=slot]','0')
    page.click('[data-act=try2]')
    page.select_option('[data-option=k0]','2')
    page.click('[data-act=startTry]')
    expect(page.locator('#pairResult')).to_contain_text('Показатели совпали',timeout=20000)
    assert page.evaluate("localStorage.getItem('lab.active')")==before
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('[data-act=hideTry]')
    page.click('[data-act=try2]')
    page.click('[data-act=applyTry]')
    expect(page.locator('[data-slot="0"][open] summary')).to_contain_text('Урон навыков')
    page.goto(base+'#gems')
    page.select_option('[data-option=slot]','0')

    page.click('[data-act=equip2]')
    expect(page.locator('[data-slot="0"] summary')).to_contain_text('Урон навыков')
    page.goto(base+'#enemies')
    page.click('[data-act=target2]')
    expect(page.locator('[data-option=target]')).to_have_value('2')
    page.click('#night')
    expect(page.locator('html')).to_have_class('night')
    page.click('#night')
    page.goto(base+'#calibrate')
    expect(page.locator('#reference-result')).to_contain_text('8:10')
    page.select_option('#reference','19')
    expect(page.locator('#reference-result')).to_contain_text('8:06')
    expect(page.locator('#reference-result')).to_contain_text('Ледоруб')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.click('[data-act=sample]')
    expect(page.locator('[data-option=waves]')).to_have_value('20')
    expect(page.locator('[data-option=stage]')).to_have_value('19')
    page.goto(base+'#calibrate')
    page.fill('[data-option=scale]','130')
    page.click('[data-act=model]')
    expect(page.locator('[data-option=scale]')).to_have_value('130')
    for i in range(3):
        for k,v in dict(source=f'test{i}',version='sample',date='2024-02-29',wall=10,kills=55,seconds=86).items():
            page.fill(f'#record [name={k}]',str(v))
        page.click('#record button')
    page.click('[data-act=fit]')
    expect(page.locator('#validation')).to_contain_text('Проверка · test2')
    page.click('details:has(#records) summary')
    page.click('[data-act=copy]')
    page.click('[data-act=import]')
    expect(page.locator('#message')).to_contain_text('уже есть')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    for route in ['calc','gems','enemies','download','updates','atlas']:
        page.goto(base+'#'+route)
        page.wait_for_function("document.title.startsWith(document.querySelector('h1').textContent) && location.hash === '#'+current.split('/')[0]")
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), route
    assert not errors, errors
    if not os.getenv('SITE_URL'):
        page.evaluate('navigator.serviceWorker.ready')
        page.wait_for_function('!!navigator.serviceWorker.controller')
        page.context.set_offline(True)
        page.goto(base+'#lab')
        page.reload()
        expect(page.locator('#timeline')).to_be_visible()
        page.goto(base+'#gems/65')
        expect(page.locator('.gemCard')).to_contain_text('Ледяной шторм')
        page.context.set_offline(False)
    print('Passed atlas, navigation, diagrams, calculator, bookmarks and layout checks')


def check_journey(page, base):
    page.set_viewport_size(dict(width=360,height=808))
    page.goto(base+'#profiles')
    expect(page.locator('#savePerson')).to_be_visible()
    page.fill('#alias','Маг 1')
    page.fill('[data-skill-level="10"]','17')
    page.click('#savePerson')
    page.click('#exportPerson')
    backup = page.locator('#backup').input_value()
    assert 'Маг 1' in backup
    page.fill('#backup','{}')
    page.click('#importPerson')
    expect(page.locator('#notice')).to_contain_text('Проверьте')
    page.fill('#backup',backup)
    page.click('#importPerson')
    expect(page.locator('[data-restore]')).to_have_count(2)
    page.click('[data-restore="0"]')
    expect(page.locator('[data-skill-level="10"]')).to_have_value('17')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.evaluate("localStorage.setItem('lab.inventory', JSON.stringify({3:4}))")
    page.goto(base+'#jewels')
    page.click('#appraise')
    expect(page.locator('#gemBest')).to_contain_text('Перенести',timeout=30000)
    expect(page.locator('#singles article').first).to_contain_text('Победы')
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#lab')
    page.check('#spatial')
    page.uncheck('#manual')
    page.click('#curve')
    assert int(page.input_value('#timeline'))>0
    page.locator('#timeline').evaluate("e => {e.value=e.max;e.dispatchEvent(new Event('input'))}")
    page.click('#reviewWave')
    expect(page.locator('#result')).not_to_be_visible()
    page.click('[data-seek="0"]')
    expect(page.locator('#timeline')).to_have_value('0')
    page.goto(base+'#mission/14/0')
    page.fill('#nSkills','1')
    page.fill('#nWaves','2')
    page.click('#recommend')
    expect(page.locator('#modelDelta')).to_contain_text('Контроль',timeout=30000)
    expect(page.locator('#modelDelta')).to_contain_text('/30')
    page.fill('#stageNo','15')
    expect(page.locator('#modelDelta')).to_have_count(0)
    page.goto(base+'#economy')
    page.locator('#calendar summary').first.click()
    page.fill('#goals10','18')
    page.fill('#daycoins','40000')
    page.fill('#dayshards','6000')
    page.click('#project')
    expect(page.locator('#schedule')).to_contain_text('День 1')
    page.click('#roi')
    expect(page.locator('#yields article').first).to_contain_text('DPS',timeout=20000)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#community')
    expect(page.locator('#draftPost')).to_have_value(re.compile('.*#hero/',re.S))
    assert page.get_attribute('#sendPost','href').startswith('https://github.com/konovar68/doodle-lab-site/issues/new?')
    example=page.evaluate("""() => Journey.draft(Lab.context().c,{date:'2024-06-05',version:'<img src=x>',wall:10,kills:50,seconds:40}).body""")
    page.route('https://api.github.com/**',lambda route:route.fulfill(json=[dict(title='[DL15] тест',number=91,body=example,comments=5,user=dict(login='<b>!!!</b>'),reactions={'+1':3})]))
    page.click('#loadBoard')
    expect(page.locator('#board')).to_contain_text('3 голосов')
    expect(page.locator('#board img')).to_have_count(0)
    page.check('#realOnly')
    page.click('[data-journal]')
    expect(page.locator('#board')).to_contain_text('Запись добавлена')
    page.fill('#rankStage','99')
    expect(page.locator('#board article')).to_have_count(0)
    assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
    page.goto(base+'#calibrate')
    page.click('#scanReport summary')
    page.fill('#scan','Стена 72%\nУбито 120\nTime 03:04')
    page.click('#analyzeReport')
    expect(page.locator('#record [name=seconds]')).to_have_value('184')
    expect(page.locator('#record [name=wall]')).to_have_value('72')
    expect(page.locator('#record [name=kills]')).to_have_value('120')
    # JOURNEY
    page.goto(base+'#audit')
    page.select_option('#auditTree','10')
    page.select_option('#why','1')
    expect(page.locator('#auditRows article')).to_have_count(2)
    expect(page.locator('#auditRows')).to_contain_text('Взять до карты')
    page.goto(base+'#sockets')
    page.uncheck('#owned')
    page.click('#install')
    expect(page.locator('#mount button[data-remove]')).to_have_count(1)
    page.click('#mount button[data-remove]')
    page.goto(base+'#school')
    page.click('#duos')
    expect(page.locator('#ranking')).to_contain_text('Нужны')
    page.goto(base+'#walls')
    expect(page.locator('#costsW')).to_contain_text('190000')
    page.click('#weigh')
    expect(page.locator('#fortResult')).to_contain_text('ремонт')
    page.goto(base+'#matrix')
    expect(page.locator('#matrixRows details')).to_have_count(19)
    page.goto(base+'#arena')
    page.fill('#waveN','3')
    expect(page.locator('#waveRows details:visible')).to_have_count(3)
    # ULTIMATE
    page.close()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
    server = ThreadingHTTPServer(('127.0.0.1',0),partial(Handler,directory='.'))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    try:
        base = os.getenv('SITE_URL', f'http://127.0.0.1:{server.server_port}/public/')
        check_journey(browser.new_page(), base)
        check_planner(browser.new_page(), base)
        check(browser.new_page(), base)
        check_offline(browser.new_page(), base)
    finally:
        server.shutdown()
        browser.close()
