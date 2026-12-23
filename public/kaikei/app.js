// 画面の部分。写真を縮めて窓口に送り、返ってきた内容を一覧にして、学校の .xls に書き込む。
import {
  buildSheets, sheetFields, excelCells, placeTexts, tooLong, formId, receiptTotal, sumItems, mokuText, reiwa, comma,
  SHEET_NAMES, schoolName,
} from "./form.js";
import { fillXls, openXls, findSheet } from "./xls.js";

const DEFAULT_ENDPOINT = "https://xisijxspafqhspgexfty.supabase.co/functions/v1/kaikei-receipt";
const SETTINGS_KEY = "kaikei-settings-v1";
const LIST_KEY = "kaikei-receipts-v1";
const EDITS_KEY = "kaikei-edits-v1";
const MAX_SIDE = 2400; // 送る写真の長い辺（px）
const AT_ONCE = 3; // 同時に読み取る枚数

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* 保存できなくても使える */ }
}

const DEFAULTS = {
  school: "h", fund: "bukatsu", payment: "", payer: "", printPayNote: false, club: "",
  lineMode: "items", grouping: "together", pass: "", endpoint: DEFAULT_ENDPOINT,
  // 項・目は費目ごとに覚える
  bukatsu_kou: "", bukatsu_moku: "", seitokai_kou: "体育部費", seitokai_moku: "",
};
const settings = { ...DEFAULTS, ...load(SETTINGS_KEY, {}) };
// 申請日だけは毎回きょうから
let date = today();

/** 読み取り中に閉じた分は写真が残っていないので、撮り直しにする */
const receipts = load(LIST_KEY, []).map((r) =>
  r.status === "reading" || r.status === "waiting" ? { ...r, status: "error", error: "読み取りの途中で閉じました。もう一度撮ってください" } : r);
const photos = new Map(); // id → 送る写真（このページを開いている間だけ）

const persist = () => save(LIST_KEY, receipts);
const edits = load(EDITS_KEY, {}); // 伺いごとに、画面で直した欄
const settingKey = (key) => (key === "kou" || key === "moku" ? `${settings.fund}_${key}` : key);
const info = () => ({
  school: settings.school, fund: settings.fund, date, club: settings.club,
  kou: settings[`${settings.fund}_kou`], moku: settings[`${settings.fund}_moku`],
  payment: settings.payment, payer: settings.payer, printPayNote: settings.printPayNote,
});
const ready = () => receipts.filter((r) => r.status === "done" && r.include);

function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k.startsWith("on")) node.addEventListener(k.slice(2), v);
    else if (v !== false && v != null) node.setAttribute(k, v === true ? "" : v);
  }
  node.append(...children.filter((c) => c !== null && c !== false && c !== undefined));
  return node;
}

// ---------------- 設定 ----------------

function showSettings() {
  for (const seg of $$(".seg")) {
    for (const b of $$("button", seg)) b.setAttribute("aria-pressed", String(settings[seg.dataset.key] === b.dataset.value));
  }
  for (const input of $$("[data-key]:not(.seg)")) {
    const value = settings[settingKey(input.dataset.key)];
    if (input.type === "checkbox") input.checked = !!value;
    else if (document.activeElement !== input) input.value = value;
  }
  const seitokai = settings.fund === "seitokai";
  $("#kou-list").replaceChildren(...(seitokai ? ["総務費", "文化部費", "体育部費", "施設備品充実費"] : [])
    .map((v) => el("option", { value: v })));
  $("#moku-hint").textContent = seitokai
    ? `目は空欄なら「${mokuText({ ...info(), moku: "" }) || "中高の別＋部活動名"}」と書きます。`
    : "項・目は、予算書を確かめて入れてください。";
}

function change(key, value) {
  settings[settingKey(key)] = value;
  save(SETTINGS_KEY, settings);
  showSettings();
  renderPages();
}

for (const seg of $$(".seg")) {
  seg.addEventListener("click", (e) => {
    const b = e.target.closest("button");
    if (b) change(seg.dataset.key, b.dataset.value);
  });
}
for (const input of $$("[data-key]:not(.seg)")) {
  input.addEventListener("input", () => change(input.dataset.key, input.type === "checkbox" ? input.checked : input.value));
}
$("#date").value = date;
$("#date").addEventListener("input", (e) => { date = e.target.value; renderPages(); });

