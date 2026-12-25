"""Builds every picture size from the originals in .cache. Run: python scripts/images.py"""
import os, math
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageDraw, ImageOps
P, S, O = '.cache/posters', 'strand/img', 'static/img'
for d in ('poster', 'still', 'og', 'on'): os.makedirs(f'{O}/{d}', exist_ok=True)
def put(im, path, w, h, q):
    if not os.path.exists(path): ImageOps.fit(im, (w, h), Image.LANCZOS).save(path, quality=q, **({'speed': 6} if path.endswith('avif') else {'optimize': True, 'progressive': True}))
def poster(f):
    n = f[:-4]; im = Image.open(f'{P}/{f}').convert('RGB'); put(im, f'{O}/poster/{n}-300.avif', 300, 450, 56); put(im, f'{O}/poster/{n}-600.avif', 600, 900, 56)
def still(f):
    n = f[:-5]; im = Image.open(f'{S}/{f}').convert('RGB'); put(im, f'{O}/still/{n}-640.avif', 640, 360, 56); put(im, f'{O}/still/{n}-1280.avif', 1280, 720, 56); put(im, f'{O}/og/{n}.jpg', 1000, 525, 72)
with ThreadPoolExecutor(8) as e:
    a = list(e.map(poster, [f for f in os.listdir(P) if f.endswith('.jpg')]))
    b = list(e.map(still, [f for f in os.listdir(S) if f.endswith('.webp') and not f.startswith('on-')]))
for f in os.listdir(S):
    if f.startswith('on-'): open(f'{O}/on/{f[3:]}', 'wb').write(open(f'{S}/{f}', 'rb').read())
C = ['#ff4356', '#48d0a0', '#a08bff', '#5b9bff', '#e879b0'], ['#ff4356', '#c9d46a', '#3cc8f0', '#ff8f3a', '#f7be2e']
def icon(n, inset):
    k = 4; w = n * k; im = Image.new('RGB', (w, w), '#0a0e1a'); g = ImageDraw.Draw(im); m = w / 2; u = w * (1 - 2 * inset) / 24; r = u * 4.4
    def line(pts, c, t):
        for x, y in pts: g.ellipse((x - t / 2, y - t / 2, x + t / 2, y + t / 2), fill=c)
    ys = [i * w / 1200 for i in range(1201)]
    for s, cols in ((-1, C[0]), (1, C[1])):
        for i, c in enumerate(cols):
            j = 4 - i; base = u * (1.9 + j * 1.75); out = r + u * (1.1 + j * 1.75); pts = []
            for y in ys:
                t = max(0, min(1, (1 - abs(y - m) / (u * 9)) * 1.9)); t = t * t * (3 - 2 * t); pts.append((m + s * (base + (out - base) * t), y))
            line(pts, c, u * .85)
    g.rectangle((m - u * .55, 0, m + u * .55, w), fill='#f3f5fa'); g.ellipse((m - r, m - r, m + r, m + r), fill='#0a0e1a'); q = r * .8; g.ellipse((m - q, m - q, m + q, m + q), fill='#f3f5fa')
    return im.resize((n, n), Image.LANCZOS)
icon(192, .04).save('static/icon-192.png'); icon(512, .04).save('static/icon-512.png'); icon(512, .16).save('static/icon-maskable-512.png'); icon(180, .06).save('static/apple-touch-icon.png'); icon(48, 0).save('static/favicon.png')
og = Image.new('RGB', (1200, 630), '#0a0e1a'); og.paste(icon(630, .02), (285, 0)); og.save('static/og.jpg', quality=84)
print(len(a), len(b))
