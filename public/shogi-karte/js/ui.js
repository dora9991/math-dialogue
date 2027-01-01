// 画面の小道具
export const $ = (sel, root = document) => root.querySelector(sel);
export const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const pt = (x, d = 1) => (x == null ? "–" : (x * 100).toFixed(d));

/** 選択肢を出して、押されたものの値を返す（閉じたら null） */
export function askChoice(text, choices) {
  const d = $("#dialog");
  d.innerHTML = `<p>${esc(text)}</p><div class="row">${choices.map(([v, t, main]) => `<button type="button" value="${v}" class="${main ? "main" : ""}">${esc(t)}</button>`).join("")}</div>`;
  return new Promise((ok) => {
    let ans = null;
    d.onclick = (e) => { const b = e.target.closest("button"); if (b) { ans = b.value; d.close(); } else if (e.target === d) d.close(); };
    d.onclose = () => ok(ans);
    d.showModal();
  });
}

/** 期待勝率の折れ線。50%より上が自分よし（青）、下が相手よし（赤） */
export function evalGraph(wins, marks, ply) {
  const W = 350, H = 150, L = 36, n = Math.max(1, wins.length - 1);
  const x = (i) => L + ((W - L - 8) * i) / n, y = (w) => 10 + (H - 32) * (1 - w);
  const pts = wins.map((w, i) => (w == null ? null : [x(i), y(w)])).filter(Boolean);
  if (pts.length < 2) return "";
  const line = pts.map((p) => p.map((v) => v.toFixed(1)).join(",")).join(" "), mid = y(0.5);
  const area = `${pts[0][0]},${mid} ${line} ${pts[pts.length - 1][0]},${mid}`;
  return `<svg id="graph" viewBox="0 0 ${W} ${H}" role="img" aria-label="期待勝率の移り変わり" data-l="${L}" data-w="${W}" data-n="${n}" style="touch-action:pan-y;cursor:pointer">
  <clipPath id="up"><rect x="0" y="0" width="${W}" height="${mid}"/></clipPath><clipPath id="dn"><rect x="0" y="${mid}" width="${W}" height="${H}"/></clipPath>
  <polygon points="${area}" fill="var(--blue)" opacity=".22" clip-path="url(#up)"/><polygon points="${area}" fill="var(--red)" opacity=".22" clip-path="url(#dn)"/>
  ${[0, 0.5, 1].map((v) => `<line x1="${L}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="var(${v === 0.5 ? "--axis" : "--line"})"/><text x="${L - 5}" y="${y(v) + 4}" text-anchor="end">${v * 100}%</text>`).join("")}
  <polyline points="${line}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-linejoin="round"/>
  ${marks.map((m) => `<circle cx="${x(m.ply + 1)}" cy="${y(wins[m.ply + 1])}" r="5" fill="var(${m.loss >= 0.2 ? "--bad" : "--warn"})" stroke="var(--surface)" stroke-width="2"/>`).join("")}
  <line id="cursor" x1="${x(ply)}" x2="${x(ply)}" y1="6" y2="${H - 20}" stroke="var(--btn)" stroke-width="2"/>
  <text x="${L}" y="${H - 4}">開始</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">${n}手</text></svg>`;
}

/** 対局ごとの1手平均ロス（低いほど良い）。点を押すとその対局へ */
export function trendGraph(rows) {
  const W = 350, H = 150, L = 36, top = Math.max(0.04, ...rows.map((r) => r.loss)) * 1.1, n = Math.max(1, rows.length - 1);
  const x = (i) => L + 8 + ((W - L - 24) * i) / n, y = (v) => 10 + (H - 32) * (1 - v / top);
  const ticks = [0, top / 2, top];
  return `<svg viewBox="0 0 ${W} ${H}" role="group" aria-label="対局ごとの1手平均ロス">
  ${ticks.map((v) => `<line x1="${L}" x2="${W - 8}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)"/><text x="${L - 5}" y="${y(v) + 4}" text-anchor="end">${pt(v)}</text>`).join("")}
  <polyline points="${rows.map((r, i) => `${x(i)},${y(r.loss)}`).join(" ")}" fill="none" stroke="var(--blue)" stroke-width="2"/>
  ${rows.map((r, i) => `<a href="#game/${esc(r.id)}" aria-label="${esc(r.label)}"><title>${esc(r.label)}</title><circle cx="${x(i)}" cy="${y(r.loss)}" r="14" fill="transparent"/><circle cx="${x(i)}" cy="${y(r.loss)}" r="5" fill="var(--blue)" stroke="var(--surface)" stroke-width="2"/></a>`).join("")}
  <text x="${L}" y="${H - 4}">古い</text><text x="${W - 8}" y="${H - 4}" text-anchor="end">新しい</text></svg>`;
}
