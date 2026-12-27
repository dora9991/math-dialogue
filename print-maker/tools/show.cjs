#!/usr/bin/env node
/* 見る道具：問題の一覧・問題文と答えの書き出し・紙面の画像。
   使い方：
     node tools/show.cjs list [--unit shiki]              … 問題の一覧（ID・難しさ・種類・小単元・小問の数・配点・名前・指示文）
     node tools/show.cjs presets [--unit shiki]           … テンプレート（ひな形）の中身
     node tools/show.cjs dump <ID …> [--seeds 3] [--seed 1234] [--noans]
                                                          … 問題文と答え（数式は $…$ のまま）。ID は問題かテンプレート
                                                            --noans：答えと図のデータを出さない（解き直して確かめるとき用。図は shot で見る）
     node tools/show.cjs shot <ID> --out a.png [--seed 1234] [--ans | --view x] [--cols 2] [--paper B5|A5|B4|A3] [--orient l] [--kind quiz|print|test]
                                                          … 紙面の画像。問題なら大問1つ分，テンプレートなら全ページ
   --unit をつけると，追加分はその単元のファイルだけを入れる（ほかの人が書いている途中のファイルに左右されない）。 */
const path = require('path');
const { openApp, args, unitId } = require('./lib.cjs');

(async () => {
  const a = args(process.argv), cmd = a._[0];
  if (!['list', 'presets', 'dump', 'shot'].includes(cmd)) { console.log('使い方：node tools/show.cjs list|presets|dump|shot …（このファイルの先頭を見る）'); process.exit(1); }
  const app = await openApp({ unit: a.unit || '', scale: cmd === 'shot' ? 2 : 1 });
  const page = app.page;
  try {
    if (cmd === 'list') {
      const rows = await page.evaluate((unit) => TPL.filter((t) => !unit || t.unit === unit).map((t) => {
        let n = 1, pts = '', err = '';
        try { if (t.kind === 'block') { const b = genBlock(t, 4242); n = b.items.length; pts = b.items.map((i) => i.pts).join('+'); } else { pts = String(genItem(t, 4242).pts); } } catch (e) { err = 'ERR'; }
        return { id: t.id, unit: t.unit, lv: t.level, kind: t.kind, sub: t.sub, n, pts, name: t.name, instr: t.kind === 'block' ? '' : t.instr, grid: t.grid || 1, file: t.file, err };
      }), unitId(a.unit));
      let cur = '';
      rows.forEach((r) => {
        if (r.unit !== cur) { cur = r.unit; console.log(`\n## ${cur}\nID | 難 | 種類 | 小単元 | 小問 | 配点 | 名前 | 指示文（小問の問題）`); }
        console.log(`${r.id} | ${r.lv} | ${r.kind === 'block' ? '大問' : '小問' + (r.grid > 1 ? '・' + r.grid + '列' : '')} | ${r.sub} | ${r.n} | ${r.pts} | ${r.name}${r.file.indexOf('tpl_x/') === 0 ? ' 【追加】' : ''} | ${r.instr}${r.err}`);
      });
    } else if (cmd === 'presets') {
      const out = await page.evaluate((unit) => PRESETS.filter((p) => !unit || p.unit === unit).map((p) => {
        const probs = []; const d = presetDoc(p, probs), st = levelStats(d);
        const lines = d.blocks.map((b, bi) => `  ${bi + 1} ${instrHead(b.instr).slice(0, 40)}\n` + b.items.map((it, ii) => { const t = it.gen ? tplById(it.gen.t) : (b.gen ? tplById(b.gen.t) : null); return `     (${ii + 1}) ${it.pts}点 ${LVNAME[itemLevel(it, b)] || '?'} ${t ? t.id : '-'}`; }).join('\n'));
        return `### ${p.id}　${p.name}\n  ${p.memo || ''}\n  合計 ${st.total} 点・${st.count} 問　基本 ${st.pts[1]}／標準 ${st.pts[2]}／応用 ${st.pts[3]}／入試 ${st.pts[4]}${probs.length ? '\n  ✗ ' + probs.join(' / ') : ''}\n` + lines.join('\n');
      }), unitId(a.unit));
      console.log(out.join('\n\n') || '（テンプレートはありません）');
    } else if (cmd === 'dump') {
      const idsArg = a._.slice(1);
      if (!idsArg.length) throw new Error('ID を書いてください');
      const out = await page.evaluate(({ ids, seeds, seed, noans }) => ids.map((id) => {
        const t = tplById(id), p = presetById(id);
        const figNote = (f, n) => (!f ? '' : noans ? '\n      〔図あり：shot で見る〕' : `\n      〔図：${f.t} ${JSON.stringify(f.p).slice(0, n)}〕`);
        const fmtItems = (items) => items.map((it, i) => `  (${i + 1}) ${it.q}${figNote(it.fig, 400)}` + (noans ? `　［${it.pts}点］` : `\n      答：${it.a}　［${it.pts}点・余白${it.sp}mm］` + (it.e ? `\n      解説：${String(it.e).replace(/\n/g, '\n            ')}` : ''))).join('\n');
        if (t) {
          const parts = [];
          for (let k = 0; k < seeds; k++) {
            const s = seed ? seed + k : 1000 + k * 7919;
            try {
              if (t.kind === 'block') { const b = genBlock(t, s); parts.push(`--- seed ${s}\n${b.instr}${figNote(b.fig, 600)}\n${fmtItems(b.items)}`); }
              else { const it = genItem(t, s); parts.push(`--- seed ${s}\n${t.instr}\n${fmtItems([it])}`); }
            } catch (e) { parts.push(`--- seed ${s}\n  ✗ エラー：${e.message}`); }
          }
          return `===== ${t.id}（${UNITS.find((u) => u.id === t.unit).name}・${LVNAME[t.level]}・${t.kind === 'block' ? '大問' : '小問'}）${t.name}\n` + parts.join('\n');
        }
        if (p) { const d = presetDoc(p); return `===== ${p.id}　${p.name}\n` + d.blocks.map((b, bi) => `【${bi + 1}】${b.instr}${b.fig ? `\n  〔図：${b.fig.t}〕` : ''}\n${fmtItems(b.items)}`).join('\n'); }
        return `===== ${id}：見つからない`;
      }), { ids: idsArg, seeds: Number(a.seeds) || 3, seed: Number(a.seed) || 0, noans: !!a.noans });
      console.log(out.join('\n\n'));
    } else if (cmd === 'shot') {
      const id = a._[1], out = path.resolve(a.out || `${id}.png`);
      const ok = await page.evaluate(({ id, seed, ans, vw, cols, paper, orient, kind }) => {
        const t = tplById(id), p = presetById(id);
        if (!t && !p) return false;
        const box = document.createElement('div');
        box.id = 'shotBox'; box.style.cssText = 'position:absolute;left:0;top:0;z-index:99999;background:#d9dfe9;padding:12px;width:max-content';
        document.body.appendChild(box);
        const view = ['q', 'a', 'x', 'l', 'e'].includes(vw) ? vw : (ans ? 'a' : 'q');
        if (p) { const d = presetDoc(p); if (cols) d.cols = cols; if (paper) d.paper = paper; if (orient) d.orient = orient; if (kind && KINDS[kind]) { d.kind = kind; d.showScore = KINDS[kind].showScore; d.showPts = KINDS[kind].showPts; d.numStyle = KINDS[kind].numStyle; d.time = KINDS[kind].time; } const h = document.createElement('div'); h.className = 'ps-pages'; box.appendChild(h); renderPages(h, viewCtx(d, view, false), false); return true; }
        let blk;
        if (t.kind === 'block') blk = genBlock(t, seed);
        else { blk = newBlock(t.instr, t.grid || 1); for (let i = 0; i < (t.grid || 1); i++) blk.items.push(genItem(t, seed + i * 17)); }
        if (cols) S.doc.cols = cols;
        const pg = document.createElement('div'); pg.className = 'page pvpage'; box.appendChild(pg);
        pvBlockInto(pg, blk, view);
        return true;
      }, { id, seed: Number(a.seed) || 4242, ans: !!a.ans, vw: a.view || '', cols: Number(a.cols) || 0, paper: a.paper || '', orient: a.orient || '', kind: a.kind || '' });
      if (!ok) throw new Error(`${id} が見つからない`);
      await page.locator('#shotBox').screenshot({ path: out });
      console.log('画像：' + out);
    }
  } catch (e) { console.error('✗ ' + e.message); await app.close(); process.exit(1); }
  const bad = app.errors.filter((m) => !/^warning: 小単元が未設定|^warning: 未定義のテンプレートID/.test(m));
  if (bad.length) console.error('\n（読みこみ時のエラー）\n' + bad.slice(0, 8).join('\n'));
  await app.close();
})();
