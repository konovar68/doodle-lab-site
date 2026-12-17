"""Synchronise the SVG labels with the catalogue and build the browser library."""
from hard_charts import draw_hard_chart

import argparse
import json
import re
from pathlib import Path
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape

public = Path(__file__).parent / 'public'
catalog = json.loads((public / 'catalog.js').read_text(encoding='utf-8')
                     .removeprefix('const catalog = ').strip().removesuffix(';'))
labels = {
    'video': 'ВИДЕО', 'stage': 'СТУПЕНЬ ?', 'alias': 'НАЗВАНИЕ ?',
    'screen': 'СНИМОК', 'patch': 'ОБНОВЛЕНИЕ', 'community': 'СООБЩЕСТВО',
    'name': 'ПО НАЗВАНИЮ', 'scheme': 'СХЕМА', 'unknown': 'НЕТ ДАННЫХ',
}


def validate(node):
    assert node['detail'] and node['effect'] and node['status'] in labels
    assert not {'example', 'amount', 'modifier'} & node.keys()
    for ref in node['refs']:
        assert catalog['sources'][ref]['url'].startswith('https://')
    if node['status'] in {'screen', 'patch', 'community', 'video', 'stage', 'alias'}:
        assert node['refs']
    if node['status'] in {'video', 'stage', 'alias'}:
        assert any('#t=' in catalog['sources'][ref]['url'] for ref in node['refs'])
    if node['status'] not in {'screen', 'patch', 'video'}:
        assert not re.search(r'[+−%]|\d+[,\.]\d+', node['effect'])


def sync_card(match):
    group = match[0]
    tree, index = map(int, match.groups())
    node = catalog['trees'][tree - 1]['nodes'][index - 1]
    if node['role'] == 'upgrade' and not node.get('linkedNode'):
        tag = f"{tree:02}.{index:02} · {labels[node['status']]}"
        group = re.sub(r'(<text [^>]+>).*?</text>', r'\g<1>'+tag+'</text>', group, count=1)
    if node['levelStatus'] != 'unmarked':
        level = 'УР. ' + str(node['level'] or '?')
        group = re.sub(r'УР\. (?:\d+|\?)', level, group)
        assert f'>{level}<' in group
    effect = escape(node['effect'])
    size = 15 if len(effect) > 26 else 16 if len(effect) > 23 else 17
    return re.sub(r'font-size="\d+"([^>]+>)[^<]*</text></g>$',
                  lambda m: f'font-size="{size}"{m[1]}{effect}</text></g>', group)


def build(refresh=False):
    skills = catalog['trees'] + catalog['hard'] + catalog['hardExtras']
    assert all(t['source'] == i for i,t in enumerate(skills,1))
    choices = set()
    for key, cards in catalog['hardVideo'].items():
        assert key in catalog['hardLearn'] and 16 <= int(key) <= len(skills)
        for card in cards:
            assert card['en'] and card['ru'] and card['effect'] and card['seen']
            for clip, seconds, chosen in card['seen']:
                assert str(clip) in catalog['hardClips'] and seconds >= 0
                assert 'solo'+str(clip) in catalog['sources'] and chosen in (0,1)
                if chosen:
                    assert (clip,seconds) not in choices
                    choices.add((clip,seconds))
    charts = {}
    for number, tree in enumerate(catalog['trees'] + catalog['hard'], 1):
        assert tree['source'] == number and tree['nodes']
        for ref in [tree['guide'], *tree.get('refs', []), *catalog['hardRefs']]:
            assert catalog['sources'][ref]['url'].startswith('https://')
        for idx, node in enumerate(tree['nodes'], 1):
            assert node['id'] == idx
            validate(node)
            for peer in node.get("blockedAfter", []):
                assert 1 <= peer <= len(tree["nodes"]) and peer != idx
                assert peer not in node["excludes"] and peer not in node["incoming"]
            if tree.get('hard') and (node['incoming'] or node['excludes'] or node['levelStatus'] == 'community'):
                assert node['pathRef'] in node['refs']
            for peer in node['excludes']:
                assert 1 <= peer <= len(tree['nodes']) and peer != idx
                assert idx in tree['nodes'][peer-1]['excludes']
            assert not set(node['incoming']).intersection(node['excludes'])
        # Validate complete routes before the browser recursively expands them.
        routes = {}
        def route(idx, trail):
            assert 1 <= idx <= len(tree['nodes']) and idx not in trail, (number, idx, trail)
            if idx not in routes:
                path = {idx}
                for parent in tree['nodes'][idx-1]['incoming']:
                    path.update(route(parent, trail | {idx}))
                assert not any(path.intersection(tree['nodes'][k-1]['excludes']) for k in path), (number, idx)
                routes[idx] = path
            return routes[idx]
        for node in tree['nodes']:
            route(node['id'], set())
        kind = tree['kind']
        assert kind not in charts
        path = public / 'charts' / (kind.lower() + '.svg')
        svg = path.read_text(encoding='utf-8') if path.exists() else ''
        if tree.get('hard'):
            updated = draw_hard_chart(tree, labels)
        else:
            updated = re.sub(r'<g data-card="(\d+),(\d+)">.*?</g>', sync_card, svg)
            updated = re.sub(r'DOODLE LAB +/ +\d+\.\d+ +• +ВЕТКИ НАВЫКОВ',
                             'DOODLE LAB    /    АТЛАС     •     ВЕТКИ НАВЫКОВ', updated)
        if updated != svg:
            if not refresh:
                raise ValueError(f'{path} is stale. Run python3 build.py --refresh')
            path.write_text(updated, encoding='utf-8')
        cards = {}
        for el in ET.fromstring(updated).iter():
            if el.tag.split('}')[-1] not in {'svg','rect','text','g','path','polygon','line','circle','polyline'}:
                raise ValueError(el.tag)
            if any(name.lower().startswith('on') or 'href' in name.lower() for name in el.attrib):
                raise ValueError(el.attrib)
            if 'data-card' in el.attrib:
                cards[el.get('data-card')] = el[-1].text
        assert cards == {f"{tree['source']},{n['id']}": n['effect'] for n in tree['nodes']}, kind
        charts[kind] = updated
    assert len(charts) == 15 + len(catalog['hard'])
    (public / 'charts.js').write_text('const charts = '+json.dumps(charts, ensure_ascii=False)+';\n', encoding='utf-8')
    return charts


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--refresh', action='store_true', help='rewrite labels in the tracked SVGs')
    build(parser.parse_args().refresh)
