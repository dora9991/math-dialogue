/* 解説（e）を書き足したあとの確かめ：もとの版（基準）とくらべて，問題が変わっていないか・答えが変わっていないか。
   node tools/ecompare.cjs --unit niji [--seeds 40] [--base 07da95c] [--show 3]
   ・問題文・図・大問のリード文：基準と 1 文字でもちがえば ✗（乱数の使い方を変えると，同じ種で別の問題になる）
   ・答え：途中の説明を解説へ移して短くしたのはよい。短くした答えが，もとの答えの中にそのまま入っていなければ ⚠（答えが変わっていないか確かめる）
   ・解説：小問のうち，解説がある割合。解説の中の $ の数・①②・「(1) の」などの書き方も見る
   基準は，git のコミット（--base。ふつうは解説を書き始める前の main）の print-maker-all-in-one.html。 */
const fs = require('fs');
const os = require('os');
const path = require('path');
const { execSync } = require('child_process');
const { openApp, args } = require('./lib.cjs');

const a = args(process.argv);
const unit = a.unit;
if (!unit) { console.log('使い方：node tools/ecompare.cjs --unit <単元ID> [--seeds 40] [--base <コミット>] [--show 3]'); process.exit(1); }
const N = Number(a.seeds) || 40, base = a.base || '07da95c', SHOW = Number(a.show) || 3;
/* 解説づくりのとちゅうで，問題の不具合を直したもの（基準とちがってよい）：ID → 理由 */
const INTENDED = {
  tenkai_subst: 'a，b が実数にならない（(a−b)² が負になる）組を出さないようにした（2026-12-01）',
  shiryo_prob: '2000 回の相対度数が小数第 4 位をもち，3 位に丸めてから 2 位に丸めると答えがずれる組を出さないようにした（2026-12-01）',
};

