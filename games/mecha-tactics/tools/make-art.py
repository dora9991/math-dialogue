#!/usr/bin/env python3
"""機体の絵のシート（art/units-sheet.png）を1体ずつに切り分け、背景をぬいて、src/art.js を作る。
   使い方:  python3 tools/make-art.py [確認用の画像を書き出すフォルダ]
   ・シートは「白い背景に、5列 × 10段で、カードの番号（No.1〜50）の順（左上から右へ、上の段から下へ）」に並んでいること。
     きっちりマス目にそろっていなくてよい（濃いところのかたまりを50個見つけて、上の段から・左から数える）。
   ・出力の src/art.js には、切り分けた絵を1枚にならべ直した画像（背景は透明・WebP）と、それぞれの場所・向き・コマ用の丸が入る。
   ・背景のぬき方：絵の外がわとつながった白は、背景。絵の中にとじこめられた白は「白い装甲」か「すき間から見える背景」かを
     形から見分ける（まわりがぐるりと濃い線で、白のまま濃い線に当たるものが、すき間）。見分けをまちがえた所は、
     下の PUNCH（すき間なのに残った所）と KEEP（装甲なのに抜けた所）に、その機体の絵の中の位置を書いて直す。
     位置は、確認用フォルダの holes-*.png（番号つき）と holes.txt を見て決める。
   必要なもの: Python 3、Pillow、numpy"""
import base64, io, json, os, re, sys
from collections import deque
import numpy as np
from PIL import Image, ImageDraw

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
SHEET = os.path.join(ROOT, 'art', 'units-sheet.png')
COLS, ROWS = 5, 10
CORE = 200         # 本体さがし：これより暗い（R・G・B の最小がこれ未満）ところだけを見る。うすい光やもやで、となりの絵とつながらないように
WHITE = 243        # これより明るいところは、背景の白とみなす
SPECK = 12         # 本体からはなれた、これより小さい点はごみとしてすてる（px）
FAR = 10           # 本体（とつながった絵）から、白いすきまがこれより大きくはなれたかけらは、すてる（px）
PAD = 6            # 切り出すときの余白（px）
QUALITY = 86       # WebP の画質（色）
ALPHA_QUALITY = 70 # WebP の画質（透明度）
# 背景ぬき：とじこめられた白を「すき間」とみなす条件
HOLE_MIN = 14      # これより小さい白は、そのまま残す（px）
HOLE_DARK = 120    # まわりの「濃い線」とみなす明るさ（R・G・B の最大がこれ未満）
HOLE_FRAC = 0.92   # ふちのうち、濃い線に当たっている割合がこれ以上
HOLE_GROW = 1.7    # 「うすい色（明るさ HOLE_LO 以上）まで広げた面積 ÷ 白の面積」がこれ以下（白い装甲は、うすい影とつながって大きく広がる）
HOLE_LO = 205
# 手で直す所： 機体id → その機体の絵の中の点 [x, y] のならび（holes.txt の位置）
PUNCH = {'gunrock': [[139, 84], [146, 88], [151, 91]], 'antares': [[55, 90]]}
KEEP = {'petrel': [[149, 66]]}
# この四角 [x0, y0, x1, y1] の中に収まっている白は、小さくてもぜんぶ「すき間」（網の目など）
PUNCH_BOX = {'tangle': [[6, 8, 60, 96], [178, 22, 234, 72]], 'snare': [[172, 12, 220, 52]]}
PALE = 226         # 背景ぬき：背景とつながった、これより明るい所は「ごくうすい影やもや」として、ほとんど透明にする
FAINT = 210        # 本体からはなれたかけらのうち、いちばん濃い所でもこれより明るいもの（うすい影のしみ）は、すてる
# 絵の向き： 1 = 右を向いている（武器が右にある）／ -1 = 左を向いている。戦闘シーンで、相手のほうを向かせるのに使う
FACE_LEFT = ('hook cutlass blazer culverin colibri falcon tortoise gunrock patch medica oasis glitch '
             'eclipse buffalo tackle lancer rhino trihorn sirius antares').split()
# 武器の先（撃つときの光や弾の出どころ）：ふつうは、向いているほうの「いちばん先のとがった所」。
# つばさや盾がいちばん先に来てしまう機体は、体の前（まん中より少し前・少し上）にする
TIP_CENTER = 'regulus sylph swallow petrel falcon phoenix shielder buckler bulwark gunrock porter seraph static mirage'.split()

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
    if c[0] < SPECK or g.min() > FAR or light[box][m].min() > FAINT: frag_owner[n] = -1; dropped += 1; continue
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

