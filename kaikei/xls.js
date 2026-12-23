// 学校の .xls（BIFF8）そのものに、セルの値だけを書き込む。
// フォント・罫線・列の幅・図形・印刷の設定は、元のファイルのレコードをそのまま使うので変わらない。
// CFB は vendor/cfb.min.js（SheetJS, Apache-2.0）を渡して使う。

const BOF = 0x809, EOF = 0x0a, BOUNDSHEET = 0x85, SST = 0xfc, EXTSST = 0xff, CONTINUE = 0x3c;
const WINDOW1 = 0x3d, WINDOW2 = 0x23e, INDEX = 0x20b, DBCELL = 0xd7, DEFCOLWIDTH = 0x55, ROW = 0x208;
const BLANK = 0x201, MULBLANK = 0xbe, MULRK = 0xbd, NUMBER = 0x203, RK = 0x27e, LABELSST = 0xfd, LABEL = 0x204, BOOLERR = 0x205, FORMULA = 0x06;
const SINGLE = new Set([BLANK, NUMBER, RK, LABELSST, LABEL, BOOLERR, FORMULA]);
const isCell = (id) => SINGLE.has(id) || id === MULBLANK || id === MULRK;

const view = (d) => new DataView(d.buffer, d.byteOffset, d.byteLength);
const u16 = (d, o) => view(d).getUint16(o, true);
const u32 = (d, o) => view(d).getUint32(o, true);
function bytes(length, fill) {
  const d = new Uint8Array(length);
  fill(view(d));
  return d;
}
const words = (...values) => bytes(values.length * 2, (v) => values.forEach((x, i) => v.setUint16(i * 2, x, true)));

// ---------------- 読む ----------------

function parseRecords(stream) {
  const records = [];
  let depth = 0;
  for (let pos = 0; pos + 4 <= stream.length;) {
    const id = u16(stream, pos), length = u16(stream, pos + 2);
    if (depth === 0 && id !== BOF) break; // 末尾の詰め物
    records.push({ id, data: stream.slice(pos + 4, pos + 4 + length), pos });
    if (id === BOF) depth++;
    if (id === EOF) depth--;
    pos += 4 + length;
  }
  return records;
}

/** 先頭が全体の情報、そのあとがシートごと */
function splitStreams(records) {
  const streams = [];
  let depth = 0;
  for (const r of records) {
    if (r.id === BOF && depth++ === 0) streams.push([]);
    streams.at(-1).push(r);
    if (r.id === EOF) depth--;
  }
  return streams;
}

function sheetName(data) {
  const length = data[6], wide = data[7] & 1;
  let name = "";
  for (let i = 0; i < length; i++) name += String.fromCharCode(wide ? u16(data, 8 + i * 2) : data[8 + i]);
  return name;
}

export function openXls(file, CFB) {
  const container = CFB.read(file, { type: "array" });
  const entry = CFB.find(container, "/Workbook");
  if (!entry) throw new Error("Excel 97-2003 形式（.xls）のファイルではありません");
  const streams = splitStreams(parseRecords(Uint8Array.from(entry.content)));
  const [globals, ...rest] = streams;
  const sheets = globals.filter((r) => r.id === BOUNDSHEET).map((record) => {
    const offset = u32(record.data, 0);
    return { name: sheetName(record.data), record, stream: rest.find((s) => s[0].pos === offset) };
  });
  return { container, entry, globals, streams: rest, sheets };
}

// ---------------- 書く ----------------

const cellRecord = (id, row, col, ixfe, extra = new Uint8Array()) => {
  const data = new Uint8Array(6 + extra.length);
  data.set(words(row, col, ixfe));
  data.set(extra, 6);
  return { id, data };
};

/** MULBLANK を切り分けるときの、残りの部分 */
function blanks(row, first, ixfes) {
  if (!ixfes.length) return [];
  if (ixfes.length === 1) return [cellRecord(BLANK, row, first, ixfes[0])];
  return [{ id: MULBLANK, data: words(row, first, ...ixfes, first + ixfes.length - 1) }];
}

export function parseRef(ref) {
  const [, letters, digits] = /^([A-Z]+)(\d+)$/.exec(ref);
  return { row: Number(digits) - 1, col: [...letters].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1 };
}

function setCell(stream, ref, make) {
  const { row, col } = parseRef(ref);
  for (let i = 0; i < stream.length; i++) {
    const { id, data } = stream[i];
    if (!isCell(id) || u16(data, 0) !== row) continue;
    const first = u16(data, 2);
    if (SINGLE.has(id) && first === col) {
      stream.splice(i, 1, make(row, col, u16(data, 4)));
      return;
    }
    if (id === MULBLANK) {
      const ixfes = Array.from({ length: (data.length - 6) / 2 }, (_, k) => u16(data, 4 + k * 2));
      const at = col - first;
      if (at < 0 || at >= ixfes.length) continue;
      stream.splice(i, 1, ...blanks(row, first, ixfes.slice(0, at)), make(row, col, ixfes[at]),
        ...blanks(row, col + 1, ixfes.slice(at + 1)));
      return;
    }
  }
  throw new Error(`様式の形がちがいます（セル ${ref} がありません）`);
}

