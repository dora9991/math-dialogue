"""学推の 類題の 図（SVG）を つくる 道具。座標で かいて、文字列（<svg …>…</svg>）を 返す。
使い方（python3）:
    import sys; sys.path.insert(0, 'suii/tools'); from figs import *
    s = Svg(x0, y0, x1, y1, scale=40)   # 数学の 座標（y は 上むき）で かく。1目もり＝scale px
    s.line((0,0), (3,4)); s.poly([...]); s.text((1,2), 'A', dx=-12, dy=-8); s.arc(V, P, Q, r=22, label='54°'); s.svg()
高いレベルの 図：fold_rect(...)・graph_prop_inv(...)・graph_prop_invs(...)・square_fold_net(...)・cuboid(...)（下の 説明）。
斜線：s.hatch(点の リスト)、円の 弧の 点：arc_pts(中心, 半径, 角0, 角1)、回転の 軸：s.axis_rot(下の 点, 上の 点, 'ℓ')。
"""
import math

def _f(v):
    return ('%.1f' % v).rstrip('0').rstrip('.')

class Svg:
    def __init__(self, x0, y0, x1, y1, scale=40, pad=26):
        self.x0, self.y0, self.x1, self.y1, self.k, self.pad = x0, y0, x1, y1, scale, pad
        self.el = []
    def P(self, p):   # 数学の 座標 → 画面の 座標
        return (self.pad + (p[0] - self.x0) * self.k, self.pad + (self.y1 - p[1]) * self.k)
    def line(self, p, q, dash=False, w=1.6, col='#222'):
        a, b = self.P(p), self.P(q)
        self.el.append('<line x1="%s" y1="%s" x2="%s" y2="%s" stroke="%s" stroke-width="%s"%s/>' % (_f(a[0]), _f(a[1]), _f(b[0]), _f(b[1]), col, w, ' stroke-dasharray="5 4"' if dash else ''))
    def poly(self, pts, close=True, dash=False, w=1.6, fill='none', col='#222'):
        d = ' '.join('%s,%s' % tuple(map(_f, self.P(p))) for p in pts)
        self.el.append('<%s points="%s" fill="%s" stroke="%s" stroke-width="%s"%s/>' % ('polygon' if close else 'polyline', d, fill, col, w, ' stroke-dasharray="5 4"' if dash else ''))
    def curve(self, f, xa, xb, n=120, w=1.6, ylim=None):   # y＝f(x) の グラフ（ylim＝(下, 上) で 切る）
        pts, segs = [], []
        for i in range(n + 1):
            x = xa + (xb - xa) * i / n
            try:
                y = f(x)
            except ZeroDivisionError:
                y = None
            if y is None or (ylim and not (ylim[0] <= y <= ylim[1])):
                if len(pts) > 1: segs.append(pts)
                pts = []
            else:
                pts.append((x, y))
        if len(pts) > 1: segs.append(pts)
        for sg in segs: self.poly(sg, close=False, w=w)
    def dot(self, p, r=3):
        a = self.P(p); self.el.append('<circle cx="%s" cy="%s" r="%s" fill="#222"/>' % (_f(a[0]), _f(a[1]), r))
    def text(self, p, s, dx=0, dy=0, size=16, italic=False, anchor='middle', px=False):
        a = self.P(p) if not px else p
        self.el.append('<text x="%s" y="%s" font-size="%s" font-family="Times New Roman,serif"%s text-anchor="%s" dominant-baseline="central" fill="#222">%s</text>' % (_f(a[0] + dx), _f(a[1] + dy), size, ' font-style="italic"' if italic else '', anchor, s))
    def arc(self, V, P1, P2, r=20, label=None, lr=None, size=15):   # 角の 印（V が 頂点。小さい ほうの 角）
        v = self.P(V); a1 = math.atan2(self.P(P1)[1] - v[1], self.P(P1)[0] - v[0]); a2 = math.atan2(self.P(P2)[1] - v[1], self.P(P2)[0] - v[0])
        d = a2 - a1
        while d > math.pi: d -= 2 * math.pi
        while d < -math.pi: d += 2 * math.pi
        p1 = (v[0] + r * math.cos(a1), v[1] + r * math.sin(a1)); p2 = (v[0] + r * math.cos(a1 + d), v[1] + r * math.sin(a1 + d))
        self.el.append('<path d="M%s %s A%s %s 0 0 %d %s %s" fill="none" stroke="#222" stroke-width="1.3"/>' % (_f(p1[0]), _f(p1[1]), r, r, 1 if d > 0 else 0, _f(p2[0]), _f(p2[1])))
        if label:
            m = a1 + d / 2; rr = lr or r + 14
            self.text((v[0] + rr * math.cos(m), v[1] + rr * math.sin(m)), label, size=size, px=True)
    def right(self, V, P1, P2, s=9):   # 直角の 印
        v = self.P(V); u1 = self.P(P1); u2 = self.P(P2)
        def unit(a):
            L = math.hypot(a[0] - v[0], a[1] - v[1]); return ((a[0] - v[0]) / L * s, (a[1] - v[1]) / L * s)
        e1, e2 = unit(u1), unit(u2)
        pts = [(v[0] + e1[0], v[1] + e1[1]), (v[0] + e1[0] + e2[0], v[1] + e1[1] + e2[1]), (v[0] + e2[0], v[1] + e2[1])]
        self.el.append('<polyline points="%s" fill="none" stroke="#222" stroke-width="1.2"/>' % ' '.join('%s,%s' % (_f(a), _f(b)) for a, b in pts))
    def arrow_axis(self, p, q, label=None, ldx=0, ldy=0):   # 座標軸（矢じるしつき）
        self.line(p, q, w=1.3)
        a, b = self.P(p), self.P(q); ang = math.atan2(b[1] - a[1], b[0] - a[0]); L = 9
        pts = [(b[0], b[1]), (b[0] - L * math.cos(ang - 0.4), b[1] - L * math.sin(ang - 0.4)), (b[0] - L * math.cos(ang + 0.4), b[1] - L * math.sin(ang + 0.4))]
        self.el.append('<polygon points="%s" fill="#222"/>' % ' '.join('%s,%s' % (_f(x), _f(y)) for x, y in pts))
        if label: self.text(q, label, dx=ldx, dy=ldy, italic=True, size=17)
    def hatch(self, pts, gap=7, edge=False):   # 斜線で ぬる（pts は 多角形。弧は arc_pts で 点に して つなぐ）
        if not getattr(self, '_hid', None):
            import hashlib; self._hid = 'ht' + hashlib.md5(repr(pts[:4]).encode()).hexdigest()[:8]
            self.defs = '<defs><pattern id="%s" width="%d" height="%d" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="%d" stroke="#222" stroke-width="1"/></pattern></defs>' % (self._hid, gap, gap, gap)
        d = ' '.join('%s,%s' % tuple(map(_f, self.P(p))) for p in pts)
        self.el.insert(0, '<polygon points="%s" fill="url(#%s)" stroke="%s" stroke-width="1.6"/>' % (d, self._hid, '#222' if edge else 'none'))
    def axis_rot(self, p, q, label=None):   # 回転の 軸（p が 下、q が 上）：細い 線・上に 名前・下に 回る 矢じるし
        self.line(p, q, w=1.1)
        if label: self.text(q, label, dy=-12, italic=True, size=17)
        c = self.P(p); cx, cy = c[0], c[1] - 14; rx, ry = 15, 5
        self.el.append('<path d="M%s %s A%s %s 0 1 0 %s %s" fill="none" stroke="#222" stroke-width="1.2"/>' % (_f(cx - rx), _f(cy), rx, ry, _f(cx + rx * 0.7), _f(cy - ry * 0.7)))
        tx, ty = cx + rx * 0.7, cy - ry * 0.7
        self.el.append('<polygon points="%s,%s %s,%s %s,%s" fill="#222"/>' % (_f(tx + 1), _f(ty - 1), _f(tx - 7), _f(ty - 3), _f(tx - 3), _f(ty + 4)))
    def raw(self, s):
        self.el.append(s)
    def svg(self):
        w = (self.x1 - self.x0) * self.k + 2 * self.pad; h = (self.y1 - self.y0) * self.k + 2 * self.pad
        return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 %s %s" width="%s" height="%s">%s%s</svg>' % (_f(w), _f(h), _f(w), _f(h), getattr(self, 'defs', ''), ''.join(self.el))

