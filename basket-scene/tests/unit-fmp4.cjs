// 録画しながら組み直す部品（js/lib/fmp4.js の写し）の確かめ：node tests/unit-fmp4.cjs
//   確かめ方は、もとの「バスケ タップ記録」の tests/fmp4.cjs と同じ（この写しを読ませて動かす）。
//   写した部品（fmp4.js・vstore.js・camera.js）が、もとと同じかも見る。ffmpeg がなければ飛ばす。
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const here = path.join(__dirname, '..', 'js', 'lib');
const orig = path.join(__dirname, '..', '..', 'basket-tap', 'js');
let fail = 0;
for (const f of ['fmp4.js', 'vstore.js', 'camera.js']) {
  const same = fs.existsSync(path.join(orig, f)) && fs.readFileSync(path.join(here, f), 'utf8') === fs.readFileSync(path.join(orig, f), 'utf8');
  console.log(same ? '  ok  ' : '  FAIL', `js/lib/${f} は、もとの basket-tap/js/${f} と同じ`);
  if (!same) fail++;
}
try {
  process.stdout.write(execFileSync('node', [path.join(orig, '..', 'tests', 'fmp4.cjs'), path.join(here, 'fmp4.js')]).toString());
} catch (e) {
  process.stdout.write(String(e.stdout || ''));
  fail++;
}
if (fail) { console.log(`\n${fail} fail（上の FAIL を見てください）`); process.exit(1); }