# 6) 背景をぬく
def label(mask):
    """4近傍でつながった部分。返り値: (番号の配列, [[面積, x0, y0, x1, y1], …])"""
    h, w = mask.shape; flat = mask.ravel().tolist(); lab = [0] * (h * w); out = []
    for start in np.flatnonzero(mask.ravel()).tolist():
        if lab[start]: continue
        n = len(out) + 1; lab[start] = n
        q = deque([start]); area = 0; x0 = y0 = 10 ** 9; x1 = y1 = -1
        while q:
            p = q.popleft(); y, x = divmod(p, w); area += 1
            if x < x0: x0 = x
            if x > x1: x1 = x
            if y < y0: y0 = y
            if y > y1: y1 = y
            if x > 0 and flat[p - 1] and not lab[p - 1]: lab[p - 1] = n; q.append(p - 1)
            if x < w - 1 and flat[p + 1] and not lab[p + 1]: lab[p + 1] = n; q.append(p + 1)
            if y > 0 and flat[p - w] and not lab[p - w]: lab[p - w] = n; q.append(p - w)
            if y < h - 1 and flat[p + w] and not lab[p + w]: lab[p + w] = n; q.append(p + w)
        out.append([area, x0, y0, x1, y1])
    return np.array(lab, np.int32).reshape(h, w), out
def dil8(m):
    o = m.copy(); o[1:] |= m[:-1]; o[:-1] |= m[1:]
    r = o.copy(); r[:, 1:] |= o[:, :-1]; r[:, :-1] |= o[:, 1:]
    return r
def minf(a, r):
    """まわり (2r+1)×(2r+1) の中の最小"""
    o = a.copy()
    for d in range(1, r + 1): o[d:] = np.minimum(o[d:], a[:-d]); o[:-d] = np.minimum(o[:-d], a[d:])
    b = o.copy()
    for d in range(1, r + 1): o[:, d:] = np.minimum(o[:, d:], b[:, :-d]); o[:, :-d] = np.minimum(o[:, :-d], b[:, d:])
    return o

def matte(crop, uid):
    """白い背景の絵 → (RGBA の絵, とじこめられた白の一覧 [[番号, x, y, 面積, ふちの濃さ, 広がり, ぬいたか], …])"""
    h, w = crop.shape[:2]
    lt = crop.min(axis=2).astype(np.int32)
    lab, comps = label(lt >= WHITE)
    lab2, comps2 = label(lt >= HOLE_LO)
    edge = np.zeros((h, w), bool); edge[0] = edge[-1] = True; edge[:, 0] = edge[:, -1] = True
    outer = set(np.unique(lab[edge]).tolist()) - {0}
    outer2 = set(np.unique(lab2[edge]).tolist()) - {0}
    mn = minf(crop.max(axis=2).astype(np.int32), 2)      # 「濃い線」は、R・G・B のどれも暗い所（赤や青のあざやかな色は、線ではない）
    bg = np.isin(lab, list(outer))
    punch = [tuple(q) for q in PUNCH.get(uid, [])]; keep = [tuple(q) for q in KEEP.get(uid, [])]
    used = set()
    info = []
    for n, (area, bx0, by0, bx1, by1) in enumerate(comps, 1):
        if n in outer: continue
        y0, y1, x0, x1 = max(0, by0 - 1), min(h, by1 + 2), max(0, bx0 - 1), min(w, bx1 + 2)
        m = lab[y0:y1, x0:x1] == n
        ring = dil8(m) & ~m
        frac = float((mn[y0:y1, x0:x1][ring] < HOLE_DARK).mean())
        yy, xx = np.nonzero(m)
        j = int(lab2[y0 + yy[0], x0 + xx[0]])
        grow = 99.0 if j in outer2 else comps2[j - 1][0] / area
        hole = area >= HOLE_MIN and frac >= HOLE_FRAC and grow <= HOLE_GROW
        if any(q[0] <= bx0 and q[1] <= by0 and bx1 <= q[2] and by1 <= q[3] for q in PUNCH_BOX.get(uid, [])): hole = True
        for k, q in enumerate(punch):
            if 0 <= q[1] < h and 0 <= q[0] < w and lab[q[1], q[0]] == n: hole = True; used.add(('p', k))
        for k, q in enumerate(keep):
            if 0 <= q[1] < h and 0 <= q[0] < w and lab[q[1], q[0]] == n: hole = False; used.add(('k', k))
        if hole: bg[y0:y1, x0:x1] |= m
        # 番号を書く場所：かたまりの中で、重心にいちばん近い点
        c = np.argmin((yy - yy.mean()) ** 2 + (xx - xx.mean()) ** 2)
        info.append([len(info) + 1, int(x0 + xx[c]), int(y0 + yy[c]), area, round(frac, 2), round(min(grow, 99), 2), hole])
    for k in range(len(punch)):
        if ('p', k) not in used: print('  ! PUNCH %s %s は、とじこめられた白の上にない' % (uid, list(punch[k])))
    for k in range(len(keep)):
        if ('k', k) not in used: print('  ! KEEP %s %s は、とじこめられた白の上にない' % (uid, list(keep[k])))
    # 背景とつながった「ごくうすい色」（明るさ PALE 以上。地面のうすい影など）は、ほとんど透明にする
    pale = (lt >= PALE) & ~bg & ~(lab > 0)
    haze = np.zeros((h, w), bool); front = dil8(bg) & pale
    while front.any():
        haze |= front; front = dil8(front) & pale & ~haze
    out_ = bg | haze
    # ふちの2画素は、白をまぜた色とみなして、うすくする（1画素め：白との混ざりをぜんぶ透明に／2画素め：うすい色だけ少し透明に）
    d1 = dil8(out_) & ~out_
    d2 = dil8(out_ | d1) & ~out_ & ~d1
    a = np.ones((h, w), np.float32)
    a[haze] = np.clip((255 - lt[haze]) / 160.0, 0, 1)
    a[bg] = 0
    a[d1] = np.clip((255 - lt[d1]) / 235.0, 0, 1)
    a[d2] = np.clip((255 - lt[d2]) / 120.0, 0, 1)
    rgb = crop.astype(np.float32)
    part = (a > 0) & (a < 1)
    rgb[part] = 255 - (255 - rgb[part]) / a[part][:, None]
    rgb[a == 0] = 255
    out = np.dstack([np.clip(rgb, 0, 255), a * 255]).round().astype(np.uint8)
    return out, info

