"""Rebuild the offline guide, PDF, PNGs and checksums from the website."""
import base64
import hashlib
import re
import shutil
import zipfile
from xml.etree import ElementTree as ET

import fitz
from playwright.sync_api import sync_playwright

from build import build, catalog, public

files = public / 'files'
prefix = 'DoodleLab-170.0-'
site = 'https://konovar68.github.io/doodle-lab-site/'


def offline():
    html = (public / 'index.html').read_text(encoding='utf-8')
    html = html.replace('    <script type="module" src="vision/inspect.mjs"></script>\n', '')
    html = html.replace('<html lang="ru">', '<html lang="ru" data-offline>')
    html = html.replace('<link rel="manifest" href="manifest.webmanifest" />', "")
    html = re.sub(r'<link\s+rel="preload"[^>]+>', '', html)
    css = (public / 'style.css').read_text(encoding='utf-8')
    license_text = (public / 'assets/OFL.txt').read_text(encoding='utf-8')
    html = html.replace('<link rel="stylesheet" href="style.css" />',
                        f'<style>/* {license_text} */\n{css}</style>')
    script = r'<script defer src="(\w+\.js)"></script>'
    scripts = []
    for name in re.findall(script, html):
        js = (public / name).read_text(encoding='utf-8')
        assert '</script' not in js.lower()
        scripts.append(f'<script>\n{js}</script>')
    html = re.sub(script, '', html).replace('</body>', '\n'.join(scripts) + '\n</body>')
    for name, mime in [('coach-demo.webm', 'video/webm'), ('mage.svg', 'image/svg+xml'), ('logo.svg', 'image/svg+xml'),
                       ('manrope.ttf', 'font/ttf')]:
        path = 'assets/' + name
        raw = base64.b64encode((public / path).read_bytes()).decode('ascii')
        html = html.replace(path, f'data:{mime};base64,{raw}')
    html = html.replace('href="files/', f'href="{site}files/')
    html = '\n'.join(line.rstrip() for line in html.splitlines()) + '\n'
    (files / (prefix + 'guide.html')).write_text(html, encoding='utf-8')


def diagrams(charts):
    report = fitz.open()
    toc = []
    with sync_playwright() as pw, zipfile.ZipFile(files / (prefix + 'PNG.zip'), 'w') as archive:
        browser = pw.chromium.launch(executable_path=shutil.which('google-chrome') or shutil.which('chromium'))
        page = browser.new_page()
        skills = catalog['trees'] + catalog['hard'] + catalog['hardExtras']
        page.set_content((files / (prefix + 'guide.html')).read_text(encoding='utf-8'))
        sheets = [(t, charts[t['kind']]) for t in skills if 'kind' in t]
        for key, cards in catalog['hardVideo'].items():
            skill = skills[int(key) - 1]
            svg = page.evaluate('([name,cards])=>branchImage(name,cards)', [skill['ru'], cards])
            sheets.append((dict(skill, ru=skill['ru']+' · карты боя', en=skill['en']+'-Solo'), svg))
        for tree, svg in sheets:
            root = ET.fromstring(svg)
            w, h = root.get('width'), root.get('height')
            page.set_content(f'<style>@page{{size:{w}px {h}px;margin:0}}body{{margin:0}}svg{{display:block}}</style>{svg}')
            overflow = page.evaluate("""() => [...document.querySelectorAll('[data-card] text:last-child')]
              .filter(el => el.getComputedTextLength()>270).map(el => el.textContent)""")
            assert not overflow, overflow
            pdf = fitz.open(stream=page.pdf(prefer_css_page_size=True, print_background=True), filetype='pdf')
            assert len(pdf) == 1
            report.insert_pdf(pdf)
            toc.append([1, tree['ru'], len(report)])
            png = pdf[0].get_pixmap(matrix=fitz.Matrix(2, 2), alpha=False)
            entry = zipfile.ZipInfo(f"{tree['source']:02}-{tree['en'].replace(' ', '-')}.png")
            archive.writestr(entry, png.tobytes('png'))
            pdf.close()
        browser.close()
    report.set_toc(toc)
    report.save(files / (prefix + 'diagrams.pdf'), garbage=4, deflate=True)
    report.close()


if __name__ == '__main__':
    charts = build(refresh=True)
    offline()
    diagrams(charts)
    hashes = [f'{hashlib.sha256(p.read_bytes()).hexdigest()}  {p.name}\n'
              for p in sorted(files.glob('DoodleLab*'))]
    (files / 'SHA256SUMS').write_text(''.join(hashes), encoding='utf-8')
