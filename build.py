"""Generate the client-side SVG library from the downloadable diagrams."""
import json
from pathlib import Path
from xml.etree import ElementTree as ET

public = Path(__file__).parent / 'public'
charts = {}
for path in sorted((public / 'charts').glob('*.svg')):
    svg = path.read_text(encoding='utf-8')
    for el in ET.fromstring(svg).iter():
        if el.tag.split('}')[-1] not in {'svg','rect','text','g','path','polygon','line','circle','polyline'}:
            raise ValueError(el.tag)
        if any(name.lower().startswith('on') or 'href' in name.lower() for name in el.attrib):
            raise ValueError(el.attrib)
    charts[path.stem.upper()] = svg
assert len(charts) == 15
(public / 'charts.js').write_text('const charts = '+json.dumps(charts, ensure_ascii=False)+';\n', encoding='utf-8')