// ---------------- 写真の読み取り ----------------

async function shrink(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  const draw = (max, quality) => {
    const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    const canvas = el("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", quality);
  };
  const result = { image: draw(MAX_SIDE, 0.85).split(",")[1], thumb: draw(128, 0.7) };
  bitmap.close();
  return result;
}

const blank = (extra) => ({
  id: crypto.randomUUID(), status: "done", include: true, open: false, date: "", payee: "",
  items: [], total: 0, tax_mode: "unknown", summary: "", confidence: "high", notes: "", thumb: "", ...extra,
});

async function addFiles(files) {
  for (const file of files) {
    const entry = blank({ status: "waiting" });
    receipts.push(entry);
    try {
      const { image, thumb } = await shrink(file);
      entry.thumb = thumb;
      photos.set(entry.id, image);
    } catch {
      entry.status = "error";
      entry.error = "この写真は開けませんでした（JPEG か PNG にしてください）";
    }
    renderList();
    pump();
  }
}

let reading = 0;
function pump() {
  while (reading < AT_ONCE) {
    const entry = receipts.find((r) => r.status === "waiting" && photos.has(r.id));
    if (!entry) break;
    reading++;
    entry.status = "reading";
    readOne(entry).finally(() => { reading--; pump(); });
  }
  renderList();
}

async function readOne(entry) {
  try {
    if (!settings.pass) {
      $("#connect").open = true;
      throw new Error("下の「読み取りの接続設定」に合言葉を入れてから、もう一度読み取ってください");
    }
    const res = await fetch(settings.endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ pass: settings.pass, image: photos.get(entry.id), media_type: "image/jpeg" }),
    }).catch(() => { throw new Error("窓口につながりません。電波と窓口のURLを確かめてください"); });
    const data = await res.json().catch(() => ({}));
    if (res.status === 404) throw new Error("窓口がまだ公開されていません（kaikei-receipt 関数のデプロイが必要です）");
    if (!res.ok) throw new Error(data.error || `読み取りに失敗しました（${res.status}）`);
    if (!data.receipts?.length) throw new Error("レシートが見つかりませんでした。明るい所で全体を撮ってください");
    const at = receipts.indexOf(entry);
    if (at < 0) return; // 読み取り中に消された
    // 1枚の写真に複数枚写っていたら、行を分ける
    const found = data.receipts.map((r, i) => ({
      ...blank({}), ...r, id: i === 0 ? entry.id : crypto.randomUUID(), thumb: entry.thumb,
    }));
    receipts.splice(at, 1, ...found);
    photos.delete(entry.id);
  } catch (e) {
    entry.status = "error";
    entry.error = e.message;
  }
  persist();
  renderList();
  renderPages();
}

for (const id of ["#camera", "#album"]) {
  $(id).addEventListener("change", (e) => {
    addFiles([...e.target.files]);
    e.target.value = "";
  });
}
$("#manual").addEventListener("click", () => {
  receipts.push(blank({ open: true, items: [{ name: "", unit_price: 0, qty: 1, amount: 0 }] }));
  persist();
  renderList();
});
$("#clear").addEventListener("click", () => {
  if (!receipts.length || !confirm("一覧のレシートを全部消しますか？")) return;
  receipts.length = 0;
  photos.clear();
  for (const key of Object.keys(edits)) delete edits[key];
  save(EDITS_KEY, edits);
  persist();
  renderList();
  renderPages();
});

// ---------------- 一覧 ----------------

function warnings(r) {
  const list = [];
  if (r.confidence === "low") list.push("読み取りに自信がありません。原本と見くらべてください");
  if (!(receiptTotal(r) > 0)) list.push("合計が 0 円です。金額を入れてください");
  const diff = receiptTotal(r) - sumItems(r);
  if (r.items.length && diff !== 0 && r.tax_mode !== "excluded") {
    list.push(`品目の足し算と合計が ${comma(diff)} 円ちがいます（差額の行が入ります）`);
  }
  if (r.notes) list.push(r.notes);
  if (r.date && receipts.some((o) => o !== r && o.status === "done" && o.date === r.date && o.payee === r.payee && receiptTotal(o) === receiptTotal(r))) {
    list.push("同じレシートが2回入っているかもしれません");
  }
  return list;
}

