"""Draws the app icons from scripts/app-icon.svg and the small one for browser tabs from static/favicon.svg. Run: uv run --no-project --with resvg-py python scripts/icons.py"""
import re, resvg_py
svg = open('scripts/app-icon.svg').read(); tab = open('static/favicon.svg').read()
# Systems round the corners themselves, so these are filled to the edge. Android may cut away everything outside the middle 80 percent.
full = re.sub(r' rx="\d+"', '', svg)
def save(path, source, size): open(path, 'wb').write(bytes(resvg_py.svg_to_bytes(svg_string=source, width=size, height=size)))
def smaller(by): return re.sub(r'(<rect[^>]*/>)(.*)(</svg>)', rf'\1<g transform="translate(32 32) scale({by}) translate(-32 -32)">\2</g>\3', full, flags=re.S)
save('static/favicon.png', tab, 48)
for n in (192, 512): save(f'static/icon-{n}.png', svg, n)
save('static/icon-maskable-512.png', smaller(.8), 512); save('static/apple-touch-icon.png', smaller(.92), 180)
