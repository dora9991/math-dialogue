// 詰将棋を作る。盤に駒をランダムに置き、全部の王手と全部の受けを読んで、次を満たすものだけを出す。
//   ・ちょうど L 手で詰む　・攻め方の手はどの段階でも1通り（最終手の前までは、2手長い別の詰みもない）　・詰め上がりで持ち駒が余らない
//   ・なくても成り立つ駒は盤から取り除いてある
// g++ -O2 -std=c++17 -o tsume-gen tsume-gen.cpp && ./tsume-gen <手数> <秒> <乱数の種>   → 1行に JSON を1問
#include <algorithm>
#include <chrono>
#include <cstdint>
#include <cstdlib>
#include <cstring>
#include <random>
#include <set>
#include <string>
#include <vector>
#include <cstdio>
using namespace std;
typedef uint64_t u64;
enum { E, P, L, N, S, G, B, R, K }; // +8 で成駒。攻め方は正、受け方は負
static const int TOTAL[8] = {0, 18, 4, 4, 4, 4, 2, 2};
static mt19937_64 rng;
static u64 ZB[81][33], ZH[2][8][19];
struct Mv { int from, to, pc, pro; }; // from<0 は打つ手（pc が駒種）
struct Pos { int8_t b[81]; int8_t h[2][8]; int k; };
inline int F(int s) { return s / 9; } inline int Rk(int s) { return s % 9; }
inline bool in(int f, int r) { return f >= 0 && f < 9 && r >= 0 && r < 9; }
// dy は攻め方から見て前が -1。筋は 0=1筋
struct Step { int df, dr; };
static vector<Step> STEP[16], SLIDE[16];
void init() {
  vector<Step> gold = {{0,-1},{-1,-1},{1,-1},{-1,0},{1,0},{0,1}}, diag = {{-1,-1},{1,-1},{-1,1},{1,1}}, orth = {{0,-1},{0,1},{-1,0},{1,0}};
  STEP[P] = {{0,-1}}; SLIDE[L] = {{0,-1}}; STEP[N] = {{-1,-2},{1,-2}}; STEP[S] = {{0,-1},{-1,-1},{1,-1},{-1,1},{1,1}}; STEP[G] = gold;
  SLIDE[B] = diag; SLIDE[R] = orth; STEP[K] = diag; for (auto s : orth) STEP[K].push_back(s);
  for (int p : {P, L, N, S}) STEP[p + 8] = gold;
  SLIDE[B + 8] = diag; STEP[B + 8] = orth; SLIDE[R + 8] = orth; STEP[R + 8] = diag;
  for (auto& a : ZB) for (auto& x : a) x = rng(); for (auto& a : ZH) for (auto& c : a) for (auto& x : c) x = rng();
}
u64 key(const Pos& p) { u64 k = 0; for (int i = 0; i < 81; i++) if (p.b[i]) k ^= ZB[i][p.b[i] + 16]; for (int c = 0; c < 2; c++) for (int t = 1; t < 8; t++) k ^= ZH[c][t][p.h[c][t]]; return k; }
template <class Fn> void reach(const Pos& p, int s, Fn fn) { // s の駒が利くマス（味方のマスも含む）
  int v = p.b[s], sg = v > 0 ? 1 : -1, t = abs(v), f = F(s), r = Rk(s);
  for (auto& d : STEP[t]) if (in(f + d.df, r + d.dr * sg)) fn((f + d.df) * 9 + r + d.dr * sg);
  for (auto& d : SLIDE[t]) for (int x = f + d.df, y = r + d.dr * sg; in(x, y); x += d.df, y += d.dr * sg) { fn(x * 9 + y); if (p.b[x * 9 + y]) break; }
}
// BACK[sg側][マス][駒種]：そのマスに利かせられる隣のマス。RAY：8方向の並び
static vector<int> RAY[81][8]; static const Step DIR[8] = {{0,-1},{0,1},{-1,0},{1,0},{-1,-1},{1,-1},{-1,1},{1,1}};
static uint16_t NEAR[2][16], LONG[2][16]; // 駒種ごとに、1マス／走りで動ける方向（攻め方=0、受け方=1）
void initRays() {
  for (int s = 0; s < 81; s++) for (int d = 0; d < 8; d++) for (int x = F(s) + DIR[d].df, y = Rk(s) + DIR[d].dr; in(x, y); x += DIR[d].df, y += DIR[d].dr) RAY[s][d].push_back(x * 9 + y);
  for (int c = 0; c < 2; c++) for (int t = 1; t < 16; t++) for (int d = 0; d < 8; d++) { int dr = c ? -DIR[d].dr : DIR[d].dr;
    for (auto& a : STEP[t]) if (t != N && a.df == DIR[d].df && a.dr == dr) NEAR[c][t] |= 1 << d; for (auto& a : SLIDE[t]) if (a.df == DIR[d].df && a.dr == dr) LONG[c][t] |= 1 << d; }
}
static const int OPP[8] = {1, 0, 3, 2, 7, 6, 5, 4};
bool hit(const Pos& p, int sq, int sg) { // sq に sg 側の駒が利いているか（sq から逆にたどる）
  int c = sg > 0 ? 0 : 1, f = F(sq), r = Rk(sq) + 2 * sg;
  for (int x : {f - 1, f + 1}) if (in(x, r) && p.b[x * 9 + r] == sg * N) return true;
  for (int d = 0; d < 8; d++) { auto& v = RAY[sq][d]; for (size_t i = 0; i < v.size(); i++) { int q = p.b[v[i]]; if (!q) continue; if (q * sg > 0) { int t = abs(q), b = 1 << OPP[d]; if ((LONG[c][t] & b) || (!i && (NEAR[c][t] & b))) return true; } break; } }
  return false;
}
Pos make(const Pos& p, const Mv& m, int sg) {
  Pos q = p; int c = sg > 0 ? 0 : 1;
  if (m.from < 0) { q.b[m.to] = sg * m.pc; q.h[c][m.pc]--; }
  else { int cap = abs(q.b[m.to]); if (cap) q.h[c][cap > 8 ? cap - 8 : cap]++; q.b[m.to] = q.b[m.from] + (m.pro ? 8 * sg : 0); q.b[m.from] = 0; if (m.from == q.k) q.k = m.to; }
  return q;
}
int far(int s, int sg) { return sg > 0 ? Rk(s) : 8 - Rk(s); } // 敵陣の奥から数えた段
bool dead(int t, int s, int sg) { int r = far(s, sg); return ((t == P || t == L) && r == 0) || (t == N && r <= 1); }
void boardMoves(const Pos& p, int sg, vector<Mv>& o) {
  for (int s = 0; s < 81; s++) if (p.b[s] * sg > 0) {
    int t = abs(p.b[s]);
    reach(p, s, [&](int to) {
      if (p.b[to] * sg > 0) return;
      bool can = t < 8 && t != G && (far(s, sg) < 3 || far(to, sg) < 3);
      if (can) o.push_back({s, to, t, 1});
      // 攻め方の歩・角・飛の不成は考えない（成と同じ手とみなす）。受け方の不成は打ち歩詰め逃れがあるので読む
      if (!dead(t, to, sg) && !(can && sg > 0 && (t == P || t == B || t == R))) o.push_back({s, to, t, 0});
    });
  }
}
bool nifu(const Pos& p, int to, int sg) { for (int r = 0; r < 9; r++) if (p.b[F(to) * 9 + r] == sg * P) return true; return false; }
void checks(const Pos& p, vector<Mv>& o) { // 王手になる手
  vector<Mv> a; boardMoves(p, 1, a);
  auto drop = [&](int s, int t) { if (p.h[0][t] && !dead(t, s, 1) && !(t == P && nifu(p, s, 1))) o.push_back({-1, s, t, 0}); };
  for (int x : {F(p.k) - 1, F(p.k) + 1}) if (in(x, Rk(p.k) + 2) && !p.b[x * 9 + Rk(p.k) + 2]) drop(x * 9 + Rk(p.k) + 2, N);
  for (int d = 0; d < 8; d++) { auto& v = RAY[p.k][d]; for (size_t i = 0; i < v.size() && !p.b[v[i]]; i++) for (int t = 1; t < 8; t++) if ((LONG[0][t] | (i ? 0 : NEAR[0][t])) >> OPP[d] & 1) drop(v[i], t); }
  for (auto& m : a) { if (m.to == p.k) continue; Pos q = make(p, m, 1); if (hit(q, q.k, 1)) o.push_back(m); }
}
// 受け。王手している駒を調べ、①玉が逃げる ②その駒を取る ③合駒 だけを作る。first なら1つ見つけたところでやめる
void evasions(const Pos& p, vector<Mv>& o, bool first = false) {
  int n = 0, from = -1; const vector<int>* ray = nullptr; int gap = 0;
  for (int x : {F(p.k) - 1, F(p.k) + 1}) { int r = Rk(p.k) + 2; if (in(x, r) && p.b[x * 9 + r] == N) { n++; from = x * 9 + r; } }
  for (int d = 0; d < 8; d++) { auto& v = RAY[p.k][d]; for (int i = 0; i < (int)v.size(); i++) { int q = p.b[v[i]]; if (!q) continue; if (q > 0) { int b = 1 << OPP[d]; if ((LONG[0][q] & b) || (!i && (NEAR[0][q] & b))) { n++; from = v[i]; ray = &v; gap = i; } } break; } }
  Pos q = p; q.b[p.k] = 0;
  for (auto& d : DIR) { int x = F(p.k) + d.df, y = Rk(p.k) + d.dr; if (!in(x, y)) continue; int t = x * 9 + y; if (p.b[t] < 0 || hit(q, t, 1)) continue; o.push_back({p.k, t, K, 0}); if (first) return; }
  if (n != 1) return;
  auto legal = [&](int a, int to) { Pos z = p; z.b[to] = z.b[a]; z.b[a] = 0; return !hit(z, p.k, 1); };
  for (int s = 0; s < 81; s++) if (p.b[s] < 0 && s != p.k) { int t = -p.b[s];
    reach(p, s, [&](int to) {
      bool want = to == from; for (int i = 0; i < gap && !want; i++) want = (*ray)[i] == to;
      if (!want || !legal(s, to)) return;
      if (t < 8 && t != G && (far(s, -1) < 3 || far(to, -1) < 3)) o.push_back({s, to, t, 1});
      if (!dead(t, to, -1)) o.push_back({s, to, t, 0});
    });
    if (first && !o.empty()) return; }
  for (int i = 0; i < gap; i++) for (int t = 1; t < 8; t++) { int s = (*ray)[i]; if (p.h[1][t] && !dead(t, s, -1) && !(t == P && nifu(p, s, -1))) { o.push_back({-1, s, t, 0}); if (first) return; } }
}
struct TT { u64 k; int8_t yes, no; }; static vector<TT> tt(1 << 20); static long budget;
bool mate(const Pos& p, int n);
bool mates(const Pos& p, const Mv& m, int n) { // この王手で n 手以内に詰むか
  Pos q = make(p, m, 1); vector<Mv> ev; ev.reserve(32); evasions(q, ev, n < 3);
  if (ev.empty()) return !(m.from < 0 && m.pc == P); // 打ち歩詰めは反則
  if (n < 3) return false;
  for (auto& e : ev) if (!mate(make(q, e, -1), n - 2)) return false;
  return true;
}
bool mate(const Pos& p, int n) {
  if (--budget < 0) return false;
  u64 k = key(p); TT& t = tt[k & (tt.size() - 1)];
  if (t.k == k) { if (t.yes && n >= t.yes) return true; if (n <= t.no) return false; }
  vector<Mv> c; checks(p, c); bool ok = false; int at = n;
  for (int d = 1; d <= n && !ok; d += 2) for (auto& m : c) if (mates(p, m, d)) { ok = true; at = d; break; }
  if (budget < 0) return false;
  TT& w = tt[k & (tt.size() - 1)]; if (w.k != k) w = {k, 0, 0};
  if (ok) w.yes = w.yes ? min<int>(w.yes, at) : at; else w.no = max<int>(w.no, n);
  return ok;
}
int dist(const Pos& p, int mx) { for (int n = 1; n <= mx; n += 2) if (mate(p, n)) return n; return 0; }
struct Line { vector<Mv> mv; vector<Mv> alt; int sac = 0; };
bool verify(const Pos& p, int n, Line& out) { // n 手詰めの局面で、解が1通りか。out に作意
  vector<Mv> c, good; checks(p, c);
  for (auto& m : c) if (mates(p, m, n == 1 ? 1 : n + 2)) good.push_back(m); // 最後の1手は、1手で詰む手が1通りならよい
  if (good.empty() || budget < 0) return false;
  if (n == 1) { for (auto& m : good) if (m.from != good[0].from || m.to != good[0].to || m.from < 0 && good.size() > 1) return false; }
  else if (good.size() != 1) return false;
  Mv m = good[0]; Pos q = make(p, m, 1); out.mv = {m};
  if (n == 1) { for (int t = 1; t < 8; t++) if (q.h[0][t]) return false; out.alt.assign(good.begin() + 1, good.end()); return mates(p, m, 1); }
  vector<Mv> ev; evasions(q, ev); bool any = false; Line best;
  for (auto& e : ev) { Pos r = make(q, e, -1); if (mate(r, n - 4 > 0 ? n - 4 : 0)) continue; // 早く詰む変化は作意でない
    Line l; if (!verify(r, n - 2, l)) continue; // 駒が余る・別の詰みがある変化は作意にしない（詰むことは確かめてある）
    l.sac += e.to == m.to; l.mv.insert(l.mv.begin(), e);
    if (!any || l.sac > best.sac) best = l; any = true; }
  if (!any) return false;
  out.mv.insert(out.mv.end(), best.mv.begin(), best.mv.end()); out.alt = best.alt; out.sac = best.sac; return true;
}
bool legal(const Pos& p) {
  int c[8] = {0}; for (int i = 0; i < 81; i++) { int t = abs(p.b[i]); if (!t || t == K) continue; if (t < 8 && dead(t, i, p.b[i] > 0 ? 1 : -1)) return false; c[t > 8 ? t - 8 : t]++; if (t == P) for (int r = Rk(i) + 1; r < 9; r++) if (p.b[F(i) * 9 + r] == p.b[i]) return false; }
  for (int t = 1; t < 8; t++) if (c[t] + p.h[0][t] + p.h[1][t] != TOTAL[t]) return false;
  return !hit(p, p.k, 1);
}
void fill(Pos& p) { int c[8] = {0}; for (int i = 0; i < 81; i++) { int t = abs(p.b[i]); if (t && t != K) c[t > 8 ? t - 8 : t]++; } for (int t = 1; t < 8; t++) p.h[1][t] = TOTAL[t] - c[t] - p.h[0][t]; }
bool okCount(const Pos& p) { for (int t = 1; t < 8; t++) if (p.h[1][t] < 0) return false; return true; }
int rnd(int n) { return rng() % n; }
int near(const Pos& p, int d) { for (;;) { int f = F(p.k) + rnd(2 * d + 1) - d, r = Rk(p.k) + rnd(2 * d + 1) - d; if (in(f, r) && !p.b[f * 9 + r]) return f * 9 + r; } }
int kind(bool mine) { static const int a[] = {P, P, L, N, S, S, G, B, R, B + 8, R + 8, P + 8}, w[] = {P, P, P, L, N, S, S, G, G, B, R}; return mine ? a[rnd(12)] : w[rnd(11)]; }
Pos randomPos() {
  Pos p; memset(&p, 0, sizeof p); p.k = rnd(4) * 9 + (rnd(3) ? rnd(2) : 2); p.b[p.k] = -K;
  for (int i = 1 + rnd(5); i--;) p.b[near(p, 2)] = -kind(false);
  for (int i = 1 + rnd(3); i--;) p.b[near(p, 3)] = kind(true);
  for (int i = 1 + rnd(3); i--;) p.h[0][1 + rnd(7)]++;
  fill(p); return p;
}
Pos mutate(const Pos& o) { Pos p = o;
  for (int i = 1 + rnd(2); i--;) { int a = rnd(5); vector<int> s; for (int j = 0; j < 81; j++) if (p.b[j] && j != p.k) s.push_back(j);
    if (a == 0) p.b[near(p, 2)] = -kind(false); else if (a == 1) p.b[near(p, 3)] = kind(true);
    else if (a == 2 && !s.empty()) { int j = s[rnd(s.size())], v = p.b[j]; p.b[j] = 0; p.b[near(p, 3)] = v; }
    else if (a == 3) p.h[0][1 + rnd(7)]++; else if (a == 4) { int t = 1 + rnd(7); if (p.h[0][t]) p.h[0][t]--; } }
  fill(p); return p; }
