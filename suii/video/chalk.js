// chalk.js — 学推対策の解説を「ホー先生の黒板」の形で見せる（画面いっぱいの黒板・左に式・右に図・下に字幕と「つぎへ」）。
// 場面データ（q/<セット>/<大問>-<何番め>.js）は player.js と同じ形のまま使う。図をかく部品（makeEl）も player.js のもの。
import { makeEl, fmt, stepDur, PAL } from "./player.js";

// 黒板の色（白いチョーク・ミント・ピンク・黄）。player.js の色の表を、黒板むけに おきかえる
Object.assign(PAL, { g: "#f4f2e8", b: "#8ee6c8", a: "#ff9aa8", k: "#b4c3bc", n: "#ffc061", y: "#ffe27a", p: "#cdb9ff", "#fff": "#24503f", "#ffffff": "#24503f", white: "#24503f" });

const NS = "http://www.w3.org/2000/svg";
const S = (tag, attrs = {}, kids = []) => { const e = document.createElementNS(NS, tag); for (const [k, v] of Object.entries(attrs)) if (v != null && v !== false) e.setAttribute(k, v); kids.forEach((c) => e.appendChild(c)); return e; };
const H = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
const resolver = (pts) => (p) => { if (Array.isArray(p)) return p; const v = pts.get(p); if (!v) throw new Error(`点 ${p} がまだありません`); return v; };
function gridEl(gr) {
  const g = S("g", { class: "grid" }), { x = 0, y = 0, nx, ny, s } = gr;
  for (let i = 0; i <= nx; i++) g.appendChild(S("line", { x1: x + i * s, y1: y, x2: x + i * s, y2: y + ny * s }));
  for (let j = 0; j <= ny; j++) g.appendChild(S("line", { x1: x, y1: y + j * s, x2: x + nx * s, y2: y + j * s }));
  return g;
}

