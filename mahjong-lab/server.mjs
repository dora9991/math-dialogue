// 手元のパソコンで使うための小さなサーバー。起動: node server.mjs → http://localhost:8787
import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { onRequestGet } from "./functions/api/log.js";

createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");
  if (url.pathname === "/api/log") {
    const r = await onRequestGet({ request: new Request(url) });
    res.writeHead(r.status, { "content-type": r.headers.get("content-type") });
    res.end(Buffer.from(await r.arrayBuffer()));
    return;
  }
  res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
  res.end(await readFile(new URL("public/index.html", import.meta.url)));
}).listen(8787, "127.0.0.1", () => console.log("http://localhost:8787 を開いてください"));
