// 支出伺の中身を組み立てる部分。画面には触らないので、node でそのまま試せる。
// Excel のセル番地は学校の .xls に、座標は見本の forms/*.svg（A4＝595.3×841.9pt）に合わせてある。

export const ROWS_PER_PAGE = 6;

const yen = (n) => Math.round(Number(n) || 0);
export const comma = (n) => yen(n).toLocaleString("ja-JP");

// ---------------- レシート → 明細の行 ----------------

/** レシートの合計。合計が読めなかったときは明細の足し算 */
export function receiptTotal(r) {
  const total = yen(r.total);
  return total > 0 ? total : sumItems(r);
}
export const sumItems = (r) => (r.items || []).reduce((s, i) => s + yen(i.amount), 0);

/** 合計と明細の差（外税・値引き・読み落とし）。行を足して合計に合わせる */
function adjustmentRow(r) {
  const items = r.items || [];
  const diff = receiptTotal(r) - sumItems(r);
  if (!items.length || diff === 0) return null;
  const name = diff < 0 ? "値引き" : r.tax_mode === "excluded" ? "消費税" : "その他（差額）";
  return { name, price: "", qty: "", amount: diff };
}

/** 1枚のレシートを1行にまとめた形 */
function summaryRow(r) {
  const items = r.items || [];
  const first = items[0]?.name || r.summary || r.payee || "購入品";
  const name = items.length > 1 ? `${first} ほか${items.length - 1}点` : first;
  const single = items.length === 1 && yen(items[0].amount) === receiptTotal(r);
  return {
    name,
    price: single ? items[0].unit_price : "",
    qty: single ? items[0].qty : "",
    amount: receiptTotal(r),
  };
}

/** 1枚のレシートの明細の行。6行に入らないときは1行にまとめる */
export function receiptRows(r, mode) {
  if (mode === "receipt") return [summaryRow(r)];
  const rows = (r.items || []).map((i) => ({
    name: i.name, price: i.unit_price, qty: i.qty, amount: yen(i.amount),
  }));
  const adj = adjustmentRow(r);
  if (adj) rows.push(adj);
  if (!rows.length || rows.length > ROWS_PER_PAGE) return [summaryRow(r)];
  return rows;
}

/**
 * 伺いの束を作る。1枚のレシートが2つの伺いにまたがらないように詰めるので、
 * どの伺いも「金額＝その伺いに付けるレシートの合計」になる。
 */
export function buildSheets(receipts, { lineMode = "items", grouping = "together" } = {}) {
  const sheets = [];
  let current = null;
  for (const r of receipts) {
    if (receiptTotal(r) <= 0) continue;
    const rows = receiptRows(r, lineMode);
    if (!current || grouping === "each" || current.rows.length + rows.length > ROWS_PER_PAGE) {
      current = { rows: [], receipts: [] };
      sheets.push(current);
    }
    current.rows.push(...rows);
    current.receipts.push(r);
  }
  for (const s of sheets) {
    s.total = s.receipts.reduce((sum, r) => sum + receiptTotal(r), 0);
    s.tadashi = tadashigaki(s.receipts);
  }
  return sheets;
}

/** ただし書き。「テーピング代・ボール代」のように、長ければ「〜ほか」 */
export function tadashigaki(receipts) {
  const words = [...new Set(
    [...receipts].sort((a, b) => receiptTotal(b) - receiptTotal(a))
      .map((r) => (r.summary || "").trim()).filter(Boolean),
  )];
  if (!words.length) return "";
  const joined = words.join("・");
  return joined.length <= 15 ? joined : `${words[0]}ほか`;
}

// ---------------- 日付 ----------------

/** "2026-12-22" → { year: 令和8, fiscal: 令和8年度, month: 12, day: 22 } */
export function reiwa(dateText) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateText || "");
  if (!m) return null;
  const [y, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  return { year: y - 2018, fiscal: (month >= 4 ? y : y - 1) - 2018, month, day };
}

// ---------------- 紙の上の位置 ----------------