(async () => {
  /* 基準の 1 枚版を取り出す（毎回同じなら作り直さない） */
  const bfile = path.join(os.tmpdir(), `pm-base-${base}.html`);
  if (!fs.existsSync(bfile)) fs.writeFileSync(bfile, execSync(`git show ${base}:print-maker/print-maker-all-in-one.html`, { cwd: path.resolve(__dirname, '..'), maxBuffer: 64 << 20 }));
  const cur = await openApp({ unit });
  const bpage = await cur.browser.newPage();
  await bpage.goto('file://' + bfile + '?nodemo');
  await bpage.waitForFunction(() => typeof TPL !== 'undefined' && TPL.length > 0, null, { timeout: 20000 });

  /* 同じ関数を両方で動かして，問題ごと・種ごとの中身を取り出す */
  const grab = ({ u, n }) => {
    const out = {};
    TPL.filter((t) => t.unit === u).forEach((t) => {
      const rows = [];
      for (let k = 0; k < n; k++) {
        const s = 1000 + k * 7919;
        try {
          if (t.kind === 'block') { const b = genBlock(t, s); rows.push({ s, instr: b.instr || '', fig: JSON.stringify(b.fig || null), items: b.items.map((it) => ({ q: it.q, a: it.a, fig: JSON.stringify(it.fig || null), e: it.e || '' })) }); }
          else { const it = genItem(t, s); rows.push({ s, instr: '', fig: 'null', items: [{ q: it.q, a: it.a, fig: JSON.stringify(it.fig || null), e: it.e || '' }] }); }
        } catch (e) { rows.push({ s, err: String(e && e.message || e).slice(0, 80) }); }
      }
      out[t.id] = { rows, kind: t.kind };
    });
    return out;
  };
  const B = await bpage.evaluate(grab, { u: unit, n: N });
  const C = await cur.page.evaluate(grab, { u: unit, n: N });

  const norm = (s) => String(s || '').replace(/\\frac\{([^}]*)\}\{([^}]*)\}/g, '$1/$2').replace(/\\[a-zA-Z]+/g, '').replace(/[\s${}，、。,.（）()「」]/g, '');
  const bad = [], warnA = [], warnE = [];
  let nItems = 0, nE = 0, shortened = 0;
  const newIds = Object.keys(C).filter((id) => !B[id]);
  Object.keys(C).forEach((id) => {
    const c = C[id], b = INTENDED[id] ? null : B[id];
    c.rows.forEach((r, k) => {
      if (r.err) { bad.push(`${id} seed ${r.s}：作るときにエラー（${r.err}）`); return; }
      r.items.forEach((it, i) => {
        nItems++; if (it.e) nE++;
        const tag = `${id}${r.items.length > 1 ? `(${i + 1})` : ''} seed ${r.s}`;
        /* 解説の書き方 */
        if (it.e) {
          const lines = it.e.split('\n');
          if (lines.some((ln) => (ln.replace(/\\\$/g, '').match(/\$/g) || []).length % 2)) warnE.push(`${tag}：解説のある行で $ の数が奇数（行をまたいで数式を書かない）`);
          if (/[①-⑳]/.test(it.e)) warnE.push(`${tag}：解説に ①② がある（問題番号とまぎれる。（ア）や「1 つ目」などに）`);
          if (/\(\d\)\s*[のでとよか]|（\d）\s*[のでとよか]/.test(it.e)) warnE.push(`${tag}：解説が小問を番号で指している（「前の問いで求めた〜」のように，値を書く）`);
          if (/undefined|NaN|\[object/.test(it.e)) warnE.push(`${tag}：解説に undefined / NaN が出ている`);
          /* よくあるくせ：係数の 1（$1x$・$-1y$），同じ式のくり返し（$a=2$ より $a=2$），+- や -- */
          const maths = (it.e.match(/\$[^$]*\$/g) || []).map((m) => m.slice(1, -1));
          const one = (m) => /(^|[^0-9.a-zA-Z\\{}^_])1\s*[a-z](?![a-z])/.test(m.replace(/\\pi/g, 'p').replace(/\\[a-zA-Z]+/g, '#'));
          if (maths.some(one)) warnE.push(`${tag}：解説に係数の 1 がある（$1x$ → $x$，$1\\pi$ → $\\pi$）`);
          if (/\$([^$]+)\$\s*より\s*\$\1\$/.test(it.e)) warnE.push(`${tag}：解説に「同じ式 より 同じ式」がある（くり返しの行をまとめる）`);
          if (maths.some((m) => /\+\s*-|-\s*-|\+\s*\+/.test(m.replace(/\\pm|\\mp/g, '')))) warnE.push(`${tag}：解説に +- や -- がある`);
          /* 数式の外に TeX の命令（\frac など）が出ている：そのまま印刷されてしまう */
          const outside = it.e.split('\n').map((ln) => ln.replace(/\$[^$]*\$/g, '')).join(' ');
          if (/\\[a-zA-Z]+|\^\{|_\{/.test(outside)) warnE.push(`${tag}：解説で，数式の外に TeX の命令がある（$…$ の中に入れる）`);
          /* 「$A=A$」のように，同じ式を = でつないだだけの行 */
          if (maths.some((m) => { const sides = m.split(/=/).map((t) => t.replace(/\s+/g, '')); return sides.length >= 2 && sides.some((t, k) => k > 0 && t && t === sides[k - 1]); })) warnE.push(`${tag}：解説に「A＝A」のような同じ式どうしの ＝ がある`);
        }
        if (((it.a || '').match(/\$[^$]*\$/g) || []).some((m) => /(^|[^0-9.a-zA-Z\\{}^_])1\s*[a-z](?![a-z])/.test(m.slice(1, -1).replace(/\\pi/g, 'p').replace(/\\[a-zA-Z]+/g, '#')))) warnE.push(`${tag}：答えに係数の 1 がある（$1\\pi$ → $\\pi$ など）`);
        if (!b) return;
        const br = b.rows[k];
        if (!br || br.err) return;
        const bi = br.items[i];
        if (!bi) { bad.push(`${tag}：小問の数が基準とちがう`); return; }
        if (r.instr !== br.instr) bad.push(`${tag}：大問のリード文が基準とちがう`);
        if (it.q !== bi.q) bad.push(`${tag}：問題文が基準とちがう\n      基準：${bi.q.slice(0, 100)}\n      いま：${it.q.slice(0, 100)}`);
        if (it.fig !== bi.fig || (i === 0 && r.fig !== br.fig)) bad.push(`${tag}：図が基準とちがう`);
        if (it.a !== bi.a) {
          const na = norm(it.a), nb = norm(bi.a);
          /* 短くした答えの数式（$…$）と言葉が，どれも，もとの答えの中にあれば「途中の説明を外しただけ」とみなす */
          const pieces = (x) => String(x || '').split(/(\$[^$]*\$)/).map((t) => norm(t).replace(/^(と|，|また|もう1つの解は|は)+/, '')).filter((t) => t.length > 0);
          /* 「∠x=69°」のように，もとの答えの最後の値（＝ の右）だけを残した形も同じとみなす */
          const tail = (t) => { const k = t.lastIndexOf('='); return k >= 0 ? t.slice(k + 1) : t; };
          const allIn = pieces(it.a).every((t) => nb.includes(t) || t.length <= 2 || (tail(t).length > 0 && nb.includes(tail(t))));
          if (na && (nb.includes(na) || allIn)) shortened++;
          else warnA.push(`${tag}：答えがもとの答えの中に見つからない（変わっていないか確かめる）\n      もと：${bi.a.slice(0, 120)}\n      いま：${it.a.slice(0, 120)}`);
        }
      });
    });
  });
  const uniq = (arr) => { const seen = new Set(); return arr.filter((m) => { const k = m.split(' seed ')[0]; if (seen.has(k)) return false; seen.add(k); return true; }); };
  const show = (title, arr) => {
    const u = uniq(arr);
    if (!u.length) return;
    console.log(`\n${title}：${u.length} 件（問題ごとに 1 つだけ表示）`);
    u.slice(0, 200).forEach((m) => console.log('  ' + m));
  };
  console.log(`単元 ${unit}：問題 ${Object.keys(C).length} 種・小問 ${nItems}（${N} 通りずつ）　基準 ${base}`);
  console.log(`解説あり：${nE} / ${nItems}（${Math.round((nE / Math.max(1, nItems)) * 100)}%）　答えを短くした：${shortened}`);
  if (newIds.length) console.log(`基準に無い問題（くらべていない）：${newIds.join('，')}`);
  Object.keys(INTENDED).filter((id) => C[id]).forEach((id) => console.log(`基準とくらべていない（問題の不具合を直したもの）：${id}（${INTENDED[id]}）`));
  const noE = Object.keys(C).filter((id) => C[id].rows.some((r) => !r.err && r.items.some((it) => !it.e)));
  if (noE.length) console.log(`解説が無い小問をふくむ問題：${noE.length} 種\n  ${noE.join('  ')}`);
  show('✗ 問題・図が変わった（直す）', bad);
  show('⚠ 答えが変わったかもしれない', warnA);
  show('⚠ 解説の書き方', warnE);
  if (SHOW > 0) {
    /* 解説の見本を少し出す（読んで確かめる用） */
    const ids = Object.keys(C).filter((id) => C[id].rows.some((r) => r.items && r.items.some((it) => it.e))).slice(0, SHOW);
    ids.forEach((id) => { const r = C[id].rows[0]; if (!r || r.err) return; console.log(`\n--- 見本 ${id}`); r.items.forEach((it) => console.log(`  問：${it.q.slice(0, 90)}\n  答：${it.a.slice(0, 90)}\n  解説：${(it.e || '（なし）').replace(/\n/g, '\n        ')}`)); });
  }
  console.log(bad.length ? '\n結果：✗ 問題が変わったものがある（直してから，もう一度）' : `\n結果：✓ 問題は変わっていない${warnA.length ? '（答えの ⚠ を確かめる）' : ''}`);
  await cur.close();
  process.exit(bad.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