mats, infos = [], []
for cell, crop in enumerate(crops):
    m, info = matte(crop, ids[cell]); mats.append(m); infos.append(info)

# 7) コマ用の丸（機体の印に使う、丸く切りぬく場所）：絵の重心のまわり。[中心x, 中心y, 半径]（切り出した絵の中の位置）
def disc_of(m):
    h, w = m.shape[:2]
    a = m[..., 3].astype(np.float32) / 255
    ys, xs = np.nonzero(a > 0.5)
    cx, cy = float((xs * 1.0).mean()), float((ys * 1.0).mean())
    bw, bh = xs.max() - xs.min() + 1, ys.max() - ys.min() + 1
    r = min(bw, bh) * 0.5
    r = max(r, min(max(bw, bh) * 0.3, min(bw, bh) * 0.62))
    cx = min(max(cx, xs.min() + r * 0.8), xs.max() - r * 0.8)
    cy = min(max(cy, ys.min() + r * 0.85), ys.max() - r * 0.85)
    return [round(cx, 1), round(cy, 1), round(float(r), 1)]

# 8) 武器の先 [x, y]（切り出した絵の中の位置。絵の向きのまま）
def tip_of(m, face, center):
    a = m[..., 3] > 128
    ys, xs = np.nonzero(a)
    if center:
        return [round(float(xs.mean() + face * (xs.max() - xs.min()) * 0.26), 1), round(float(ys.min() + (ys.max() - ys.min()) * 0.46), 1)]
    edge = xs.max() if face > 0 else xs.min()
    near = np.abs(xs - edge) <= 3
    return [round(float(edge - face * 2), 1), round(float(np.median(ys[near])), 1)]

# 1枚にならべ直す
tw, th = max(c.shape[1] for c in mats), max(c.shape[0] for c in mats)
atlas = np.zeros((th * ROWS, tw * COLS, 4), np.uint8); atlas[..., :3] = 255
rects, discs, faces, tips = {}, {}, {}, {}
for cell, m in enumerate(mats):
    h, w = m.shape[:2]
    x, y = (cell % COLS) * tw + (tw - w) // 2, (cell // COLS) * th + (th - h) // 2
    atlas[y:y + h, x:x + w] = m
    rects[ids[cell]] = [x, y, w, h]
    discs[ids[cell]] = disc_of(m)
    faces[ids[cell]] = -1 if ids[cell] in FACE_LEFT else 1
    tips[ids[cell]] = tip_of(m, faces[ids[cell]], ids[cell] in TIP_CENTER)
