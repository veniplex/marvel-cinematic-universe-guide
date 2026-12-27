"""Builds the pictures shown when a link is shared: one per title and one for the timeline. Run: python scripts/share.py [id ...]"""
import json, math, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageFont, ImageOps
W, H, O, BG = 1200, 630, 'static/img', (10, 14, 26)
FONT = 'node_modules/@fontsource-variable/{0}/files/{0}-latin-wght-normal.woff2'
info = json.loads(subprocess.run(['node', '--input-type=module', '-e', """
import { readFileSync } from 'node:fs'; import * as u from './src/lib/universes.ts';
const titles = JSON.parse(readFileSync('src/lib/data/titles.json', 'utf8')).map((t) => ({ ...t, phase: u.phaseOf(t.id, t.phase), worlds: u.universesOf(t.id).map((x) => [u.nameIn(t.id, x), u.UNIVERSES[x].color]) }));
console.log(JSON.stringify({ titles, colors: u.PHASE_COLOR, strands: [...u.STRANDS.map((s) => [s.side * (s.rank + 1), s.color]), [0, u.UNIVERSES.mcu.color]] }));
"""], capture_output=True, encoding='utf8', check=True).stdout)
def font(size, weight, name='sofia-sans-extra-condensed'):
    f = ImageFont.truetype(FONT.format(name), size); f.set_variation_by_axes([weight]); return f
def shade(im, f):
    """Darkens towards the background. f(x, y) from 0 to 1 gives how much is left covered."""
    m = Image.new('L', (60, 32)); m.putdata([int(255 * max(0, min(1, f(x / 59, y / 31)))) for y in range(32) for x in range(60)])
    im.paste(Image.new('RGB', im.size, BG), (0, 0), m.resize(im.size, Image.BICUBIC))
def wrap(text, f, room):
    lines = ['']
    for word in text.split(' '):
        now = (lines[-1] + ' ' + word).strip()
        if f.getlength(now) <= room or not lines[-1]: lines[-1] = now
        else: lines.append(word)
    return lines
def weave(im, x, spread, turn, thick):
    """The strands running down, drawn at twice the size for smooth edges"""
    big = im.resize((W * 2, H * 2)); g = ImageDraw.Draw(big)
    for q, (place, color) in enumerate(info['strands']):
        for k in range(3):
            g.line([((x + place * spread + 5 * math.sin((y / turn + k / 3) * math.tau + q)) * 2, y * 2) for y in range(-4, H + 8, 4)], fill=color, width=thick, joint='curve')
    return big.resize((W, H), Image.LANCZOS)
def title(t):
    n = t['id']; still, poster = f'{O}/still/{n}-1280.avif', f'{O}/poster/{n}-600.avif'; right = False
    if os.path.exists(still):
        fx, fy = t.get('focus') or (.5, .4)
        im = ImageOps.fit(Image.open(still).convert('RGB'), (W, H), Image.LANCZOS, centering=(fx, fy))
        shade(im, lambda x, y: max((y - .3) / .62, 0) * .97 + .1)
    else:
        im = weave(Image.new('RGB', (W, H), BG), 830, 26, 210, 3)
        if os.path.exists(poster): p = Image.open(poster).convert('RGB').resize((380, 570), Image.LANCZOS); im.paste(p, (640 + 0, 30)); right = True
    g = ImageDraw.Draw(im); room = 520 if right else 1060; size = 150
    while True:
        f = font(size, 880); lines = wrap(t['name'], f, room)
        if (len(lines) <= (4 if right else 2) and max(map(f.getlength, lines)) <= room) or size < 60: break
        size -= 6
    y = H - 62; x = 64; small = font(34, 650, 'sofia-sans')
    if t.get('phase'):
        c = info['colors'][t['phase']]; r = 27; soft = tuple((int(c[i:i + 2], 16) * 45 + 255 * 55) // 100 for i in (1, 3, 5)); d = Image.new('RGBA', (r * 8, r * 8)); q = ImageDraw.Draw(d); q.ellipse((0, 0, r * 8 - 1, r * 8 - 1), fill=soft); q.ellipse((14, 14, r * 8 - 15, r * 8 - 15), fill=c); d = d.resize((r * 2, r * 2), Image.LANCZOS)
        im.paste(d, (x, y - r), d); g.text((x + r, y + 1), str(t['phase']), font=font(36, 850), fill=BG, anchor='mm'); x += r * 2 + 16
    worlds = t['worlds'] if len(t['worlds']) == 1 else [(f"{len(t['worlds'])} universes meet", '#f3f5fa')]
    g.text((x, y), worlds[0][0], font=small, fill=worlds[0][1], anchor='lm'); x += small.getlength(worlds[0][0]) + 26
    if t.get('season'): g.text((x, y), f"Season {t['season']}", font=small, fill='#d3d9e6', anchor='lm')
    y -= 62
    for l in reversed(lines): g.text((62, y), l, font=f, fill='#f3f5fa', anchor='ls'); y -= size * .87
    if not right: g.text((W - 64, H - 62), 'MCU Timeline', font=font(42, 850), fill='#f3f5fa', anchor='rm')
    else: g.text((64, 84), 'MCU Timeline', font=font(42, 850), fill='#f3f5fa', anchor='lm')
    im.save(f'{O}/og/{n}.jpg', quality=80, optimize=True, progressive=True)
def home():
    im = weave(Image.new('RGB', (W, H), BG), 600, 26, 210, 3); rows = [('iron-man', -1), ('avengers-endgame', 1), ('spider-man', -1), ('x-men', 1)]
    for i, (n, side) in enumerate(rows):
        p = Image.open(f'{O}/poster/{n}-600.avif').convert('RGB').resize((250, 375), Image.LANCZOS); x = (600 + side * 130 - (250 if side < 0 else 0)) + side * (270 if i > 1 else 0); im.paste(p, (x, 40))
    shade(im, lambda x, y: (y - .42) / .4 * .98)
    g = ImageDraw.Draw(im); g.text((600, 520), 'MCU Timeline', font=font(150, 880), fill='#f3f5fa', anchor='ms'); g.text((600, 578), 'Every Marvel film and series in order', font=font(36, 600, 'sofia-sans'), fill='#d3d9e6', anchor='ms')
    im.save('static/og.jpg', quality=84, optimize=True, progressive=True)
if __name__ == '__main__':
    os.makedirs(f'{O}/og', exist_ok=True); want = sys.argv[1:]; todo = [t for t in info['titles'] if not want or t['id'] in want]
    with ThreadPoolExecutor(6) as e: list(e.map(title, todo))
    if not want: home()
    print(len(todo), 'pictures')
