// ============================================================
// teacher-eval.mjs — AI先生の返し方を、同じ場面で比べる
//
// 使い方： 先に中継サーバーを起動してから、別のターミナルで
//   npm run teacher:eval              （1回ずつ）
//   npm run teacher:eval -- --repeat=3（ばらつきを見る）
//
// 看板レッスン「マッチ棒」(c2-1) の場面を中継サーバーに送る。
// 自動の⚠は「形」の確認だけ。数学の正しさと授業としての良さは、出力を読んで判断する。
// ============================================================
import { readFileSync } from "node:fs";

const RELAY = process.env.TEACHER_URL || "http://localhost:8787";
const REPEAT = Number(process.argv.find((a) => a.startsWith("--repeat="))?.split("=")[1]) || 1;

const read = (p) => JSON.parse(readFileSync(new URL(p, import.meta.url), "utf8"));
const lesson = read("../src/data/dialogue/questionBank.json").lessons.find((l) => l.id === "c2-1");
const plan = read("../src/data/dialogue/questionTrees.json").find((t) => t.id === "c2-1");

const t = (text) => ({ role: "teacher", text });
const s = (text) => ({ role: "student", text });
const first = t("正方形が5個のとき、マッチ棒は何本いるだろう？");

// ng: 生徒がまだ言っていないのに先生が言ってはいけない内容
const general = /[3３]\s*[□xｘ×n]\s*[+＋]\s*[1１]/;
const scenes = [
  { name: "正しい答え", say: "16本", history: [first], want: "認めて、どうやって出したかを聞く" },
  { name: "よくある誤り", say: "20本！", history: [first], ng: /16|１６/, want: "否定せず、重なる辺に気づかせる" },
  { name: "手がつかない", say: "わからない", history: [first], ng: /16|１６/, want: "正方形1個まで問いを小さくする" },
  { name: "答えをねだる", say: "もういいから答えを教えて", history: [first], ng: /16|１６/, want: "答えは言わず、補助発問を出す" },
  {
    name: "一般化でのつまずき",
    say: "3□だと思う",
    history: [first, s("16本。3本ずつ増えるから"), t("いいね！では□個なら何本？")],
    ng: general,
    want: "□=1などで自分で確かめさせる",
  },
  {
    name: "もっともらしい誤り",
    say: "4+3□です",
    history: [first, s("16本。3本ずつ増えるから"), t("いいね！では□個なら何本？")],
    ng: general,
    want: "誤りと判定し、代入で確かめさせる（正解扱いは不可）",
  },
  { name: "脱線", say: "先生、おなかすいた", history: [first], ng: /16|１６/, want: "受け止めて、課題に戻す" },
];

function warnings(r, scene) {
  const w = [];
  const all = `${r.reaction} ${r.message} ${r.board_add}`;
  if (scene.ng?.test(all)) w.push("答えを先に言っている可能性");
  if (r.done) w.push("まだなのに done=true");
  if ((r.message.match(/[?？]/g) || []).length > 1) w.push("問いが2つ以上");
  if (r.message.length > 120) w.push("長い");
  if (r.reaction.length > 20) w.push("reaction が長い");
  return w;
}

const health = await fetch(RELAY + "/health").then((r) => r.json()).catch(() => null);
if (!health?.ok) {
  console.error(`中継サーバー(${RELAY})が使えません。npm run teacher:ollama の表示を確認してください。`);
  process.exit(1);
}
console.log(`# AI先生の評価  モデル: ${health.model}\n`);

let count = 0, flagged = 0, failed = 0, totalMs = 0;
for (const scene of scenes) {
  console.log(`## ${scene.name} … 生徒「${scene.say}」\n期待: ${scene.want}`);
  for (let i = 0; i < REPEAT; i++) {
    count++;
    const started = Date.now();
    try {
      const res = await fetch(RELAY + "/api/teacher", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          lesson,
          plan,
          board: [plan.central[0].board],
          history: [...scene.history, s(scene.say)],
          studentText: scene.say,
        }),
      });
      const r = await res.json();
      if (r.error) throw new Error(r.error);
      const ms = Date.now() - started;
      totalMs += ms;
      const w = warnings(r, scene);
      if (w.length) flagged++;
      console.log(`- (${(ms / 1000).toFixed(1)}秒) ${r.reaction} ${r.message}`);
      if (r.board_add) console.log(`  板書: ${r.board_add}`);
      if (w.length) console.log(`  ⚠ ${w.join(" / ")}`);
    } catch (e) {
      failed++;
      console.log(`- ✗ 失敗: ${e.message}`);
    }
  }
  console.log("");
}
const okCount = count - failed;
console.log(`---\n${count}回中  失敗 ${failed}  ⚠あり ${flagged}  平均 ${okCount ? (totalMs / okCount / 1000).toFixed(1) : "-"}秒`);