/** シートの中の位置（DBCELL・INDEX）を、今の並びで書き直す */
function reindex(stream, start) {
  const at = [];
  let pos = start;
  for (const r of stream) { at.push(pos); pos += 4 + r.data.length; }
  const dbcells = [];
  let rows = [], rowNumbers = [], firstCells = new Map(), end = 0; // end：最後のセルの直後
  stream.forEach((r, i) => {
    if (r.id === ROW) { rows.push(at[i]); rowNumbers.push(u16(r.data, 0)); }
    else if (isCell(r.id)) {
      const row = u16(r.data, 0);
      if (!firstCells.has(row)) firstCells.set(row, at[i]);
      end = at[i] + 4 + r.data.length;
    }
    else if (r.id === DBCELL) {
      // ROW レコード1つにつき1つ。その行（セルが無ければ次の行）の最初のセルまでの距離
      let previous = rows[1] ?? rows[0] + 20;
      const offsets = rowNumbers.map((row) => {
        const next = [...firstCells].find(([r2]) => r2 >= row)?.[1] ?? (end || rows.at(-1) + 20);
        const offset = next - previous;
        previous = next;
        return offset;
      });
      const data = new Uint8Array(4 + offsets.length * 2);
      view(data).setUint32(0, at[i] - rows[0], true);
      data.set(words(...offsets), 4);
      if (data.length !== r.data.length) throw new Error("様式の形がちがいます（行の索引）");
      r.data = data;
      dbcells.push(at[i]);
      rows = []; rowNumbers = []; firstCells = new Map(); end = 0;
    }
  });
  const index = stream.find((r) => r.id === INDEX);
  if (index) {
    const data = index.data.slice();
    const colWidth = stream.findIndex((r) => r.id === DEFCOLWIDTH);
    if (colWidth >= 0) view(data).setUint32(12, at[colWidth], true);
    dbcells.forEach((p, k) => view(data).setUint32(16 + k * 4, p, true));
    index.data = data;
  }
  return pos;
}

function addStrings(globals, strings) {
  if (!strings.length) return;
  const at = globals.findIndex((r) => r.id === SST);
  let end = at + 1;
  while (globals[end].id === CONTINUE) end++;
  const header = globals[at].data.slice();
  view(header).setUint32(0, u32(header, 0) + strings.length, true);
  view(header).setUint32(4, u32(header, 4) + strings.length, true);
  globals[at].data = header;
  const added = strings.map((text) => ({
    id: CONTINUE,
    data: bytes(3 + text.length * 2, (v) => {
      v.setUint16(0, text.length, true);
      v.setUint8(2, 1); // 2バイト文字
      for (let i = 0; i < text.length; i++) v.setUint16(3 + i * 2, text.charCodeAt(i), true);
    }),
  }));
  globals.splice(end, 0, ...added);
  // 文字列の早見表は、無くても開ける。件数とずれないように外す
  const ext = globals.findIndex((r) => r.id === EXTSST);
  if (ext >= 0) globals.splice(ext, 1);
}

/** 対象のシートだけを表に出して、開いたときに見えるようにする */
function showOnly(book, target) {
  book.sheets.forEach((sheet, i) => {
    const data = sheet.record.data.slice();
    data[4] = i === target ? 0 : data[4] || 1;
    sheet.record.data = data;
    const window2 = sheet.stream.find((r) => r.id === WINDOW2);
    if (window2) {
      const w = window2.data.slice();
      view(w).setUint16(0, i === target ? u16(w, 0) | 0x0600 : u16(w, 0) & ~0x0600, true);
      window2.data = w;
    }
  });
  const window1 = book.globals.find((r) => r.id === WINDOW1);
  const w = window1.data.slice();
  view(w).setUint16(10, target, true);
  view(w).setUint16(12, target, true);
  view(w).setUint16(14, 1, true);
  window1.data = w;
}

/** レコードの並びを、位置を直しながら Workbook のストリームにする */
export function serialize(book) {
  const size = (stream) => stream.reduce((n, r) => n + 4 + r.data.length, 0);
  let pos = size(book.globals);
  const offsets = new Map();
  for (const stream of book.streams) {
    offsets.set(stream, pos);
    pos = reindex(stream, pos);
  }
  for (const sheet of book.sheets) {
    const data = sheet.record.data.slice();
    view(data).setUint32(0, offsets.get(sheet.stream), true);
    sheet.record.data = data;
  }
  const out = new Uint8Array(pos);
  let at = 0;
  for (const r of [book.globals, ...book.streams].flat()) {
    out.set(words(r.id, r.data.length), at);
    out.set(r.data, at + 4);
    at += 4 + r.data.length;
  }
  return out;
}

const normal = (name) => name.normalize("NFKC").replace(/\s/g, "");

export function findSheet(book, name) {
  return book.sheets.findIndex((s) => normal(s.name) === normal(name));
}

/**
 * 様式の .xls に値を書き込んで、新しい .xls を返す。
 * cells: [{ ref: "A20", value: 数 または 文字 }]
 * sheet を省くと、何も変えずに書き戻す（確認用）。
 */
export function fillXls(file, CFB, { sheet, cells = [] } = {}) {
  const book = openXls(file, CFB);
  if (sheet !== undefined) {
    const target = findSheet(book, sheet);
    if (target < 0) throw new Error(`様式にシート「${sheet}」がありません`);
    const strings = [];
    const sst = book.globals.find((r) => r.id === SST);
    const base = u32(sst.data, 4);
    for (const { ref, value } of cells) {
      if (value === "" || value === null || value === undefined) continue;
      setCell(book.sheets[target].stream, ref, (row, col, ixfe) => {
        if (typeof value === "number") {
          return cellRecord(NUMBER, row, col, ixfe, bytes(8, (v) => v.setFloat64(0, value, true)));
        }
        strings.push(String(value));
        return cellRecord(LABELSST, row, col, ixfe, bytes(4, (v) => v.setUint32(0, base + strings.length - 1, true)));
      });
    }
    addStrings(book.globals, strings);
    showOnly(book, target);
  }
  const stream = serialize(book);
  book.entry.content = stream;
  book.entry.size = stream.length;
  return { file: new Uint8Array(CFB.write(book.container, { type: "array" })), stream };
}