const range = (start, end, n) => Array.from({ length: n + 1 }, (_, i) => start + ((end - start) * i) / n);

const BUKATSU = {
  fiscal: { x: 124.5, y: 108, size: 10.5 },
  club: { x1: 168, x2: 296, y: 218.3, size: 12 },
  kou: { x1: 113, x2: 164, y: 239, size: 10.5 },
  moku: { x1: 193, x2: 322, y: 239, size: 10.5 },
  date: { y: 219, year: 425.7, month: 461.5, day: 497, size: 10.5 },
  digits: { edges: range(217.9, 430.4, 8), y: 297, size: 20 },
  tadashi: { x1: 180, x2: 428, y: 342.5, size: 12.5 },
  rows: [409.0, 433.3, 457.6, 481.9, 506.1, 530.4, 554.2],
  cols: { name: [58.5, 164.7], price: [164.7, 217.9], qty: [217.9, 271.0], amount: [271.0, 403.8], note: [403.8, 536.7] },
  totalRow: { y: 567.5 },
};

const SEITOKAI = {
  kou: { x1: 96, x2: 186, y: 191.3, size: 11 },
  moku: { x1: 225, x2: 314, y: 191.3, size: 10.5 },
  digits: { edges: range(168.6, 462.8, 8), y: 259, size: 20 },
  tadashi: { x1: 172, x2: 422, y: 312, size: 12.5 },
  rows: [391.0, 418.1, 445.1, 472.2, 499.3, 526.3, 553.4],
  cols: { name: [76.7, 223.7], qty: [223.7, 260.5], price: [260.5, 297.3], amount: [297.3, 444.4], note: [444.4, 517.9] },
  signer: { x1: 356, x2: 496, y: 668, size: 12 },
};

export const LAYOUTS = {
  "bukatsu-h": BUKATSU,
  "bukatsu-j": BUKATSU,
  "seitokai-h": { ...SEITOKAI, fiscal: { x: 141, y: 107.5, size: 9 }, date: { y: 226, year: 427.5, month: 457, day: 488, size: 10 } },
  "seitokai-j": { ...SEITOKAI, fiscal: { x: 141, y: 107.5, size: 10.5 }, date: { y: 226, year: 422.5, month: 458.5, day: 494.5, size: 10 } },
};

export const formId = (fund, school) => `${fund}-${school}`;
export const schoolName = (school) => (school === "j" ? "中学" : "高校");

// ---------------- Excel のどのセルに入れるか ----------------

export const SHEET_NAMES = {
  bukatsu: { h: "一般支出伺(高校)", j: "一般支出伺(中学)" },
  seitokai: { h: "支出伺（高校）", j: "支出伺（中学校）" },
};

const CELLS = {
  bukatsu: {
    fiscal: "B2", date: "M9", club: "E9", kou: "C10", moku: "F10", tadashi: "F16", total: "I26", signer: null,
    digits: ["G14", "H14", "I14", "J14", "K14", "L14", "M14", "N14"],
    rows: [20, 21, 22, 23, 24, 25], cols: { name: "A", price: "E", qty: "G", amount: "I", note: "N" },
  },
  seitokai: {
    fiscal: "C2", date: "S11", club: null, kou: "C8", moku: "J8", tadashi: "G17", total: null, signer: "Q36",
    digits: ["G13", "I13", "K13", "M13", "O13", "Q13", "S13", "U13"],
    rows: [23, 24, 25, 26, 27, 28], cols: { name: "B", qty: "J", price: "L", amount: "N", note: "V" },
  },
};

// 1つの欄に入る目安（全角の字数）。Excel で「縮小して全体を表示」になっている欄は 0（気にしない）
const LIMITS = {
  bukatsu: { club: 11, kou: 4, moku: 11, tadashi: 17, name: 9, note: 11, signer: 0 },
  seitokai: { club: 0, kou: 0, moku: 0, tadashi: 15, name: 13, note: 6, signer: 8 },
};

