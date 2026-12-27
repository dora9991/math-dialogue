/* 公開ページを作る。使い方：node site.cjs <PDFのフォルダ> <出力フォルダ>
 * <PDFのフォルダ> は build.cjs と index.cjs の出力。そこに PDF がある回だけを載せる。 */
const fs = require('fs'), path = require('path');
const { chromium } = require('playwright');
const [src, out] = process.argv.slice(2);
if (!src || !out) { console.log('使い方：node site.cjs <PDFのフォルダ> <出力フォルダ>'); process.exit(1); }
const NOTE = require('./notes.cjs');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const sheets = fs.readdirSync(path.join(__dirname, 'sheets')).filter(f => f.endsWith('.cjs')).map(f => require('./sheets/' + f)).sort((a, b) => a.no - b.no)
  .filter(s => fs.existsSync(path.join(src, `${String(s.no).padStart(2, '0')}_${s.title}.pdf`)) && fs.existsSync(path.join(src, 'png', s.id + '_s1.png')));
const gradesOf = g => { const n = (g.match(/中(\d)/g) || []).map(x => +x[1]); if (!n.length) return [1, 2, 3]; const lo = n[0], hi = n.length > 1 ? n[n.length - 1] : (/〜/.test(g) ? 3 : lo); return [1, 2, 3].filter(k => k >= lo && k <= hi); };
(async () => {
  fs.mkdirSync(path.join(out, 'pdf'), { recursive: true }); fs.mkdirSync(path.join(out, 'thumb'), { recursive: true });
  const br = await chromium.launch(), pg = await br.newPage({ viewport: { width: 360, height: 510 } });
  const cards = [];
  for (const s of sheets) {
    const nn = String(s.no).padStart(2, '0'), base = `${nn}_${s.title}`, id = `${nn}_${s.id}`;
    fs.copyFileSync(path.join(src, base + '.pdf'), path.join(out, 'pdf', id + '.pdf'));
    fs.copyFileSync(path.join(src, base + '_先生用.pdf'), path.join(out, 'pdf', id + '_t.pdf'));
    await pg.setContent(`<body style="margin:0"><img style="width:360px;display:block" src="data:image/png;base64,${fs.readFileSync(path.join(src, 'png', s.id + '_s1.png')).toString('base64')}">`);
    await (await pg.$('img')).screenshot({ path: path.join(out, 'thumb', id + '.jpg'), type: 'jpeg', quality: 72 });
    cards.push(`<article class="card" data-kind="${esc(s.kind)}" data-grade="${gradesOf(s.grade).join(' ')}">
<a class="th" href="pdf/${id}.pdf" target="_blank" rel="noopener"><img loading="lazy" src="thumb/${id}.jpg" alt="${esc(s.title)}の生徒用1ページ目"></a>
<div class="bd"><p class="meta"><b>No.${s.no}</b><span>${esc(s.kind)}</span><span>${esc(s.grade)}</span></p><h2>${esc(s.title)}</h2><p>${esc(s.lead)}</p>
<p class="sub">準備：${esc(s.prep)}${NOTE[s.id] ? `<br>※${esc(NOTE[s.id])}` : ''}</p>
<p class="btns"><a class="b main" href="pdf/${id}.pdf" target="_blank" rel="noopener">生徒用 PDF</a><a class="b" href="pdf/${id}_t.pdf" target="_blank" rel="noopener">先生用（答え）</a></p></div></article>`);
  }
  await br.close();
  const hasList = fs.existsSync(path.join(src, '00_一覧.pdf'));
  if (hasList) fs.copyFileSync(path.join(src, '00_一覧.pdf'), path.join(out, 'pdf', '00_ichiran.pdf'));
  const kinds = [...new Set(sheets.map(s => s.kind))];
  const chips = (name, list) => `<div class="chips" data-f="${name}"><button class="on" data-v="">すべて</button>${list.map(([v, l]) => `<button data-v="${esc(v)}">${esc(l)}</button>`).join('')}</div>`;
  fs.writeFileSync(path.join(out, 'index.html'), `<!doctype html>
<html lang="ja"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>飛び道具プリント（50分の数学ゲーム）</title>
<style>
body{margin:0;font-family:system-ui,'Hiragino Sans','Noto Sans JP',sans-serif;background:#f4f5f7;color:#1c1f26;line-height:1.6}
header,main,footer{max-width:1100px;margin:0 auto;padding:12px 16px}h1{font-size:22px;margin:6px 0}a{color:#1d4ed8}
.chips{display:flex;flex-wrap:wrap;gap:6px;margin:6px 0}.chips button{border:1px solid #c9ced8;background:#fff;border-radius:999px;padding:4px 12px;font:inherit;font-size:13px;cursor:pointer}.chips button.on{background:#1c1f26;color:#fff;border-color:#1c1f26}
input{font:inherit;padding:6px 10px;border:1px solid #c9ced8;border-radius:8px;width:min(320px,100%);box-sizing:border-box}
main{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.card{background:#fff;border:1px solid #dde1e8;border-radius:12px;overflow:hidden;display:flex;flex-direction:column}.card[hidden]{display:none}
.th{display:block;border-bottom:1px solid #dde1e8}.th img{display:block;width:100%;aspect-ratio:210/297;object-fit:cover}
.bd{padding:10px 12px;display:flex;flex-direction:column;gap:4px;flex:1}.bd p{margin:0;font-size:13px}.bd h2{font-size:16px;margin:0}
.meta{display:flex;gap:6px;flex-wrap:wrap}.meta span{background:#eef0f4;border-radius:6px;padding:0 6px;font-size:12px}.sub{color:#5a6070;font-size:12px!important}
.btns{display:flex;gap:8px;margin-top:auto!important;padding-top:8px}.b{flex:1;text-align:center;border:1px solid #c9ced8;border-radius:8px;padding:6px 4px;text-decoration:none;color:inherit;font-weight:600;font-size:13px}.b.main{background:#1d4ed8;border-color:#1d4ed8;color:#fff}
</style></head><body>
<header><p><a href="../">← 数学プリントメーカー</a></p><h1>飛び道具プリント（50分の数学ゲーム）</h1>
<p>班やペアで遊びながら，数学を使うと勝てることに気づく 50 分の教材です。全 ${sheets.length} 本。先生用には 50 分の流れと答えがあります。授業ではまだ試していないので，時間配分は目安です。${hasList ? '<br><a href="pdf/00_ichiran.pdf" target="_blank" rel="noopener">一覧表（A4 1枚）を開く</a>' : ''}</p>
${chips('grade', [['1', '中1'], ['2', '中2'], ['3', '中3']])}${chips('kind', kinds.map(k => [k, k]))}<input id="q" type="search" placeholder="題や道具でさがす（例：トランプ）" aria-label="さがす"><p id="n"></p></header>
<main>${cards.join('\n')}</main>
<footer><p class="sub">自由に印刷して授業で使ってください。</p></footer>
<script>
const f={grade:'',kind:''},cards=[...document.querySelectorAll('.card')],q=document.getElementById('q'),n=document.getElementById('n');
function run(){let c=0;const t=q.value.trim();for(const e of cards){const ok=(!f.grade||e.dataset.grade.split(' ').includes(f.grade))&&(!f.kind||e.dataset.kind===f.kind)&&(!t||e.textContent.includes(t));e.hidden=!ok;if(ok)c++}n.textContent=c+' 本を表示'}
for(const g of document.querySelectorAll('.chips'))g.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;f[g.dataset.f]=b.dataset.v;for(const x of g.children)x.classList.toggle('on',x===b);run()});
q.addEventListener('input',run);run();
</script></body></html>
`);
  console.log('載せた回：', sheets.length);
})();