def arc_pts(C, r, a0, a1, n=60):   # 中心 C・半径 r の 円の 弧の 点（角は 度。x軸の 正の 向きから 反時計まわり、a0 → a1）
    return [(C[0] + r * math.cos(math.radians(a0 + (a1 - a0) * i / n)), C[1] + r * math.sin(math.radians(a0 + (a1 - a0) * i / n))) for i in range(n + 1)]

def reflect(p, a, b):   # 点 p を、直線 ab で 折り返した 点
    dx, dy = b[0] - a[0], b[1] - a[1]; t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy)
    fx, fy = a[0] + t * dx, a[1] + t * dy
    return (2 * fx - p[0], 2 * fy - p[1])

def angle_deg(V, P1, P2):   # ∠P1 V P2（度）
    a = math.atan2(P1[1] - V[1], P1[0] - V[0]); b = math.atan2(P2[1] - V[1], P2[0] - V[0]); d = abs(a - b) * 180 / math.pi
    return 360 - d if d > 180 else d

def fold_rect(W, H, e, given='NEC', ask='DMN', ask_label='あ', scale=34):
    """長方形 ABCD（A 左上・B 左下・C 右下・D 右上、よこ W・たて H）を、直線 MN（M は AD 上、N は BC 上）で 折り返し、
    頂点 B が 辺 CD 上の 点 E（C から 高さ e）に 重なった 図。
    given：角の 大きさを 書く 角（'NEC' など 3文字。まん中が 頂点）、ask：きく 角（ask_label で 印）。
    返す値：(svg, 角の 値の 辞書 {'NEC':…, 'DMN':…, …}, 点の 辞書)"""
    B, C, D, A = (0, 0), (W, 0), (W, H), (0, H); E = (W, e)
    mx, my = E[0] / 2, E[1] / 2; ux, uy = -E[1], E[0]   # BE の 垂直二等分線
    tN = -my / uy; N = (mx + tN * ux, 0); tM = (H - my) / uy; M = (mx + tM * ux, H)
    assert 0 < N[0] < W and 0 < M[0] < W, '折り目が 長方形の 外に 出る（e を かえる）'
    A2 = reflect(A, M, N)
    P = dict(A=A, B=B, C=C, D=D, E=E, M=M, N=N, A2=A2)
    s = Svg(-0.6, -0.8, W + 0.8, max(H, A2[1]) + 0.6, scale=scale)
    s.line(A, M, dash=True); s.line(A, B, dash=True); s.line(B, N, dash=True)
    s.line(M, D); s.line(D, E); s.line(E, C); s.line(C, N)
    s.poly([M, A2, E, N])
    for k, d in dict(A=(-12, -8), B=(-12, 8), C=(12, 8), D=(12, -10), E=(14, 0), M=(-4, -14), N=(0, 16)).items():
        s.text(P[k], k, dx=d[0], dy=d[1], size=17)
    ang = {}
    for key in ['NEC', 'DEM', 'MEN', 'DMN', 'AMN', 'MNB', 'MNE', 'ENC', 'DME', 'EMN']:
        ang[key] = round(angle_deg(P[key[1]], P[key[0]], P[key[2]]), 6)
    g = given; s.arc(P[g[1]], P[g[0]], P[g[2]], r=26, label='%d°' % round(ang[g]) if abs(ang[g] - round(ang[g])) < 1e-6 else None)
    a = ask; s.arc(P[a[1]], P[a[0]], P[a[2]], r=20, label='<tspan>' + ask_label + '</tspan>', lr=34)
    return s.svg(), ang, P

