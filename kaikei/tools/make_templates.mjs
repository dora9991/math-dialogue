// 学校の .xls から、公開してよい内蔵の様式（public/kaikei/templates/）を作る。
//   node kaikei/tools/make_templates.mjs 部活動.xls 生徒会.xls
// 記入例のシートには担当者名があるので、支出伺の2シート以外の文字はすべて空白にし、
// 作成者などの情報とプリンタの設定も落とす。支出伺の2シートの書式・図形には触らない。
// 文字は同じ長さの空白で上書きするので、レコードの大きさ（ファイルの形）は変わらない。
import fs from "node:fs";
import { openXls, findSheet, serialize } from "../../public/kaikei/xls.js";
import { SHEET_NAMES } from "../../public/kaikei/form.js";

const root = new URL("../../public/kaikei/", import.meta.url);
const CFB = new Function(`${fs.readFileSync(new URL("vendor/cfb.min.js", root), "utf8")};return CFB;`)();

const SST = 0xfc, CONTINUE = 0x3c, LABELSST = 0xfd, LABEL = 0x204, STRING = 0x207, TXO = 0x1b6, NOTE = 0x1c;
const PLS = 0x4d, WRITEACCESS = 0x5c, BOUNDSHEET = 0x85;

const u16 = (d, o) => d[o] | (d[o + 1] << 8);
const u32 = (d, o) => (u16(d, o) | (u16(d, o + 2) << 16)) >>> 0;

/** SST を読みながら、keep に無い文字列の中身（ふりがなも）を空白にする */
function blankStrings(globals, keep) {
  const at = globals.findIndex((r) => r.id === SST);
  const parts = [globals[at]];
  while (globals[at + parts.length]?.id === CONTINUE) parts.push(globals[at + parts.length]);
  parts.forEach((r) => { r.data = r.data.slice(); });
  let part = 0, pos = 8;
  const next = () => {
    while (pos >= parts[part].data.length) { part++; pos = 0; }
    return [parts[part].data, pos++];
  };
  const byte = () => { const [d, i] = next(); return d[i]; };
  const word = () => byte() | (byte() << 8);
  const count = u32(parts[0].data, 4);
  for (let n = 0; n < count; n++) {
    const remove = !keep.has(n);
    const length = word();
    const flags = byte();
    let wide = flags & 1;
    const runs = flags & 8 ? word() : 0;
    const extra = flags & 4 ? word() | (word() << 16) : 0;
    for (let i = 0; i < length; i++) {
      // 文字の途中でレコードが切り替わるときは、幅の指定がもう1バイト入る
      if (pos >= parts[part].data.length) { part++; pos = 0; wide = byte() & 1; }
      const [d, a] = next();
      if (!wide) { if (remove) d[a] = 0x20; continue; }
      const [d2, b] = next();
      if (remove) { d[a] = 0x00; d2[b] = 0x30; } // U+3000
    }
    for (let i = 0; i < runs * 4; i++) byte();
    // ふりがな：先頭 14 バイトは見出し、そのあとがふりがなの文字と区切り
    for (let i = 0; i < extra; i++) {
      const [d, a] = next();
      if (remove && i >= 14) d[a] = 0;
    }
  }
}

/** 吹き出し・テキストボックスの文字を空白にする */
function blankTextBoxes(stream) {
  stream.forEach((r, i) => {
    if (r.id !== TXO) return;
    let left = u16(r.data, 10);
    for (let k = i + 1; left > 0 && stream[k]?.id === CONTINUE; k++) {
      const d = stream[k].data.slice();
      const wide = d[0] & 1;
      const chars = Math.min(left, (d.length - 1) >> wide);
      for (let c = 0; c < chars; c++) {
        if (wide) { d[1 + c * 2] = 0x00; d[2 + c * 2] = 0x30; } else d[1 + c] = 0x20;
      }
      stream[k].data = d;
      left -= chars;
    }
  });
}

function dropPrinter(stream) {
  for (let i = 0; i < stream.length; i++) {
    if (stream[i].id !== PLS) continue;
    let end = i + 1;
    while (stream[end]?.id === CONTINUE) end++;
    stream.splice(i, end - i);
  }
}

function template(file, fund) {
  const book = openXls(file, CFB);
  const targets = Object.values(SHEET_NAMES[fund]).map((name) => findSheet(book, name));
  if (targets.some((i) => i < 0)) throw new Error(`${fund}：支出伺のシートがありません`);
  const keep = new Set(targets.flatMap((i) => book.sheets[i].stream)
    .filter((r) => r.id === LABELSST).map((r) => u32(r.data, 6)));
  blankStrings(book.globals, keep);

  book.sheets.forEach((sheet, i) => {
    dropPrinter(sheet.stream);
    if (targets.includes(i)) return;
    if (sheet.stream.some((r) => r.id === LABEL || r.id === STRING || r.id === NOTE)) {
      throw new Error(`${sheet.name}：想定していない文字の入れ方があります`);
    }
    blankTextBoxes(sheet.stream);
    // 記入例のシートは、Excel の「再表示」にも出ないようにする
    const record = book.globals.filter((r) => r.id === BOUNDSHEET)[i];
    record.data = record.data.slice();
    record.data[4] = 2;
  });
  const access = book.globals.find((r) => r.id === WRITEACCESS);
  if (access) access.data = Uint8Array.from({ length: access.data.length }, (_, i) => (i === 0 || i === 1 ? 0 : i === 2 ? 0 : 0x20));

  // 開いたときは最初の支出伺を表にする
  const first = targets[0];
  book.sheets[first].record.data = book.sheets[first].record.data.slice();
  book.sheets[first].record.data[4] = 0;
  const window1 = book.globals.find((r) => r.id === 0x3d);
  window1.data = window1.data.slice();
  window1.data.set([first, 0, first, 0, 1, 0], 10);

  // 新しい入れ物に本体だけを入れる（作成者の情報や、消した内容の残りを持ち込まない）
  const out = CFB.utils.cfb_new();
  CFB.utils.cfb_add(out, "/Workbook", serialize(book));
  CFB.utils.cfb_del(out, "/\u0001Sh33tJ5");
  return new Uint8Array(CFB.write(out, { type: "array" }));
}

const [bukatsu, seitokai] = process.argv.slice(2);
if (!seitokai) throw new Error("使い方：node kaikei/tools/make_templates.mjs 部活動.xls 生徒会.xls");
fs.mkdirSync(new URL("templates/", root), { recursive: true });
for (const [fund, path] of [["bukatsu", bukatsu], ["seitokai", seitokai]]) {
  const data = template(new Uint8Array(fs.readFileSync(path)), fund);
  fs.writeFileSync(new URL(`templates/${fund}.xls`, root), data);
  console.log(`templates/${fund}.xls ${data.length} bytes`);
}