const num = (v) => (v === "" ? 0 : Number(v));

function editor(r, refresh) {
  const field = (label, key, type = "text") => el("label", {}, label, el("input", {
    type, value: r[key] || "", oninput: (e) => { r[key] = type === "number" ? num(e.target.value) : e.target.value; refresh(); },
  }));
  const items = r.items.map((item) => {
    const input = (key, type, label) => el("input", {
      type, value: item[key] ?? "", "aria-label": label, inputmode: type === "number" ? "decimal" : null,
      oninput: (e) => {
        const before = sumItems(r);
        item[key] = type === "number" ? num(e.target.value) : e.target.value;
        // 数量や単価を直したら金額も計算し直し、合計も変わった分だけ動かす（外税の分は残す）
        if (key === "qty" || key === "unit_price") {
          item.amount = Math.round(item.qty * item.unit_price);
          e.target.parentElement.querySelector('[aria-label="金額"]').value = item.amount;
        }
        if (type === "number") {
          r.total = (Number(r.total) || 0) + sumItems(r) - before;
          e.target.closest(".receipt").querySelector("[data-total]").value = r.total;
        }
        refresh();
      },
    });
    return el("div", { class: "item" },
      input("name", "text", "品名"), input("qty", "number", "数量"), input("unit_price", "number", "単価"), input("amount", "number", "金額"),
      el("button", { type: "button", "aria-label": "この行を消す", onclick: () => {
        const before = sumItems(r);
        r.items.splice(r.items.indexOf(item), 1);
        r.total = (Number(r.total) || 0) + sumItems(r) - before;
        persist(); redraw(r); renderPages();
      } }, "×"));
  });
  const total = el("label", {}, "支払った合計（税込）", el("input", {
    type: "number", value: r.total, "data-total": true, oninput: (e) => { r.total = num(e.target.value); refresh(); },
  }));
  return el("div", {},
    el("div", { class: "item cols" }, el("span", {}, "品名"), el("span", {}, "数量"), el("span", {}, "単価"), el("span", {}, "金額"), el("span")),
    ...items,
    el("div", { class: "row-actions" }, el("button", { type: "button", class: "btn", onclick: () => {
      r.items.push({ name: "", unit_price: 0, qty: 1, amount: 0 });
      persist(); redraw(r);
    } }, "＋行を足す")),
    total,
    field("ただし書き（○○ として）", "summary"),
    el("div", { class: "two" }, field("店名", "payee"), field("日付", "date", "date")));
}

function card(r) {
  const remove = el("button", { type: "button", class: "btn", onclick: () => {
    receipts.splice(receipts.indexOf(r), 1);
    photos.delete(r.id);
    persist(); renderList(); renderPages();
  } }, "消す");
  const img = r.thumb ? el("img", { src: r.thumb, alt: "" }) : null;

  if (r.status !== "done") {
    const retry = r.status === "error" && photos.has(r.id)
      ? el("button", { type: "button", class: "btn", onclick: () => { r.status = "waiting"; pump(); } }, "もう一度読み取る") : null;
    return el("li", { class: "receipt" },
      el("div", { class: "head" }, img, el("div", { class: "title" }, el("b", {}, r.status === "error" ? "読み取れませんでした" : "読み取り中…"))),
      r.error && r.status === "error" ? el("p", { class: "error" }, r.error) : null,
      el("div", { class: "row-actions" }, retry, remove));
  }

  const title = el("b");
  const sub = el("small");
  const money = el("span", { class: "money" });
  const warnBox = el("div");
  const update = () => {
    title.textContent = r.summary || r.items[0]?.name || "（内容なし）";
    sub.textContent = [r.payee, r.date].filter(Boolean).join("・");
    money.textContent = `${comma(receiptTotal(r))}円`;
    warnBox.replaceChildren(...warnings(r).map((w) => el("p", { class: "warn" }, `⚠ ${w}`)));
  };
  update();

  const node = el("li", { class: r.include ? "receipt" : "receipt off" },
    el("div", { class: "head" },
      el("input", { type: "checkbox", "aria-label": "申請に入れる", checked: r.include, onchange: (e) => {
        r.include = e.target.checked; persist(); redraw(r); renderPages();
      } }),
      img, el("div", { class: "title" }, title, sub), money),
    warnBox);
  const details = el("details", { open: r.open },
    el("summary", {}, "中身を確かめる・直す"),
    editor(r, () => { update(); persist(); renderPages(); }),
    el("div", { class: "row-actions" }, remove));
  details.addEventListener("toggle", () => { r.open = details.open; });
  node.append(details);
  return node;
}

