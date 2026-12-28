"""Builds every picture size from the originals in .cache. Run: python scripts/images.py"""
import os
from concurrent.futures import ThreadPoolExecutor
from PIL import Image, ImageOps
P, S, O = '.cache/posters', 'strand/img', 'static/img'
for d in ('poster', 'still', 'on'): os.makedirs(f'{O}/{d}', exist_ok=True)
def put(im, path, w, h, q):
    if not os.path.exists(path): ImageOps.fit(im, (w, h), Image.LANCZOS).save(path, quality=q, **({'speed': 6} if path.endswith('avif') else {'optimize': True, 'progressive': True}))
def poster(f):
    n = f[:-4]; im = Image.open(f'{P}/{f}').convert('RGB'); put(im, f'{O}/poster/{n}-300.avif', 300, 450, 56); put(im, f'{O}/poster/{n}-600.avif', 600, 900, 56)
def still(f):
    n = f[:-5]; im = Image.open(f'{S}/{f}').convert('RGB'); put(im, f'{O}/still/{n}-640.avif', 640, 360, 56); put(im, f'{O}/still/{n}-1280.avif', 1280, 720, 56)
with ThreadPoolExecutor(8) as e:
    a = list(e.map(poster, [f for f in os.listdir(P) if f.endswith('.jpg')]))
    b = list(e.map(still, [f for f in os.listdir(S) if f.endswith('.webp') and not f.startswith('on-')]))
for f in os.listdir(S):
    if f.startswith('on-'): open(f'{O}/on/{f[3:]}', 'wb').write(open(f'{S}/{f}', 'rb').read())
print(len(a), len(b))