assert all(i in ids for i in FACE_LEFT + TIP_CENTER), 'FACE_LEFT・TIP_CENTER に、知らない機体idがある'
out = Image.fromarray(atlas, 'RGBA')
buf = io.BytesIO(); out.save(buf, 'WEBP', quality=QUALITY, alpha_quality=ALPHA_QUALITY, method=6, exact=True)
data = base64.b64encode(buf.getvalue()).decode('ascii')
js = lambda o: json.dumps(o, separators=(',', ':'))
with open(os.path.join(ROOT, 'src', 'art.js'), 'w', encoding='utf8') as f:
    f.write("'use strict';\n/* art.js — 機体の絵（tools/make-art.py が art/units-sheet.png から作る。手で書きかえない）\n"
            "   UNIT_ART.src … 50体を1枚にならべた画像（背景は透明）  UNIT_ART.rects … 機体id → [x, y, 幅, 高さ]\n"
            "   UNIT_ART.face … 絵の向き（1=右向き、-1=左向き）  UNIT_ART.disc … コマ用の丸 [中心x, 中心y, 半径]（rects の中の位置）\n"
            "   UNIT_ART.tip … 武器の先 [x, y]（rects の中の位置。絵の向きのまま）  UNIT_ART.pad … 絵のまわりの余白（足もとは、下から pad の高さ） */\n"
            "const UNIT_ART = {\n  pad: " + str(PAD) + ",\n  rects: " + js(rects) + ",\n  face: " + js(faces) + ",\n  disc: " + js(discs) + ",\n  tip: " + js(tips) + ",\n  src: 'data:image/webp;base64," + data + "',\n};\n")
nh = sum(1 for inf in infos for r in inf if r[6])
print('本体 %d 個 → %d 体（すてたかけら %d 個・ぬいたすき間 %d か所）。1枚の大きさ %dx%d（1体の最大 %dx%d）、WebP %dKB'
      % (len(big), len(mats), dropped, nh, atlas.shape[1], atlas.shape[0], tw, th, len(buf.getvalue()) // 1024))

if len(sys.argv) > 1:   # 確認用の画像
    D = sys.argv[1]; os.makedirs(D, exist_ok=True)
    out = Image.open(io.BytesIO(buf.getvalue())).convert('RGBA')        # 実際にゲームに入る絵（WebP にしたあと）で確かめる
    white = Image.new('RGBA', out.size, (255, 255, 255, 255)); white.alpha_composite(out); white.convert('RGB').save(os.path.join(D, 'atlas.png'))
    dark = Image.new('RGBA', out.size, (22, 30, 56, 255)); dark.alpha_composite(out); dark.convert('RGB').save(os.path.join(D, 'dark.png'))
    # もとのシートに「どの機体のものか」を色分け
    rng = np.random.RandomState(7); pal = rng.randint(60, 255, (COLS * ROWS, 3)).astype(np.uint8)
    dbg = px.copy(); m = cellmap >= 0
    dbg[m] = (dbg[m] * 0.45 + pal[cellmap[m]] * 0.55).astype(np.uint8)
    Image.fromarray(dbg).save(os.path.join(D, 'owners.png'))
    # とじこめられた白の番号つき（3倍・暗い背景。緑＝ぬいた／赤むらさき＝残した）。5体ずつ1枚
    Z = 3
    with open(os.path.join(D, 'holes.txt'), 'w', encoding='utf8') as f:
        for cell, inf in enumerate(infos):
            f.write('%s (No.%d)\n' % (ids[cell], cell + 1))
            for r in inf:
                if r[3] >= 8: f.write('  #%d  [%d, %d]  面積%d  ふち%.2f  広がり%.2f  %s\n' % (r[0], r[1], r[2], r[3], r[4], r[5], 'ぬいた' if r[6] else '残した'))
    for row in range(ROWS):
        sheet = Image.new('RGB', (tw * COLS * Z // 1, th * Z), (22, 30, 56))
        # 横に5体は大きすぎるので、3体＋2体の2枚に分ける
        for part, cells in enumerate(([0, 1, 2], [3, 4])):
            sheet = Image.new('RGB', (tw * Z * len(cells), th * Z), (22, 30, 56)); dr = ImageDraw.Draw(sheet)
            for k, cidx in enumerate(cells):
                cell = row * COLS + cidx; m = mats[cell]; h, w = m.shape[:2]
                im2 = Image.fromarray(m, 'RGBA').resize((w * Z, h * Z), Image.NEAREST)
                ox, oy = k * tw * Z + (tw - w) * Z // 2, (th - h) * Z // 2
                sheet.paste(im2, (ox, oy), im2)
                dr.text((k * tw * Z + 6, 4), '%d %s' % (cell + 1, ids[cell]), fill=(255, 255, 255))
                for r in infos[cell]:
                    if r[3] < 8: continue
                    x, y = ox + r[1] * Z, oy + r[2] * Z; t = str(r[0])
                    col = (90, 255, 120) if r[6] else (255, 90, 255)
                    dr.rectangle([x - 1, y - 1, x + 6 * len(t) + 1, y + 10], fill=(0, 0, 0)); dr.text((x, y - 1), t, fill=col)
            sheet.save(os.path.join(D, 'holes-%d%s.png' % (row + 1, 'ab'[part])))