// root：黒板を入れる箱。opt = { auto, speed, onStep(i,last), onEnd(), onNextProblem }（つぎの問が ないときは onNextProblem なし）
export function createChalkPlayer(root, scene, opt = {}) {
  const steps = scene.steps, last = steps.length - 1;
  root.innerHTML = "";
  root.classList.add("ck");
  const board = H("div", "ck-board");
  const eqCol = H("div", "ck-eq"), eqIn = H("div", "ck-eqin"), ans = H("div", "ck-ans");
  ans.hidden = true;
  eqCol.appendChild(eqIn); eqCol.appendChild(ans);
  const figCol = H("div", "ck-fig");
  const svg = S("svg", { viewBox: scene.view.join(" "), role: "img", "aria-label": scene.title, preserveAspectRatio: "xMidYMid meet" });
  svg.appendChild(S("defs", {}, [S("pattern", { id: "hatch", width: 7, height: 7, patternUnits: "userSpaceOnUse", patternTransform: "rotate(45)" }, [S("line", { x1: 0, y1: 0, x2: 0, y2: 7, stroke: "#ff9aa8", "stroke-width": 1.6, opacity: ".8" })])]));
  const layer = S("g", {}); svg.appendChild(layer); figCol.appendChild(svg);
  board.appendChild(figCol); board.appendChild(eqCol);
  const bottom = H("div", "ck-bottom");
  const cap = H("div", "ck-cap"); cap.innerHTML = '<span class="ck-tag">🦉 ホー先生</span><div class="ck-capin"></div>';
  const capIn = cap.querySelector(".ck-capin");
  const btns = H("div", "ck-btns");
  const bNext = H("button", "ck-next", "つぎへ ▶"), bPrev = H("button", "ck-prev", "◀ もどる");
  bNext.type = bPrev.type = "button";
  btns.appendChild(bNext); btns.appendChild(bPrev);
  bottom.appendChild(cap); bottom.appendChild(btns);
  root.appendChild(board); root.appendChild(bottom);

  let cur = -1, auto = !!opt.auto, speed = opt.speed || 1, timer = null, ended = false;

  function renderFigure(upto, animate) {
    layer.innerHTML = "";
    if (scene.grid) layer.appendChild(gridEl(scene.grid));
    const pts = new Map(), ctx = { pts, R: resolver(pts), view: scene.view };
    let live = []; const hidden = new Set();
    for (let j = 0; j <= upto; j++) {
      const st = steps[j];
      if (st.clear) live = live.filter((x) => x.base);
      (st.hide || []).forEach((id) => hidden.add(id));
      (st.add || []).forEach((el) => { live.push({ el, j, base: j === 0 || el.base }); if (el.id) hidden.delete(el.id); });
    }
    live.forEach(({ el }) => { if (el.t === "pt") pts.set(el.id, [el.x, el.y]); });
    const fresh = live.filter((x) => x.j === upto && !(x.el.id && hidden.has(x.el.id)));
    const gap = Math.min(380, fresh.length > 1 ? 2600 / (fresh.length - 1) : 380);
    let k = 0; const hl = new Set(steps[upto].hl || []);
    for (const x of live) {
      if (x.el.id && hidden.has(x.el.id)) continue;
      const isNew = x.j === upto;
      const delay = isNew ? (x.el.d != null ? x.el.d : steps[upto].together ? 0 : k++ * gap) : 0;
      const node = makeEl(x.el, ctx, { isNew, anim: animate && isNew, delay, base: x.base || x.j === 0 });
      if (x.el.id && hl.has(x.el.id)) node.classList.add("pulse");
      layer.appendChild(node);
    }
  }
  function renderBoard(upto, animate) {
    eqIn.innerHTML = "";
    let from = 0;
    for (let j = 0; j <= upto; j++) if (steps[j].eqClear) from = j;
    let n = 0;
    for (let j = from; j <= upto; j++) for (const raw of steps[j].eq || []) {
      const line = typeof raw === "string" ? raw : raw.s;
      let cls = "ck-ln", html;
      if (line.startsWith("## ")) { cls += " hd"; html = fmt(line.slice(3)); }
      else if (line.startsWith("=> ")) { cls += " fin"; html = fmt(line.slice(3)); }
      else if (line.startsWith("// ")) { cls += " note"; html = fmt(line.slice(3)); }
      else html = fmt(line);
      const e = H("div", cls, html);
      if (animate && j === upto) { e.classList.add("in"); e.style.animationDelay = `${250 + n++ * 380}ms`; }
      eqIn.appendChild(e);
    }
    eqCol.classList.toggle("empty", !eqIn.childNodes.length);
    board.classList.toggle("noeq", !eqIn.childNodes.length);
  }
  function show(i, animate = true) {
    i = Math.max(0, Math.min(last, i)); cur = i;
    try { renderFigure(i, animate); } catch (err) { layer.innerHTML = ""; capIn.textContent = "（図の表示でエラー）" + err.message; throw err; }
    renderBoard(i, animate);
    capIn.innerHTML = fmt(steps[i].cap || ""); capIn.classList.remove("in"); void capIn.offsetWidth; if (animate) capIn.classList.add("in");
    const finAt = steps.findIndex((s) => s.fin), showAns = i >= (finAt >= 0 ? finAt : last);
    ans.hidden = !showAns; if (showAns) ans.innerHTML = `<span class="lbl">答え</span><span class="tx">${fmt(scene.answer)}</span>`;
    requestAnimationFrame(() => { eqCol.scrollTop = eqCol.scrollHeight; });
    bPrev.disabled = i === 0;
    bNext.textContent = i < last ? "つぎへ ▶" : opt.onNextProblem ? "つぎの問へ ▶" : "おしまい";
    bNext.disabled = i === last && !opt.onNextProblem;
    root.classList.toggle("at-end", i === last);
    if (i === last && !ended) { ended = true; opt.onEnd && opt.onEnd(); }
    opt.onStep && opt.onStep(i, last);
    schedule();
    return i;
  }
  function schedule() {
    clearTimeout(timer);
    if (!auto || cur >= last) return;
    timer = setTimeout(() => show(cur + 1, true), stepDur(steps[cur]) / speed);
  }
  const next = () => { if (cur < last) show(cur + 1, true); else if (opt.onNextProblem) opt.onNextProblem(); };
  const prev = () => { if (cur > 0) show(cur - 1, true); };
  bNext.onclick = next; bPrev.onclick = prev;
  board.addEventListener("click", (e) => { if (e.target.closest("a,button")) return; if (cur < last) next(); });

  show(0, true);
  return {
    show, next, prev,
    setAuto(v) { auto = !!v; schedule(); }, get auto() { return auto; },
    setSpeed(v) { speed = v; schedule(); }, get speed() { return speed; },
    restart() { ended = false; show(0, true); },
    get index() { return cur; }, get count() { return steps.length; },
    get playing() { return auto && cur < last; },
    destroy() { clearTimeout(timer); root.innerHTML = ""; root.classList.remove("ck", "at-end"); },
  };
}
