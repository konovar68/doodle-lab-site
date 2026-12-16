"""Draw the documented parts of Hard Mode skills without inferring prerequisites."""
from xml.sax.saxutils import escape


def draw_hard_chart(tree, labels):
    nodes = tree['nodes']
    rows = (len(nodes) + 1) // 2
    height = 254 + rows * 145
    parts = [
        f'<svg xmlns="http://www.w3.org/2000/svg" width="740" height="{height}" viewBox="0 0 740 {height}" font-family="DejaVu Sans, sans-serif">',
        f'<rect width="740" height="{height}" fill="#f1f5f7"/>',
        '<rect width="740" height="70" fill="#122c39"/>',
    ]

    def text(x, y, value, size, color, center=False):
        anchor = 'middle' if center else 'start'
        parts.append(f'<text x="{x}" y="{y}" text-anchor="{anchor}" font-size="{size}" '
                     f'font-weight="700" fill="{color}">{escape(value)}</text>')

    text(24, 31, 'DOODLE LAB   /   HARD MODE', 17, '#95efd6')
    text(24, 53, 'Частичная схема   •   Линии показывают связь с навыком', 15, '#d6e8ed')
    text(675, 43, f'№ {tree["source"]:02}', 18, 'white', True)
    parts.append('<rect x="163" y="89" width="414" height="78" rx="14" fill="#5740af"/>')
    text(370, 122, tree['ru'], 25, 'white', True)
    text(370, 147, tree['en'], 16, '#efeaff', True)
    end = 255 + (len(nodes)//2 - 1) * 145 if len(nodes) % 2 == 0 else 195 + (rows-1)*145
    parts.append(f'<path d="M370 167V{end}" stroke="#587187" stroke-width="3"/>')
    types = {'card': 'КАРТА', 'interaction': 'СВЯЗЬ', 'book': 'КНИГА'}
    for idx, n in enumerate(nodes):
        y = 195 + idx // 2 * 145
        middle = idx == len(nodes)-1 and idx % 2 == 0
        x = 211 if middle else (400 if idx % 2 else 22)
        if not middle:
            dx = 30 if idx % 2 else -30
            parts.append(f'<path d="M370 {y+60}h{dx}" stroke="#587187" stroke-width="3"/>')
        color = {'card': '#974057', 'interaction': '#24675b', 'book': '#5740af'}[n['role']]
        parts.append(f'<g data-card="{tree["source"]},{n["id"]}">')
        parts.append(f'<rect x="{x}" y="{y+3}" width="318" height="120" rx="12" fill="#dee7ec"/>')
        parts.append(f'<rect x="{x}" y="{y}" width="318" height="120" rx="12" fill="white" stroke="#bccbd1"/>')
        tag = f'{n["id"]:02} · {types[n["role"]]} · {labels[n["status"]]}'
        text(x+14, y+23, tag, 12, color)
        if n['level']:
            text(x+246, y+23, f'УР. {n["level"]}', 13, '#5740af')
        text(x+14, y+51, n['ru'], 18, '#122c39')
        text(x+14, y+73, n['en'], 14, '#566c7c')
        text(x+14, y+102, n['effect'], 17 if len(n['effect']) < 22 else 15, color)
        parts.append('</g>')
    text(370, height-20, 'Порядок выбора карт и полный список условий уточняются', 15, '#475f71', True)
    return ''.join(parts) + '</svg>\n'