def graph_prop_inv(a, k, pts, xr, yr, scale=26, ticks=(), curve_labels=None):
    """比例 y＝a x と 反比例 y＝k/x の グラフ。pts＝[('A', (x, y), 'ne'|'nw'|'se'|'sw'|'n'|'s'|'e'|'w', ガイド線 True/'x'/'y'/False), …]
    xr＝(左, 右)、yr＝(下, 上)。ticks＝[('x', 3), ('y', 6), …] 軸に 書く 数（ガイド線と セット）。
    curve_labels＝{'①': (x, y), '②': (x, y)} グラフの 名前を 書く 場所。返す値：svg"""
    s = Svg(xr[0], yr[0], xr[1], yr[1], scale=scale)
    s.arrow_axis((xr[0], 0), (xr[1], 0), 'x', ldx=-6, ldy=16); s.arrow_axis((0, yr[0]), (0, yr[1]), 'y', ldx=-14, ldy=6)
    s.text((0, 0), 'O', dx=-11, dy=12, size=16, italic=False)
    s.curve(lambda x: a * x, xr[0], xr[1], ylim=yr)
    s.curve(lambda x: k / x if x > 0 else None, 0.02, xr[1], n=300, ylim=yr); s.curve(lambda x: k / x if x < 0 else None, xr[0], -0.02, n=300, ylim=yr)
    off = dict(ne=(12, -12), nw=(-12, -12), se=(12, 12), sw=(-12, 12), n=(0, -14), s=(0, 14), e=(14, 0), w=(-14, 0))
    for name, p, d, guide in pts:
        s.dot(p)
        s.text(p, name, dx=off[d][0], dy=off[d][1], size=17)
        if guide in (True, 'x', 'xy'): s.line(p, (p[0], 0), dash=True, w=1.1)
        if guide in (True, 'y', 'xy'): s.line(p, (0, p[1]), dash=True, w=1.1)
    for ax, v in ticks:
        if ax == 'x': s.text((v, 0), str(v).replace('-', '−'), dy=(-12 if v > 0 and False else 14), size=15)
        else: s.text((0, v), str(v).replace('-', '−'), dx=-14, size=15)
    for lab, p in (curve_labels or {}).items(): s.text(p, lab, size=16)
    return s.svg()

