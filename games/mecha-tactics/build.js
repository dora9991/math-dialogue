#!/usr/bin/env node
/* ビルド：src/*.js と page.html を1枚のHTMLにまとめる。
     dist/artifact.html                     … Artifactに公開する本体（<title>から始まる断片）
     ../../public/mecha-tactics/index.html  … そのままWebに置ける形（GitHub Pages）
   使い方： node build.js */
const fs = require('fs'), path = require('path');
const ROOT = __dirname, SRC = path.join(ROOT, 'src'), DIST = path.join(ROOT, 'dist');
const PUB = path.join(ROOT, '..', '..', 'public', 'mecha-tactics');
const ORDER = ['core', 'data', 'geom', 'rules', 'meta', 'ai', 'audio', 'render', 'art', 'bg', 'cards', 'battle', 'ui', 'game', 'main'];
const VIEWPORT = 'width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover';

const read = (p) => fs.readFileSync(p, 'utf8');
const js = ORDER.map((n) => read(path.join(SRC, n + '.js'))).join('\n');
if (js.includes('</script>')) throw new Error('</script> がJSの中にあります');
const frag = read(path.join(SRC, 'page.html')).replace('<!--SCRIPTS-->', () => '<script>\n' + js + '\n</script>');

fs.mkdirSync(DIST, { recursive: true });
fs.mkdirSync(PUB, { recursive: true });
fs.writeFileSync(path.join(DIST, 'artifact.html'), frag);
const page = '<!doctype html>\n<html lang="ja"><head><meta charset="utf-8">'
  + '<meta name="viewport" content="' + VIEWPORT + '">'
  + '<meta name="description" content="マス目のないロボット戦術ゲーム。3機対3機、敵を全滅させるか基地をこわせば勝ち。">'
  + '<link rel="icon" href="data:,">'
  + '<style>:root{padding:env(safe-area-inset-top,0px) 0 env(safe-area-inset-bottom,0px)}body{margin:0}img{max-width:100%}[hidden]{display:none!important}</style>'
  + '</head><body>\n' + frag + '\n</body></html>\n';
fs.writeFileSync(path.join(PUB, 'index.html'), page);
console.log('artifact=' + Math.round(frag.length / 1024) + 'KB  → dist/artifact.html, public/mecha-tactics/index.html');
