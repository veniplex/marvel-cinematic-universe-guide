"""Cuts the hero pictures chosen in scripts/heroes.json out of their posters: static/img/hero, and small ones of the face alone (-s). x, y: middle of the face, w: width of the cut, all as parts of the poster."""
import json, os, urllib.request
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def put(e):
    k, h = e; f = '.cache/hero-large' + h['from']
    if not os.path.exists(f): urllib.request.urlretrieve('https://image.tmdb.org/t/p/' + ('w1280' if h['w'] < .45 else 'w780') + h['from'], f)
    im = Image.open(f).convert('RGB'); W, H = im.size; w = h['w'] * W; t = w * 1.25
    l = min(max(0, h['x'] * W - w / 2), W - w); u = min(max(0, h['y'] * H - t * .42), H - t)
    im = im.resize((320, 400), Image.LANCZOS, (l, u, l + w, u + t)); im.save(f'static/img/hero/{k}.avif', quality=58, speed=5)
    im.resize((88, 88), Image.LANCZOS, (60, 64, 260, 264)).save(f'static/img/hero/{k}-s.avif', quality=55, speed=5)
if __name__ == '__main__':
    os.makedirs('.cache/hero-large', exist_ok=True); os.makedirs('static/img/hero', exist_ok=True)
    with ProcessPoolExecutor(6) as e: list(e.map(put, json.load(open('scripts/heroes.json', encoding='utf8')).items()))