// 読み取り済みの札は作り直さない（ほかの写真が読み終わっても、入力中の欄がそのまま残る）
const cards = new WeakMap();
function renderList() {
  const list = $("#list");
  const wanted = receipts.map((r) => {
    if (r.status !== "done") return card(r);
    if (!cards.has(r)) cards.set(r, card(r));
    return cards.get(r);
  });
  for (const node of [...list.children]) if (!wanted.includes(node)) node.remove();
  wanted.forEach((node, i) => { if (list.children[i] !== node) list.insertBefore(node, list.children[i] ?? null); });
  $("#empty").hidden = receipts.length > 0;
}
function redraw(r) {
  cards.delete(r);
  renderList();
}

// ---------------- 学校の様式（端末の中だけに保存） ----------------

const FUNDS = { bukatsu: "部活動振興費", seitokai: "生徒会費" };
const templates = {}; // fund → { name, data: ArrayBuffer }

function db() {
  return new Promise((resolve, reject) => {
    const open = indexedDB.open("kaikei", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("templates");
    open.onsuccess = () => resolve(open.result);
    open.onerror = () => reject(open.error);
  });
}
async function storeTemplate(fund, value) {
  const store = (await db()).transaction("templates", "readwrite").objectStore("templates");
  store.put(value, fund);
}
async function loadTemplates() {
  try {
    const store = (await db()).transaction("templates").objectStore("templates");
    await Promise.all(Object.keys(FUNDS).map((fund) => new Promise((resolve) => {
      const get = store.get(fund);
      get.onsuccess = () => { if (get.result) templates[fund] = get.result; resolve(); };
      get.onerror = resolve;
    })));
  } catch { /* 保存できない設定のブラウザでは、毎回読み込む */ }
}

/** シートの名前で、どちらの様式かを見分ける */
function whichFund(book) {
  return Object.keys(FUNDS).find((fund) => Object.values(SHEET_NAMES[fund]).every((name) => findSheet(book, name) >= 0));
}

$("#template").addEventListener("change", async (e) => {
  const problems = [];
  for (const file of [...e.target.files]) {
    try {
      const data = await file.arrayBuffer();
      const fund = whichFund(openXls(new Uint8Array(data), CFB));
      if (!fund) throw new Error("支出伺の様式ではないようです");
      templates[fund] = { name: file.name, data };
      storeTemplate(fund, templates[fund]).catch(() => {});
    } catch (error) {
      problems.push(`${file.name}：${error.message}`);
    }
  }
  e.target.value = "";
  renderPages();
  if (problems.length) alert(problems.join("\n"));
});

function showTemplates() {
  $("#template-state").textContent = Object.entries(FUNDS)
    .map(([fund, label]) => `${templates[fund] ? "✓" : "未"} ${label}`).join("　") +
    (Object.keys(templates).length < 2 ? "（最初の1回だけ。2つまとめて選べます）" : "（この端末に保存済み）");
}

// ---------------- 支出伺 ----------------

const SVG = "http://www.w3.org/2000/svg";

function drawSample(svg, fields, data) {
  svg.replaceChildren(...placeTexts(fields, data).map((t) => {
    const text = document.createElementNS(SVG, "text");
    for (const [k, v] of Object.entries({ x: t.x, y: t.y, "font-size": t.size, "text-anchor": t.anchor, "dominant-baseline": "central" })) {
      text.setAttribute(k, v);
    }
    text.textContent = t.text;
    return text;
  }));
}

function excelFile(sheet, data, sheetEdits, number) {
  const template = templates[data.fund];
  const { file } = fillXls(new Uint8Array(template.data), CFB, {
    sheet: SHEET_NAMES[data.fund][data.school],
    cells: excelCells(sheetFields(sheet, data, sheetEdits), data),
  });
  const name = `支出伺_${FUNDS[data.fund]}_${schoolName(data.school)}_${data.date}_${number}.xls`;
  return new File([file], name, { type: "application/vnd.ms-excel" });
}

function download(file) {
  const url = URL.createObjectURL(file);
  const a = el("a", { href: url, download: file.name });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function sheetNode(sheet, number) {
  const data = info();
  const key = [data.fund, settings.lineMode, ...sheet.receipts.map((r) => r.id)].join("|");
  const sheetEdits = edits[key] ?? {};
  const fields = sheetFields(sheet, data, sheetEdits);

  const svg = document.createElementNS(SVG, "svg");
  svg.setAttribute("viewBox", "0 0 595.304 841.89");
  drawSample(svg, fields, data);

  const warning = el("p", { class: "warn" });
  const showWarning = (list) => {
    const long = list.filter((f) => tooLong(f)).map((f) => f.label);
    warning.textContent = long.length ? `⚠ 欄からはみ出しそうです：${long.join("、")}` : "";
  };
  showWarning(fields);

  let totalInput;
  const inputs = fields.map((field) => {
    const input = el("input", { type: "text", value: field.value });
    input.addEventListener("input", () => {
      sheetEdits[field.key] = input.value;
      edits[key] = sheetEdits;
      save(EDITS_KEY, edits);
      const next = sheetFields(sheet, data, sheetEdits);
      drawSample(svg, next, data);
      showWarning(next);
      // 行の金額を直すと合計も変わる
      if (!("total" in sheetEdits)) totalInput.value = next.find((f) => f.key === "total").value;
    });
    if (field.key === "total") totalInput = input;
    const long = field.key === "tadashi" || field.key.endsWith(".name");
    return el("label", { class: long ? "long" : null }, field.label, input);
  });

  const make = (then) => () => {
    if (!templates[data.fund]) return alert(`先に「学校の様式（.xls）を読み込む」で、${FUNDS[data.fund]}の様式を選んでください`);
    if (!reiwa(data.date)) return alert("申請日を入れてください");
    try {
      then(excelFile(sheet, data, sheetEdits, number));
    } catch (error) {
      alert(`書き出せませんでした：${error.message}`);
    }
  };
  const canShare = !!navigator.canShare?.({ files: [new File([""], "a.xls", { type: "application/vnd.ms-excel" })] });

  return el("section", { class: "sheet" },
    el("h3", {}, `${number}枚目　${comma(sheet.total)}円`),
    el("div", { class: "actions" },
      el("button", { type: "button", class: "btn primary save", onclick: make(download) }, "Excel を保存"),
      canShare ? el("button", { type: "button", class: "btn", onclick: make((file) => navigator.share({ files: [file] }).catch(() => {})) }, "共有する") : null,
    ),
    warning,
    el("details", {},
      el("summary", {}, "書き込む文字を直す（微調整）"),
      el("div", { class: "fields" }, ...inputs),
      el("div", { class: "row-actions" }, el("button", { type: "button", class: "btn", onclick: () => {
        delete edits[key];
        save(EDITS_KEY, edits);
        renderPages();
      } }, "直す前に戻す"))),
    el("p", { class: "sample" }, "下は確認用の見本です（字の形は本物と少し違います。Excel は学校の様式そのままです）"),
    el("div", { class: "page" }, el("img", { src: `./forms/${formId(data.fund, data.school)}.svg`, alt: "支出伺の見本" }), svg));
}

function renderPages() {
  const sheets = buildSheets(ready(), settings);
  $("#pages").replaceChildren(...sheets.map((sheet, i) => sheetNode(sheet, i + 1)));

  const total = sheets.reduce((s, x) => s + x.total, 0);
  const waiting = receipts.filter((r) => r.status === "waiting" || r.status === "reading").length;
  $("#summary").textContent = waiting ? `読み取り中が ${waiting} 件あります…`
    : sheets.length ? `${sheets.length}枚・合計 ${comma(total)}円（下で確かめて保存）` : "レシートを入れると、下に伺いができます。";
  $("#pencil").hidden = !settings.payment || settings.printPayNote;
  showTemplates();
}

showSettings();
renderList();
loadTemplates().then(renderPages);
