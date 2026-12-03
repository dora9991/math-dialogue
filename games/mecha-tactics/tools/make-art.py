#!/usr/bin/env python3
"""機体の絵のシート（art/units-sheet.png）を1体ずつに切り分けて、src/art.js を作る。
   使い方:  python3 tools/make-art.py [確認用の画像を書き出すフォルダ]
   ・シートは「白い背景に、5列 × 10段で、カードの番号（No.1〜50）の順（左上から右へ、上の段から下へ）」に並んでいること。
     きっちりマス目にそろっていなくてよい（濃いところのかたまりを50個見つけて、上の段から・左から数える）。
   ・出力の src/art.js には、切り分けた絵を1枚にならべ直した画像（白い背景のまま・WebP）と、それぞれの場所が入る。
     カードの側は、明るい台の上に「乗算」で重ねるので、背景を抜く必要がない（光やもやの表現も、そのまま出る）。
   必要なもの: Python 3、Pillow、numpy"""
import base64, io, json, os, re, sys
from collections import deque
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHEET = os.path.join(ROOT, 'art', 'units-sheet.png')
COLS, ROWS = 5, 10
CORE = 200         # 本体さがし：これより暗い（R・G・B の最小がこれ未満）ところだけを見る。うすい光やもやで、となりの絵とつながらないように
WHITE = 243        # これより明るいところは、背景の白とみなす
SPECK = 12         # 本体からはなれた、これより小さい点はごみとしてすてる（px）
FAR = 10           # 本体（とつながった絵）から、白いすきまがこれより大きくはなれたかけらは、すてる（px）
PAD = 6            # 切り出すときの余白（px）
QUALITY = 90

ids = re.findall(r"'(\w+)'", re.search(r'const UNIT_NO_ORDER = \[(.*?)\];', open(os.path.join(ROOT, 'src', 'data.js'), encoding='utf8').read(), re.S).group(1))
assert len(ids) == COLS * ROWS, len(ids)

im = Image.open(SHEET).convert('RGB')
px = np.asarray(im)
H, W = px.shape[:2]
light = px.min(axis=2)

def components(mask):
    """つながった部分に番号をつける。返り値: (画素ごとの番号, [[面積, x0, y0, x1, y1, 重心x, 重心y], …])"""
    flat = mask.ravel().tolist(); lab = [0] * (H * W); out = []
    for start in np.flatnonzero(mask.ravel()).tolist():
        if lab[start]: continue
        n = len(out) + 1
        lab[start] = n
        q = deque([start]); area = 0; x0 = y0 = 10 ** 9; x1 = y1 = -1; sx = sy = 0
        while q:
            p = q.popleft(); y, x = divmod(p, W)
            area += 1; sx += x; sy += y
            if x < x0: x0 = x
            if x > x1: x1 = x
            if y < y0: y0 = y
            if y > y1: y1 = y
            if x > 0 and flat[p - 1] and not lab[p - 1]: lab[p - 1] = n; q.append(p - 1)
            if x < W - 1 and flat[p + 1] and not lab[p + 1]: lab[p + 1] = n; q.append(p + 1)
            if y > 0 and flat[p - W] and not lab[p - W]: lab[p - W] = n; q.append(p - W)
            if y < H - 1 and flat[p + W] and not lab[p + W]: lab[p + W] = n; q.append(p + W)
        out.append([area, x0, y0, x1, y1, sx / area, sy / area])
    return np.array(lab, np.int32).reshape(H, W), out

# 1) 本体：濃いところのかたまりを、大きい順に50個。上の段から、左から右へ、No.1〜50 とする
core_lab, cores = components(light < CORE)
big = sorted(range(len(cores)), key=lambda i: -cores[i][0])[:COLS * ROWS]
assert len(big) == COLS * ROWS and cores[big[-1]][0] > 4 * (cores[sorted(range(len(cores)), key=lambda i: -cores[i][0])[COLS * ROWS]][0] if len(cores) > COLS * ROWS else 0), \
    '本体が50個にきれいに分かれない（となりの絵とくっついているか、1体が2つに割れている）'
big.sort(key=lambda i: cores[i][6])                                   # 重心の高さの順
order = []
for r in range(ROWS): order += sorted(big[r * COLS:(r + 1) * COLS], key=lambda i: cores[i][5])   # 段の中は左から
cell_of_core = np.full(len(cores) + 1, -1, np.int32)
for cell, i in enumerate(order): cell_of_core[i + 1] = cell

# 2) 絵のあるところ（白でないところ）を、つながった部分に分ける。小さな点のごみは数えない
ink_lab, inks = components(light < WHITE)
ink_flat = (light < WHITE).ravel().tolist()