/** 生徒会費の「目」には、部活動名と中高の別を書く */
export function mokuText({ fund, school, moku, club }) {
  if (fund !== "seitokai") return moku || "";
  if (moku) return moku;
  return club ? `${schoolName(school)} ${withBu(club)}` : "";
}
const withBu = (club) => (club.endsWith("部") ? club : `${club}部`);

/** 文字の幅の目安（全角1、半角0.55） */
export const textWidth = (text) => [...String(text)].reduce((w, c) => w + (c.charCodeAt(0) < 0x2000 ? 0.55 : 1), 0);

/** "￥1,234" のような書き方でも数にする。数でなければ null */
export function toNumber(text) {
  const t = String(text ?? "").normalize("NFKC").replace(/[,¥￥円\s]/g, "");
  return /^-?\d+(\.\d+)?$/.test(t) ? Number(t) : null;
}

/**
 * 1枚の伺いに書き込む欄の一覧。画面で直した内容（edits）があれば、そちらを使う。
 * 各要素 { key, label, value（文字）, limit }
 */
export function sheetFields(sheet, info, edits = {}) {
  const limits = LIMITS[info.fund];
  const fields = [];
  const add = (key, label, value, limit = 0) => {
    const field = { key, label, value: String(edits[key] ?? value ?? ""), limit };
    fields.push(field);
    return field;
  };
  if (info.fund === "bukatsu") add("club", "部活動名（「部」の前）", (info.club || "").replace(/部$/, ""), limits.club);
  add("kou", "項", info.kou, limits.kou);
  add("moku", "目", mokuText(info), limits.moku);
  add("tadashi", "ただし（○○ として）", sheet.tadashi, limits.tadashi);

  const payer = (info.payer || "").trim();
  const payNote = !info.printPayNote ? ""
    : info.payment === "advance" && payer ? `${payer} 立替`
    : info.payment === "transfer" ? "振り込みお願いします" : "";

  let sum = 0;
  for (let i = 0; i < ROWS_PER_PAGE; i++) {
    const row = sheet.rows[i] ?? {};
    const n = `${i + 1}行目`;
    const money = (v) => (v === "" || v == null ? "" : comma(v));
    add(`row${i}.name`, `${n} 品目`, row.name, limits.name);
    add(`row${i}.qty`, `${n} 数量`, row.qty);
    add(`row${i}.price`, `${n} 単価`, money(row.price));
    sum += toNumber(add(`row${i}.amount`, `${n} 金額`, money(row.amount)).value) ?? 0;
    add(`row${i}.note`, `${n} ${info.fund === "seitokai" ? "摘要" : "備考"}`, i === 0 ? payNote : "", limits.note);
  }
  // 合計は、直した後の行の足し算に合わせる
  add("total", "金額（合計）", comma(sum));
  if (info.fund === "seitokai") add("signer", "領収証の氏名", info.printPayNote && info.payment === "advance" ? payer : "", limits.signer);
  return fields;
}

export const tooLong = (field) => field.limit > 0 && textWidth(field.value) > field.limit + 0.2;

/** 金額のマス：右づめで1マス1字。先頭の左のマスに ￥ */
export function digitCells(total, count = 8) {
  const n = toNumber(total);
  if (n === null || n <= 0) return Array(count).fill("");
  const digits = String(Math.round(n));
  const chars = digits.length < count ? ["￥", ...digits] : [...digits.slice(-count)];
  return [...Array(count - chars.length).fill(""), ...chars];
}

const rowParts = ["name", "qty", "price", "amount", "note"];

