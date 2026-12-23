// node --test kaikei/tests/
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { fillXls, openXls, findSheet } from "../../public/kaikei/xls.js";
import { buildSheets, sheetFields, excelCells, placeTexts, reiwa, mokuText, tadashigaki, receiptRows, tooLong, LAYOUTS, SHEET_NAMES } from "../../public/kaikei/form.js";

const item = (name, unit_price, qty) => ({ name, unit_price, qty, amount: Math.round(unit_price * qty) });
const receipt = (items, extra = {}) => ({
  items, total: items.reduce((s, i) => s + i.amount, 0), tax_mode: "included", summary: "テーピング代", ...extra,
});

test("外税は消費税の行で合計に合わせる", () => {
  const rows = receiptRows(receipt([item("ボール", 3000, 2)], { total: 6600, tax_mode: "excluded" }), "items");
  assert.deepEqual(rows.map((r) => [r.name, r.amount]), [["ボール", 6000], ["消費税", 600]]);
});

test("合計より明細が多ければ値引きの行", () => {
  const rows = receiptRows(receipt([item("氷", 200, 2)], { total: 380 }), "items");
  assert.equal(rows[1].name, "値引き");
  assert.equal(rows[1].amount, -20);
});

test("レシートは紙をまたがず、各紙の金額は付けるレシートの合計", () => {
  const four = (p) => receipt([1, 2, 3, 4].map((i) => item(`品${i}`, p, 1)));
  const sheets = buildSheets([four(100), four(200)]);
  assert.deepEqual(sheets.map((s) => [s.rows.length, s.total]), [[4, 400], [4, 800]]);
});

test("1枚で6行を超えるレシートは1行にまとめる", () => {
  const big = receipt([1, 2, 3, 4, 5, 6, 7].map((i) => item(`品${i}`, 100, 1)));
  const [sheet] = buildSheets([big]);
  assert.deepEqual(sheet.rows.map((r) => [r.name, r.amount]), [["品1 ほか6点", 700]]);
});

test("0円は入れない。each は1レシート1枚", () => {
  const a = receipt([item("a", 100, 1)]);
  assert.equal(buildSheets([a, a, receipt([])], { grouping: "each" }).length, 2);
});

test("令和と年度", () => {
  assert.deepEqual(reiwa("2027-03-31"), { year: 9, fiscal: 8, month: 3, day: 31 });
  assert.deepEqual(reiwa("2027-04-01"), { year: 9, fiscal: 9, month: 4, day: 1 });
  assert.equal(reiwa(""), null);
});

test("生徒会費の目は、中高の別と部活動名", () => {
  assert.equal(mokuText({ fund: "seitokai", school: "j", club: "バスケットボール" }), "中学 バスケットボール部");
  assert.equal(mokuText({ fund: "seitokai", school: "h", club: "吹奏楽部" }), "高校 吹奏楽部");
  assert.equal(mokuText({ fund: "bukatsu", school: "h", club: "吹奏楽部" }), "");
});

test("ただし書きは金額の大きい順。長ければほか", () => {
  const r = (summary, v) => receipt([item("x", v, 1)], { summary });
  assert.equal(tadashigaki([r("氷代", 100), r("ボール代", 900)]), "ボール代・氷代");
  assert.equal(tadashigaki([r("大会参加費と登録料のお支払い", 900), r("テーピングと消毒液の代金", 100)]), "大会参加費と登録料のお支払いほか");
});

const all = (info, sheet, edits) => {
  const fields = sheetFields(sheet, info, edits);
  return {
    fields, texts: placeTexts(fields, info),
    cells: Object.fromEntries(excelCells(fields, info).map((c) => [c.ref, c.value])),
  };
};

test("4つの様式すべてで、金額は右づめ、先頭に￥", () => {
  const [sheet] = buildSheets([receipt([item("x", 12345, 1)])]);
  for (const id of Object.keys(LAYOUTS)) {
    const [fund, school] = id.split("-");
    const { texts, cells } = all({ fund, school, date: "2026-12-22" }, sheet);
    const { edges, y } = LAYOUTS[id].digits;
    const digits = texts.filter((t) => t.y === y);
    assert.equal(digits.map((t) => t.text).join(""), "￥12345");
    assert.ok(digits.at(-1).x > edges.at(-2) && digits.at(-1).x < edges.at(-1));
    const refs = fund === "bukatsu" ? ["I14", "J14", "K14", "L14", "M14", "N14"] : ["K13", "M13", "O13", "Q13", "S13", "U13"];
    assert.equal(refs.map((r) => cells[r]).join(""), "￥12345");
  }
});