# 3) どの画素がどの機体のものか：いちばん近い本体のものにする。
#    近さは「あいだにある白いすきまの長さ」で数える（絵の上は、いくら進んでも0。本体から、いっせいに広げていく）
owner = cell_of_core[core_lab].ravel().tolist()
gapd = [0 if v >= 0 else -1 for v in owner]
q = deque(i for i, v in enumerate(owner) if v >= 0)
while q:
    p = q.popleft(); v = owner[p]; d = gapd[p]; x = p % W
    for n in ((p - 1) if x > 0 else -1, (p + 1) if x < W - 1 else -1, p - W, (p + W) if p < (H - 1) * W else -1):
        if n < 0: continue
        nd = d if ink_flat[n] else d + 1
        if gapd[n] < 0 or nd < gapd[n]:
            gapd[n] = nd; owner[n] = v
            if nd == d: q.appendleft(n)
            else: q.append(n)
owner = np.array(owner, np.int32).reshape(H, W)
gapd = np.array(gapd, np.int32).reshape(H, W)

# 4) 本体からはなれた「かけら」（稲妻の先・光の点など）は、かけらごとに持ち主を決める。
#    小さすぎるもの（ごみ）と、本体から遠いもの（どの機体のものか決めにくい）は、すてる
frag_owner = np.full(len(inks) + 1, -2, np.int32)          # -2: 本体とつながっている（画素ごとの持ち主をそのまま使う） / -1: すてる / 0〜: 持ち主
dropped = 0
for n, c in enumerate(inks, 1):
    box = (slice(c[2], c[4] + 1), slice(c[1], c[3] + 1))
    m = ink_lab[box] == n
    g = gapd[box][m]
    if g.min() == 0: continue                               # 本体とつながっている
    if c[0] < SPECK or g.min() > FAR: frag_owner[n] = -1; dropped += 1; continue
    o = owner[box][m]
    frag_owner[n] = np.bincount(o[g == g.min()]).argmax()   # いちばん近い画素の持ち主
fo = frag_owner[ink_lab]
cellmap = np.where(light < WHITE, np.where(fo == -2, owner, fo), -1)

# 5) 1体ずつ切り出す（ほかの機体の絵や、すてたかけらは白くする）
crops = []
for cell in range(COLS * ROWS):
    ys, xs = np.nonzero(cellmap == cell)
    x0, x1, y0, y1 = max(0, xs.min() - PAD), min(W, xs.max() + 1 + PAD), max(0, ys.min() - PAD), min(H, ys.max() + 1 + PAD)
    crop = px[y0:y1, x0:x1].copy()
    crop[cellmap[y0:y1, x0:x1] != cell] = 255
    crops.append(crop)

# 1枚にならべ直す
tw, th = max(c.shape[1] for c in crops), max(c.shape[0] for c in crops)
atlas = np.full((th * ROWS, tw * COLS, 3), 255, np.uint8)
rects = {}
for cell, crop in enumerate(crops):
    h, w = crop.shape[:2]
    x, y = (cell % COLS) * tw + (tw - w) // 2, (cell // COLS) * th + (th - h) // 2
    atlas[y:y + h, x:x + w] = crop
    rects[ids[cell]] = [x, y, w, h]
out = Image.fromarray(atlas)
buf = io.BytesIO(); out.save(buf, 'WEBP', quality=QUALITY, method=6)
data = base64.b64encode(buf.getvalue()).decode('ascii')
with open(os.path.join(ROOT, 'src', 'art.js'), 'w', encoding='utf8') as f:
    f.write("'use strict';\n/* art.js — 機体の絵（tools/make-art.py が art/units-sheet.png から作る。手で書きかえない）\n"
            "   UNIT_ART.src … 50体を1枚にならべた画像（白い背景）  UNIT_ART.rects … 機体id → [x, y, 幅, 高さ] */\n"
            "const UNIT_ART = {\n  rects: " + json.dumps(rects, separators=(',', ':')) + ",\n  src: 'data:image/webp;base64," + data + "',\n};\n")
print('本体 %d 個 → %d 体（すてたかけら %d 個）。1枚の大きさ %dx%d（1体の最大 %dx%d）、WebP %dKB' % (len(big), len(crops), dropped, atlas.shape[1], atlas.shape[0], tw, th, len(buf.getvalue()) // 1024))
if len(sys.argv) > 1:   # 確認用：ならべ直した画像と、もとのシートに「どの機体のものか」を色分けした画像
    os.makedirs(sys.argv[1], exist_ok=True)
    out.save(os.path.join(sys.argv[1], 'atlas.png'))
    rng = np.random.RandomState(7); pal = rng.randint(60, 255, (COLS * ROWS, 3)).astype(np.uint8)
    dbg = px.copy(); m = cellmap >= 0
    dbg[m] = (dbg[m] * 0.45 + pal[cellmap[m]] * 0.55).astype(np.uint8)
    Image.fromarray(dbg).save(os.path.join(sys.argv[1], 'owners.png'))
