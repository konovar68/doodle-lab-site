"""Partial Hard Mode diagrams. Only documented paths have arrows."""
from xml.sax.saxutils import escape

# Each column lists (node id, row). Half rows centre a node between two inputs.
# Other nodes are listed below the paths with no implied dependencies.
PATHS = {
    'CRESCENT': [[(3, 0), (7, 1), (8, 2), (6, 3), (1, 4), (9, 5)],
                 [(5, 1), (10, 3.5)]],
    'CHARGE': [[(5, 0), (7, 1), (12, 2)], [(9, 1), (2, 2)], [(10, 0), (11, 1)]],
    'SAW': [[(3, 0)], [(7, 0)]],
    'FIRESTORM': [[(5, 0), (6, 1), (2, 2), (12, 3), (13, 4), (14, 5)], [(7, .5), (8, 2), (11, 4)], [(9, 2)]],
    'BLIZZARD': [[(1, 0), (4, 1)], [(2, 0), (5, 1)], [(3, 0)]],
}
TYPES = {'card': 'КАРТА', 'interaction': 'СВЯЗЬ', 'book': 'КНИГА', 'branch': 'ВЕТКА'}
COLORS = {'card': '#974057', 'interaction': '#24675b', 'book': '#5740af', 'branch': '#876019'}


def draw_hard_chart(tree, labels):
    nodes = tree['nodes']
    columns = PATHS.get(tree['kind'], [])
    count = max(2, len(columns))
    width = count * 398 - 36
    center = width // 2
    positions = {}
    bottom = 195
    for col, entries in enumerate(columns):
        for key, row in entries:
            assert key not in positions and 1 <= key <= len(nodes)
            y = int(195 + row * 146)
            positions[key] = (22 + col * 398, y)
            bottom = max(bottom, y + 146)
    other = [n for n in nodes if n['id'] not in positions]
    start = bottom + (46 if columns and other else 0)
    for idx, n in enumerate(other):
        row, col = divmod(idx, count)
        remaining = min(count, len(other) - row * count)
        positions[n['id']] = (center + 199 * (2 * col - remaining + 1) - 159, start + row * 146)
    height = max(y for x, y in positions.values()) + 186
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}" viewBox="0 0 {width} {height}" font-family="DejaVu Sans, sans-serif">',
        f'<rect width="{width}" height="{height}" fill="#f1f5f7"/>',
        f'<rect width="{width}" height="70" fill="#122c39"/>',
    ]

    def text(x, y, value, size, color, centered=False):
        anchor = 'middle' if centered else 'start'
        parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                     f'font-weight="700" fill="{color}">{escape(value)}</text>')

    text(24, 31, 'DOODLE LAB   /   HARD MODE', 17, '#95efd6')
    legend = 'Пунктирные стрелки — по данным игроков' if columns else 'Известные взаимодействия'
    text(24, 53, 'Частичная схема   •   ' + legend, 15, '#d6e8ed')
    text(width-65, 43, f'№ {tree["source"]:02}', 18, 'white', True)
    parts.append(f'<rect x="{center-207}" y="89" width="414" height="78" rx="14" fill="#5740af"/>')
    text(center, 122, tree['ru'], 25, 'white', True)
    text(center, 147, tree['en'], 16, '#efeaff', True)
    if columns and other:
        text(center, bottom+16, 'Другие блоки навыка', 17, '#475f71', True)
    for n in nodes:
        x, y = positions[n['id']]
        for idx, parent in enumerate(n['incoming']):
            px, py = positions[parent]
            sx, sy = px+318, py+60
            assert sx < x and parent != n['id']
            ty = y+60 + (2*idx-len(n['incoming'])+1)*11
            mid = (sx+x)//2
            parts.append(f'<path d="M{sx} {sy}C{mid} {sy} {mid} {ty} {x-9} {ty}" '
                         'stroke="#6954af" stroke-width="3" stroke-dasharray="6 4" fill="none"/>')
            parts.append(f'<polygon points="{x-11},{ty-5} {x},{ty} {x-11},{ty+5}" fill="#6954af"/>')
    for n in nodes:
        x, y = positions[n['id']]
        color = COLORS[n['role']]
        parts.append(f'<g data-card="{tree["source"]},{n["id"]}">')
        parts.append(f'<rect x="{x}" y="{y+3}" width="318" height="120" rx="12" fill="#dee7ec"/>')
        parts.append(f'<rect x="{x}" y="{y}" width="318" height="120" rx="12" fill="white" stroke="#bccbd1"/>')
        tag = f'{n["id"]:02} · {TYPES[n["role"]]} · {labels[n["status"]]}'
        text(x+14, y+23, tag, 12, color)
        if n['level']:
            suffix = ' ?' if n['levelStatus'] == 'community' else ''
            text(x+238, y+23, f'УР. {n["level"]}{suffix}', 13, '#5740af')
        text(x+14, y+51, n['ru'], 18, '#122c39')
        text(x+14, y+73, n['en'], 14, '#566c7c')
        text(x+14, y+102, n['effect'], 17 if len(n['effect']) < 22 else 15, color)
        parts.append('</g>')
    footer = 'Уровни со знаком вопроса указаны игроками' if any(
        n['levelStatus'] == 'community' for n in nodes) else 'Полный список условий уточняется'
    text(center, height-22, footer, 15, '#475f71', True)
    return ''.join(parts) + '</svg>\n'
