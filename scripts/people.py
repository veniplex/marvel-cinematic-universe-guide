"""Builds faces and episode pictures from .cache/tmdb (run after scripts/tmdb.ts)."""
import os
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageOps
def put(f):
    face = f.startswith('w185-'); out = f"static/img/{'face' if face else 'ep'}/{f.split('-', 1)[1].rsplit('.', 1)[0]}.avif"
    if os.path.exists(out): return
    try: ImageOps.fit(Image.open('.cache/tmdb/' + f).convert('RGB'), (168, 210) if face else (300, 169), Image.LANCZOS, centering=(.5, .3)).save(out, quality=52, speed=7)
    except Exception as e: print(f, e)
if __name__ == '__main__':
    for d in ('face', 'ep'): os.makedirs('static/img/' + d, exist_ok=True)
    with ProcessPoolExecutor(6) as e: list(e.map(put, os.listdir('.cache/tmdb'), chunksize=16))
