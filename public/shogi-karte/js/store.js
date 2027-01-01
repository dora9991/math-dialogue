// 保存。対局は IndexedDB（端末の中だけ）、設定は localStorage。
const NAME = "shogi-karte";
let db;
const open = () => (db ||= new Promise((ok, ng) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => r.result.createObjectStore("games", { keyPath: "id" });
  r.onsuccess = () => ok(r.result); r.onerror = () => ng(r.error);
}));
async function run(mode, fn) {
  const d = await open();
  return new Promise((ok, ng) => {
    const tx = d.transaction("games", mode), r = fn(tx.objectStore("games"));
    tx.oncomplete = () => ok(r && r.result); tx.onerror = tx.onabort = () => ng(tx.error);
  });
}
export const allGames = () => run("readonly", (s) => s.getAll());
export const putGame = (g) => run("readwrite", (s) => s.put(g));
export const deleteGame = (id) => run("readwrite", (s) => s.delete(id));

const KEY = NAME + ".settings";
export function settings() {
  const base = { name: "", speed: "normal" };
  try { return { ...base, ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return base; }
}
export function saveSettings(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* 保存できない環境 */ } }