def graph_prop_invs(a, ks, pts, xr, yr, scale=26, ticks=(), curve_labels=None, pos_only=True, segs=(), more=()):
    """比例 y＝a x と、反比例 y＝k/x（ks＝[k1, k2, …] いくつでも）の グラフ。pos_only＝True なら 反比例は x＞0 の 部分だけ。
    more＝[a2, …]：原点を 通る 直線（比例）を ほかにも かく。
    pts・ticks・curve_labels は graph_prop_inv と 同じ。segs＝[((x1, y1), (x2, y2)), …] 線分（三角形の 辺など）。返す値：svg"""
    s = Svg(xr[0], yr[0], xr[1], yr[1], scale=scale)
    s.arrow_axis((xr[0], 0), (xr[1], 0), 'x', ldx=-6, ldy=16); s.arrow_axis((0, yr[0]), (0, yr[1]), 'y', ldx=-14, ldy=6)
    s.text((0, 0), 'O', dx=-11, dy=12, size=16, italic=False)
    s.curve(lambda x: a * x, xr[0], xr[1], ylim=yr)
    for m in more: s.curve(lambda x, m=m: m * x, xr[0], xr[1], ylim=yr)
    for k in ks:
        s.curve(lambda x, k=k: k / x if x > 0 else None, 0.02, xr[1], n=400, ylim=yr)
        if not pos_only: s.curve(lambda x, k=k: k / x if x < 0 else None, xr[0], -0.02, n=400, ylim=yr)
    for p, q in segs: s.line(p, q)
    off = dict(ne=(12, -12), nw=(-12, -12), se=(12, 12), sw=(-12, 12), n=(0, -14), s=(0, 14), e=(14, 0), w=(-14, 0))
    for name, p, d, guide in pts:
        s.dot(p); s.text(p, name, dx=off[d][0], dy=off[d][1], size=17)
        if guide in (True, 'x', 'xy'): s.line(p, (p[0], 0), dash=True, w=1.1)
        if guide in (True, 'y', 'xy'): s.line(p, (0, p[1]), dash=True, w=1.1)
    for ax, v in ticks:
        if ax == 'x': s.text((v, 0), str(v).replace('-', '−'), dy=14, size=15)
        else: s.text((0, v), str(v).replace('-', '−'), dx=-14, size=15)
    for lab, p in (curve_labels or {}).items(): s.text(p, lab, size=16)
    return s.svg()