/** Excel に書き込む [{ ref, value }] */
export function excelCells(fields, info) {
  const map = CELLS[info.fund];
  const get = Object.fromEntries(fields.map((f) => [f.key, f.value.trim()]));
  const cells = [];
  const put = (ref, value) => { if (ref && value !== "" && value !== undefined) cells.push({ ref, value }); };
  const numeric = (text) => toNumber(text) ?? text;
  // 数量・単価の欄は「1,234」の表示なので、小数は文字のまま入れる（丸めて見えないように）
  const whole = (text) => { const n = toNumber(text); return n !== null && Number.isInteger(n) ? n : text; };

  const d = reiwa(info.date);
  if (d) {
    put(map.fiscal, `令和　${d.fiscal}　年度`);
    put(map.date, `令和　${d.year}　年　${d.month}　月　${d.day}　日`);
  }
  if (map.club && get.club) {
    // 元は全角空白11字＋「部」の中央ぞろえ。同じ12字にすると「部」の位置が動かない
    const space = Math.max(0, 11 - Math.round(textWidth(get.club)));
    const left = Math.floor(space / 2);
    put(map.club, `${"　".repeat(left)}${get.club}${"　".repeat(space - left)}部`);
  }
  put(map.kou, get.kou);
  put(map.moku, get.moku);
  put(map.tadashi, get.tadashi);
  digitCells(get.total, map.digits.length).forEach((c, i) => put(map.digits[i], c));
  map.rows.forEach((excelRow, i) => {
    for (const part of rowParts) {
      const text = get[`row${i}.${part}`];
      const value = part === "name" || part === "note" ? text : part === "amount" ? numeric(text) : whole(text);
      put(`${map.cols[part]}${excelRow}`, value);
    }
  });
  if (map.total && toNumber(get.total) > 0) put(map.total, toNumber(get.total));
  put(map.signer, get.signer);
  return cells;
}

/**
 * 画面の見本（SVG）に重ねる文字。
 * 各要素 { text, x, y, size, anchor }。欄を超える長さは縮めて見せる。
 */
export function placeTexts(fields, info) {
  const L = LAYOUTS[formId(info.fund, info.school)];
  const get = Object.fromEntries(fields.map((f) => [f.key, f.value]));
  const out = [];
  const put = (text, x, y, size, anchor = "middle", width = 0) => {
    const t = String(text ?? "").trim();
    if (!t) return;
    const fit = width && textWidth(t) * size > width ? Math.max(6, width / textWidth(t)) : size;
    out.push({ text: t, x, y, size: Math.round(fit * 10) / 10, anchor });
  };
  const inBox = (text, box) => put(text, (box.x1 + box.x2) / 2, box.y, box.size, "middle", box.x2 - box.x1);

  const d = reiwa(info.date);
  if (d) {
    put(d.fiscal, L.fiscal.x, L.fiscal.y, L.fiscal.size);
    put(d.year, L.date.year, L.date.y, L.date.size);
    put(d.month, L.date.month, L.date.y, L.date.size);
    put(d.day, L.date.day, L.date.y, L.date.size);
  }
  if (L.club) inBox(get.club, L.club);
  inBox(get.kou, L.kou);
  inBox(get.moku, L.moku);
  inBox(get.tadashi, L.tadashi);
  digitCells(get.total).forEach((c, i) => put(c, (L.digits.edges[i] + L.digits.edges[i + 1]) / 2, L.digits.y, L.digits.size));

  const center = (col) => (col[0] + col[1]) / 2;
  const width = (col) => col[1] - col[0] - 4;
  for (let i = 0; i < ROWS_PER_PAGE; i++) {
    const y = (L.rows[i] + L.rows[i + 1]) / 2;
    const { cols } = L;
    put(get[`row${i}.name`], cols.name[0] + 4, y, 10.5, "start", cols.name[1] - cols.name[0] - 8);
    put(get[`row${i}.price`], cols.price[1] - 3, y, 10, "end", width(cols.price));
    put(get[`row${i}.qty`], center(cols.qty), y, 10, "middle", width(cols.qty));
    put(get[`row${i}.amount`], cols.amount[1] - 8, y, 11, "end", width(cols.amount) - 8);
    put(get[`row${i}.note`], center(cols.note), y, 10, "middle", width(cols.note));
  }
  if (L.totalRow && toNumber(get.total) > 0) put(get.total, L.cols.amount[1] - 8, L.totalRow.y, 12, "end", width(L.cols.amount) - 8);
  if (L.signer) inBox(get.signer, L.signer);
  return out;
}