static const char* SF = " PLNSGBRK";
string sfen(const Pos& p) { string o; for (int r = 0; r < 9; r++) { int e = 0; if (r) o += '/'; for (int f = 8; f >= 0; f--) { int v = p.b[f * 9 + r]; if (!v) { e++; continue; } if (e) { o += to_string(e); e = 0; } int t = abs(v); if (t > 8) { o += '+'; t -= 8; } o += v > 0 ? SF[t] : char(tolower(SF[t])); } if (e) o += to_string(e); }
  o += " b "; for (int c = 0; c < 2; c++) for (int t = 7; t; t--) if (p.h[c][t]) { if (p.h[c][t] > 1) o += to_string(p.h[c][t]); o += c ? char(tolower(SF[t])) : SF[t]; } return o + " 1"; }
string sq(int s) { return string(1, '1' + F(s)) + char('a' + Rk(s)); }
string usi(const Mv& m) { return m.from < 0 ? string(1, SF[m.pc]) + "*" + sq(m.to) : sq(m.from) + sq(m.to) + (m.pro ? "+" : ""); }
bool good(const Pos& p, int n, Line& l) { if (!okCount(p) || !legal(p)) return false; budget = 30000; if (dist(p, n) != n || budget < 0) return false; budget = 400000; l = Line(); return verify(p, n, l) && budget >= 0; }
int main(int c, char** v) {
  int want = atoi(v[1]), sec = atoi(v[2]); rng.seed(atoi(v[3]) * 7919 + want); init(); initRays();
  long st[16] = {0}; auto t0 = chrono::steady_clock::now(); vector<vector<Pos>> pool(16); set<string> seen; 
  while (chrono::steady_clock::now() - t0 < chrono::seconds(sec)) {
    int lv = want; while (lv > 0 && (pool[lv].empty() || (lv > 1 && rnd(3) == 0))) lv -= 2; // 長い問題ほど優先して、少し変えたものを試す
    Pos p = (lv <= 0 || rnd(2) == 0) ? randomPos() : mutate(pool[lv][pool[lv].size() > 300 ? pool[lv].size() - 1 - rnd(300) : rnd(pool[lv].size())]);
    if (!okCount(p) || !legal(p)) continue;
    st[0]++; budget = 6000; int n = dist(p, want); if (budget < 0) { st[1]++; continue; } if (!n) continue;
    st[2 + n / 2]++; Line l; if (!good(p, n, l)) continue; st[8 + n / 2]++;
    for (bool ch = true; ch;) { ch = false; for (int i = 0; i < 81 && !ch; i++) if (p.b[i] && i != p.k) { Pos q = p; q.b[i] = 0; fill(q); Line m; if (good(q, n, m)) { p = q; l = m; ch = true; } } }
    string s = sfen(p); if (!seen.insert(s).second) continue;
    pool[n].push_back(p);
    if (n < 5 && n != want) continue; // 途中で見つかった5手以上の問題も出す
    bool cap = l.mv[0].from >= 0 && p.b[l.mv[0].to]; if (cap || l.sac < (n > 3 ? 1 : 0)) continue; // 初手で駒を取るだけの問題は外す
    printf("{\"sfen\":\"%s\",\"n\":%d,\"sac\":%d,\"line\":[", s.c_str(), n, l.sac);
    for (size_t i = 0; i < l.mv.size(); i++) printf("%s\"%s\"", i ? "," : "", usi(l.mv[i]).c_str());
    printf("]"); if (!l.alt.empty()) printf(",\"alt\":\"%s\"", usi(l.alt[0]).c_str()); puts("}"); fflush(stdout);
  }
  fprintf(stderr, "tried %ld over %ld", st[0], st[1]); for (int i = 0; i < 5; i++) fprintf(stderr, " | %d: %ld/%ld", 2 * i + 1, st[8 + i], st[2 + i]); fputs("\n", stderr);
}