def square_fold_net(names='ABCD', mids='MN', length=None, scale=26, side=10):
    """正方形 ABCD（A 左上・B 左下・C 右下・D 右上）、辺 AB の 中点 M・辺 BC の 中点 N、線分 MN・DM・DN（折り目）。
    names・mids で 名前を かえられる。length＝'10 cm' など（辺 CD の 右に 書く）。返す値：svg"""
    A, B, C, D = (0, side), (0, 0), (side, 0), (side, side); M = (0, side / 2); N = (side / 2, 0)
    s = Svg(-1, -1, side + (2.2 if length else 1), side + 1, scale=scale)
    s.poly([A, B, C, D]); s.line(M, N); s.line(D, M); s.line(D, N)
    for p, t, d in [(A, names[0], (-12, -8)), (B, names[1], (-12, 10)), (C, names[2], (12, 10)), (D, names[3], (12, -8)), (M, mids[0], (-14, 0)), (N, mids[1], (0, 15))]:
        s.text(p, t, dx=d[0], dy=d[1], size=17)
    if length: s.text(((C[0] + D[0]) / 2, (C[1] + D[1]) / 2), length, dx=30, size=15)
    return s.svg()

def cuboid(ab, ad, ae, marks=(), lengths=(), scale=34, depth=(0.55, 0.62)):
    """直方体 ABCD-EFGH（上の 面 ABCD、下の 面 EFGH、AE が たて）を、見取図（ななめの 投影）で かく。
    A 手前左上・B 手前右上・C おく右上・D おく左上。AB＝ab（よこ）、AD＝ad（おく）、AE＝ae（たて）。
    marks＝[('P', 'B', 'F', 1), …]：辺 B→F の 上で、B から 1 の ところに 点 P。
    lengths＝[('A', 'B', '3 cm', (dx, dy)), …]：辺の 長さの 字（辺の まん中から dx, dy ずらす）。
    返す値：(svg, 点の 3次元 座標の 辞書)"""
    V3 = dict(A=(0, 0, ae), B=(ab, 0, ae), C=(ab, ad, ae), D=(0, ad, ae), E=(0, 0, 0), F=(ab, 0, 0), G=(ab, ad, 0), H=(0, ad, 0))
    for name, p, q, d in marks:
        P1, P2 = V3[p], V3[q]; L = math.dist(P1, P2); V3[name] = tuple(P1[i] + (P2[i] - P1[i]) * d / L for i in range(3))
    pr = lambda v: (v[0] + v[1] * depth[0], v[2] + v[1] * depth[1])
    P = {k: pr(v) for k, v in V3.items()}
    xs = [p[0] for p in P.values()]; ys = [p[1] for p in P.values()]
    s = Svg(min(xs) - 0.6, min(ys) - 0.6, max(xs) + 0.9, max(ys) + 0.6, scale=scale)
    for a, b in ['AB', 'BC', 'CD', 'DA', 'AE', 'BF', 'CG', 'EF', 'FG']: s.line(P[a], P[b])
    for a, b in ['DH', 'HE', 'HG']: s.line(P[a], P[b], dash=True)
    off = dict(A=(-13, -4), B=(14, -2), C=(10, -10), D=(-10, -10), E=(-12, 10), F=(10, 10), G=(12, 6), H=(-14, -4))
    for k in 'ABCDEFGH': s.text(P[k], k, dx=off[k][0], dy=off[k][1], size=17)
    for name, p, q, d in marks:
        s.dot(P[name]); s.text(P[name], name, dx=-13, dy=0, size=17)
    for a, b, t, dd in lengths:
        m = ((P[a][0] + P[b][0]) / 2, (P[a][1] + P[b][1]) / 2); s.text(m, t, dx=dd[0], dy=dd[1], size=15)
    return s.svg(), V3

if __name__ == '__main__':   # 見本：python3 suii/tools/figs.py > /tmp/figs.html で 3つの 図を 見られる
    a, ang, _ = fold_rect(8, 5, 3, given='NEC', ask='DMN')
    b = graph_prop_inv(3, 12, [('A', (2, 6), 'e', True), ('B', (-2, -6), 'w', True), ('C', (6, 2), 'n', True)], (-5, 8), (-8, 9), ticks=[('x', 2), ('x', -2), ('x', 6), ('y', 6)], curve_labels={'①': (2.9, 8.6), '②': (0.9, 8.6)})
    c, _ = cuboid(4, 5, 6, marks=[('P', 'B', 'F', 2), ('Q', 'C', 'G', 3), ('R', 'D', 'H', 1)], lengths=[('A', 'B', '4 cm', (0, 12)), ('A', 'E', '6 cm', (-26, 0)), ('A', 'D', '5 cm', (-20, -6))])
    print('<html><body>' + a + '<p>' + repr(ang) + '</p>' + b + c + '</body></html>')
