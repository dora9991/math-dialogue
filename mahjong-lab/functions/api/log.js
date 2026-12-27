// 牌譜を天鳳から取得して返す（ブラウザから直接は取れないための中継）。
// Cloudflare Pages Functions と server.mjs の両方で使う。
const ID = /^\d{10}gm-[0-9a-f]{4}-[0-9a-f]{4,5}-[0-9a-fx]{8,12}$/;

export async function onRequestGet({ request }) {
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