test("Excel のセルに入れる値", () => {
  const [sheet] = buildSheets([receipt([item("テープ", 298, 4)])]);
  const { cells } = all({ fund: "bukatsu", school: "h", date: "2026-12-22", club: "卓球部" }, sheet);
  assert.equal(cells.B2, "令和　8　年度");
  assert.equal(cells.M9, "令和　8　年　12　月　22　日");
  assert.equal(cells.E9.length, 12);
  assert.ok(cells.E9.endsWith("部") && cells.E9.trim().startsWith("卓球"));
  assert.deepEqual([cells.A20, cells.E20, cells.G20, cells.I20, cells.I26], ["テープ", 298, 4, 1192, 1192]);
});

test("小数の数量は丸めて見えないように文字で入れる", () => {
  const [sheet] = buildSheets([receipt([{ name: "灯油", unit_price: 110, qty: 30.5, amount: 3355 }])]);
  assert.equal(all({ fund: "bukatsu", school: "h", date: "2026-12-22" }, sheet).cells.G20, "30.5");
});

test("画面で直すと、Excel と見本の両方に反映し、合計も追いかける", () => {
  const [sheet] = buildSheets([receipt([item("テープ", 100, 1)])]);
  const info = { fund: "seitokai", school: "j", date: "2026-12-22" };
  const { cells, texts } = all(info, sheet, { "row0.name": "テーピング", "row0.amount": "￥1,500" });
  assert.equal(cells.B23, "テーピング");
  assert.equal(cells.N23, 1500);
  assert.equal(cells.U13 + cells.S13, "00");
  assert.ok(texts.some((t) => t.text === "￥1,500"));
});

test("長すぎる欄は知らせる", () => {
  const [sheet] = buildSheets([receipt([item("とても長い名前のテーピングテープ", 100, 1)])]);
  assert.ok(sheetFields(sheet, { fund: "bukatsu", school: "h" }).some((f) => f.key === "row0.name" && tooLong(f)));
});

test("立替の表記は、選んだときだけ印字する", () => {
  const [sheet] = buildSheets([receipt([item("x", 100, 1)])]);
  const base = { fund: "seitokai", school: "h", date: "2026-12-22", payment: "advance", payer: "佐賀" };
  assert.ok(!all(base, sheet).texts.some((t) => t.text.includes("佐賀")));
  const { cells } = all({ ...base, printPayNote: true }, sheet);
  assert.deepEqual([cells.V23, cells.Q36], ["佐賀 立替", "佐賀"]);
});

test("内蔵の様式は4つとも書き込めて、担当者名や作成者の情報が残っていない", () => {
  const read = (path) => fs.readFileSync(new URL(`../../public/kaikei/${path}`, import.meta.url));
  const CFB = new Function(`${read("vendor/cfb.min.js")};return CFB;`)();
  const [sheet] = buildSheets([receipt([item("テープ", 298, 4)])]);
  for (const [fund, schools] of Object.entries(SHEET_NAMES)) {
    const file = read(`templates/${fund}.xls`);
    for (const [school, name] of Object.entries(schools)) {
      const info = { fund, school, date: "2026-12-22", club: "卓球" };
      const out = fillXls(new Uint8Array(file), CFB, { sheet: name, cells: excelCells(sheetFields(sheet, info), info) });
      assert.ok(findSheet(openXls(out.file, CFB), name) >= 0);
    }
    assert.deepEqual(CFB.read(file, { type: "buffer" }).FullPaths.filter((p) => /Summary|MsoDataStore/.test(p)), []);
    // 記入例のシートの吹き出しは、すべて空白
    for (const s of openXls(new Uint8Array(file), CFB).sheets.filter((x) => x.name.includes("記入例"))) {
      s.stream.forEach((r, i) => {
        if (r.id !== 0x1b6) return;
        const text = Buffer.from(s.stream[i + 1].data.slice(1)).toString(s.stream[i + 1].data[0] & 1 ? "utf16le" : "latin1");
        assert.equal(text.trim(), "", s.name);
      });
    }
  }
});
