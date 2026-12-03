#!/usr/bin/env python3
"""戦闘シーンの背景を、ゲームに入れる形にする：  python3 tools/make-bg.py [確認用フォルダ]
   art/bg/<マップid>.png（横から見た背景。下のほうに、機体が立つ平らな地面）→ src/bg.js

   ・地面のおくのはし（遠景とのさかい目の、水平な線）を自動でさがし、
     その線がシーンの決まった高さ（EDGE）に来るように、5:3 に切りぬく。機体の足もとは、その線より少し手前（下）になる。
   ・画像は WebP にして、1枚のHTMLにうめこむ。暗さの調整などは、ゲームの側（battle.js）でしている。
   Pillow と numpy が必要。確認用フォルダを渡すと、切りぬいた結果（<マップid>.png。赤い線＝機体の足もと）を書き出す。
"""
import base64, io, os, sys
import numpy as np
from PIL import Image, ImageDraw

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.path.join(HERE, '..', 'art', 'bg')
OUT = os.path.join(HERE, '..', 'src', 'bg.js')
MAPS = ['wasteland', 'canyon', 'river', 'city']   # data.js のマップid
SCENE_W, SCENE_H, GROUND = 800, 480, 398          # battle.js のシーンの広さと、機体の足もとの高さ
EDGE = 374                                        # 地面のおくのはしを、シーンのどの高さに置くか（足もとより少し上）
OUT_W, OUT_H = 1280, 768                          # うめこむ大きさ（5:3）
QUALITY = 80                                      # WebP の画質
SEEK = (0.72, 0.92)                               # さかい目をさがす高さの範囲（上からの割合）

dbg = sys.argv[1] if len(sys.argv) > 1 else None
if dbg: os.makedirs(dbg, exist_ok=True)
parts, total = [], 0
for mid in MAPS:
    im = Image.open(os.path.join(SRC, mid + '.png')).convert('RGB')
    W, H = im.size
    a = np.asarray(im).astype(np.float32).mean(axis=2)
    g = np.abs(np.diff(a, axis=0)).mean(axis=1)                 # となりの行との明るさの差（水平な線ほど大きい）
    lo, hi = int(H * SEEK[0]), int(H * SEEK[1])
    y = lo + int(np.argmax(g[lo:hi])) + 1                       # さかい目（この行から下が地面）
    assert g[y - 1] > 8, mid + '：地面のさかい目（水平な線）が見つからない'
    k = EDGE / SCENE_H
    hc = min(W * SCENE_H / SCENE_W, (H - y) / (1 - k), y / k)   # 切りぬく高さ（線が EDGE に来て、はみ出さない、いちばん大きいもの）
    wc, top = hc * SCENE_W / SCENE_H, y - k * hc
    box = (round((W - wc) / 2), round(top), round((W + wc) / 2), round(top + hc))
    out = im.crop(box).resize((OUT_W, OUT_H), Image.LANCZOS)
    buf = io.BytesIO(); out.save(buf, 'WEBP', quality=QUALITY, method=6)
    total += buf.tell()
    parts.append("    %s: 'data:image/webp;base64,%s'," % (mid, base64.b64encode(buf.getvalue()).decode()))
    print('%-10s さかい目 y=%d（強さ %.0f）→ 切りぬき %s  %dKB' % (mid, y, g[y - 1], box, buf.tell() // 1024))
    if dbg:
        chk = Image.open(io.BytesIO(buf.getvalue())).convert('RGB')
        ImageDraw.Draw(chk).line([(0, GROUND * OUT_H / SCENE_H), (OUT_W, GROUND * OUT_H / SCENE_H)], fill=(255, 40, 60), width=2)
        chk.save(os.path.join(dbg, mid + '.png'))
with open(OUT, 'w', encoding='utf8') as f:
    f.write("'use strict';\n"
            "/* bg.js — 戦闘シーンの背景（tools/make-bg.py が art/bg/ の絵から作る。手で書きかえない）\n"
            "   SCENE_BG.src … マップid → 画像（5:3。シーンいっぱいに出す）\n"
            "   SCENE_BG.edge … 地面のおくのはし（遠景とのさかい目）の高さ。シーンの高さ 480 のうちの値 */\n"
            "const SCENE_BG = {\n  edge: " + str(EDGE) + ",\n  src: {\n" + '\n'.join(parts) + "\n  },\n};\n")
print('%d 枚、合わせて %dKB → %s' % (len(MAPS), total // 1024, os.path.relpath(OUT)))
