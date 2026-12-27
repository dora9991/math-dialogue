// 自分のパソコンの中だけで使う小さなサーバー。起動: node server.mjs → http://localhost:8787
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";

// 自分の牌譜を1件ずつ天鳳から取得する（ブラウザから直接は取れないため）。
// 天鳳の規約で「不特定多数が牌譜をダウンロードするサービス」は禁止。この中継をネットに公開しないこと。
const ID = /^\d{10}gm-[0-9a-f]{4}-[0-9a-f]{4,5}-[0-9a-fx]{8,12}$/;

async function fetchLog({ request }) {
  const id = new URL(request.url).searchParams.get("id") || "";
  const text = (body, status, type = "text/plain") => new Response(body, { status, headers: { "content-type": `${type}; charset=utf-8` } });
  if (!ID.test(id)) return text("bad id", 400);
  try {
    const res = await fetch(`https://tenhou.net/0/log/?${id}`, { headers: { "user-agent": "mahjong-lab", referer: `https://tenhou.net/0/?log=${id}` } });
    const body = await res.text();
    if (!res.ok || !body.includes("<mjloggm")) return text("not found", 502);
    return text(body, 200, "application/xml");
  } catch {
    return text("fetch failed", 502);
  }
}

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/log") {
    const r = await fetchLog({ request: new Request(url) });
    res.writeHead(r.status, { "content-type": r.headers.get("content-type") });
    res.end(Buffer.from(await r.arrayBuffer()));
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(await readFile(new URL("public/index.html", import.meta.url)));
}).listen(8787, "127.0.0.1", () => console.log("http://localhost:8787 を開いてください"));
