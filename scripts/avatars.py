"""Round profile pictures: a square around the face, cut out of the poster or portrait named in scripts/avatars.json at TMDB's best size: static/img/me.
x, y: middle, w: side of the square, all as parts of the picture's width."""
import json, os, urllib.request
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
def put(e):
    k, a = e; f = '.cache/avatars' + a['from']
    if not os.path.exists(f): urllib.request.urlretrieve('https://image.tmdb.org/t/p/original' + a['from'], f)
    im = Image.open(f).convert('RGB'); W, H = im.size; s = min(a['w'] * W, W, H)
    l = min(max(0, a['x'] * W - s / 2), W - s); u = min(max(0, a['y'] * W - s / 2), H - s)
    im.resize((256, 256), Image.LANCZOS, (l, u, l + s, u + s)).save(f'static/img/me/{k}.avif', quality=62, speed=4); return k, round(s)
if __name__ == '__main__':
    os.makedirs('.cache/avatars', exist_ok=True); os.makedirs('static/img/me', exist_ok=True)
    with ProcessPoolExecutor(6) as e: small = [x for x in e.map(put, json.load(open('scripts/avatars.json', encoding='utf8')).items()) if x[1] < 256]
    print('Cut from fewer than 256 pixels:', small)
