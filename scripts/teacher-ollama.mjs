// ============================================================
// teacher-ollama.mjs — AI先生の頭脳をローカルモデル(Ollama)にする部分
//
// 生徒の入力はこのパソコンの中だけで処理され、外部には送られない。
// （OLLAMA_URL を別のパソコンにした場合は、そのパソコンに送られる）
// ============================================================

// 手書きを読めないモデルのときの返事。読めないまま推測で答えさせない。
const CANNOT_READ = {
  reaction: "見せてくれてありがとう！",
  message: "ごめんね、今は手書きが読めないんだ。考えたことを、言葉か数字で教えてくれる？",
  board_add: "",
  done: false,
};

// 手書きは、先に画像だけを見せて書き写させる。
// 指導案と一緒に渡すと、画像を読まずに「期待される答え」を生徒が書いたことにしてしまう。
const READ_PROMPT =
  "画像は中学生の手書きです。書かれている文字・数・式を、そのまま書き写してください。" +
  "図があれば、何がいくつ描かれているかを短く加えてください。計算、訂正、推測はしないこと。" +
  "読めなければ「読めない」とだけ答えてください。";

const WRITE_AGAIN = {
  reaction: "見せてくれてありがとう！",
  message: "ここ、もう一度大きく書いてみてくれる？",
  board_add: "",
  done: false,
};

export function createOllama({
  url = "http://127.0.0.1:11434",
  model,
  numCtx = 8192, // 指導案が長いので、既定の長さだと黙って切り捨てられることがある
}) {
  const base = url.replace(/\/+$/, "");

  async function call(path, body, timeoutMs) {
    const r = await fetch(base + path, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json" },
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(timeoutMs),
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Ollama ${r.status}: ${j.error || r.statusText}`);
    return j;
  }

  let needsThinking = false;

  // 使える状態か。理由も返す（起動時の案内と /health に使う）
  async function check() {
    let tags;
    try {
      tags = await call("/api/tags", null, 3000);
    } catch {
      return { ok: false, reason: `Ollama(${base})に接続できません。Ollamaを起動してください。` };
    }
    const names = (tags.models || []).map((m) => m.name);
    const found = names.includes(model) || names.includes(model + ":latest");
    if (!found) {
      return {
        ok: false,
        reason: `モデル ${model} がありません。 ollama pull ${model} を実行してください。（手元にあるもの: ${names.join(", ") || "なし"}）`,
      };
    }
    const info = await call("/api/show", { model }, 10000).catch(() => ({}));
    return { ok: true, vision: (info.capabilities || []).includes("vision") };
  }

  // content は Claude 版と同じ形（text と image のブロック配列）
  async function respond({ system, schema, content }) {
    let text = content.filter((c) => c.type === "text").map((c) => c.text).join("\n");
    const images = content.filter((c) => c.type === "image").map((c) => c.source.data);
    if (images.length && !(await check()).vision) return CANNOT_READ;

    // extra には format や messages を渡す
    const chat = async (thinking, extra) => {
      const j = await call(
        "/api/chat",
        {
          model,
          stream: false,
          ...(thinking ? {} : { think: false }), // 授業では待ち時間を短くしたい
          keep_alive: "30m",
          // 考える設定のときは、考える分の長さも必要。num_ctx を毎回そろえると読み込み直しが起きない
          options: { num_ctx: numCtx, temperature: 0.3, num_predict: thinking ? 4096 : 1024 },
          ...extra,
        },
        300000 // GPUのないパソコンだと、初回は2分以上かかることがある
      );
      return String(j.message?.content || "").trim();
    };

    if (images.length) {
      const req = { messages: [{ role: "user", content: READ_PROMPT, images }] };
      const read = (await chat(needsThinking, req)) || (await chat(true, req));
      if (!read || read.startsWith("読めない")) return WRITE_AGAIN;
      text +=
        `\n\n【手書きから読み取った内容】\n${read}\n` +
        "※生徒が書いたのはこれだけです。これに反応してください。指導案の答えを、生徒が書いたことにしてはいけません。";
    }

    const ask = (thinking) =>
      chat(thinking, {
        format: schema,
        messages: [
          { role: "system", content: system },
          { role: "user", content: text },
        ],
      });
    const parse = (raw) => {
      try {
        return JSON.parse(raw);
      } catch {
        return null;
      }
    };

    // 一部のモデルは think:false だとJSONの指定が効かない。そのときは考える設定でやり直し、
    // 以後は最初からそうする。
    let raw = await ask(needsThinking);
    let out = parse(raw);
    if (!out && !needsThinking) {
      raw = await ask(true);
      out = parse(raw);
      if (out) needsThinking = true;
    }
    if (!out) throw new Error(`モデルの返事がJSONになっていません: ${raw.slice(0, 200) || "（空）"}`);
    if (typeof out?.message !== "string" || !out.message.trim()) {
      throw new Error("モデルの返事に message がありません");
    }
    return {
      reaction: String(out.reaction ?? ""),
      message: out.message,
      board_add: String(out.board_add ?? ""),
      done: out.done === true,
    };
  }

  return { model, check, respond };
}
